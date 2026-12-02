"""
Синхронизация постов из Telegram-канала @globalstudyuzz.

Парсит публичный веб-интерфейс канала, переводит на русский через Claude API,
скачивает фото постов в public/assets/posts/, обновляет data/posts.json
и пушит изменения.

Режимы:
  python3 scripts/sync_posts.py                   — добавить новые посты (нужен ANTHROPIC_API_KEY)
  python3 scripts/sync_posts.py --refresh-images  — перекачать фото для уже сохранённых постов (без Claude)
"""

import json
import os
import re
import sys
import subprocess
import urllib.request
from datetime import datetime, timezone
from html import unescape
from typing import Literal

import anthropic
from pydantic import BaseModel

CHANNEL = "globalstudyuzz"
REPO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
POSTS_FILE = os.path.join(REPO_ROOT, "data", "posts.json")
IMAGES_DIR = os.path.join(REPO_ROOT, "public", "assets", "posts")
IMAGES_URL_PREFIX = "assets/posts"   # относительный путь; фронт добавляет BASE_URL
MODEL = "claude-haiku-5-5"
USER_AGENT = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36"
MAX_FETCH = 30   # постов со страницы канала
MAX_STORE = 50   # максимум постов в posts.json

_client: anthropic.Anthropic | None = None


def get_client() -> anthropic.Anthropic:
    global _client
    if _client is None:
        _client = anthropic.Anthropic()   # ключ из ANTHROPIC_API_KEY
    return _client


class PostMeta(BaseModel):
    title: str
    preview: str
    category: Literal["образование", "новости", "возможности", "ресурсы"]
    tags: list[str]
    translated_text: str

SYSTEM_PROMPT = """Ты — контент-менеджер образовательного портала для студентов из СНГ.
Получаешь текст поста из Telegram-канала об учёбе за рубежом (на любом языке).
Заполняешь поля:
- title — привлекательный заголовок на русском (40-80 символов)
- preview — краткое описание на русском, 2-3 предложения (150-250 символов)
- category — одна из: образование | новости | возможности | ресурсы
- tags — ключевые слова
- translated_text — полный текст поста на русском языке

Правила категоризации:
- возможности — стипендии, гранты, стажировки, работа, программы обмена
- образование — курсы, экзамены, поступление, советы, обзоры вузов, языки
- новости — рейтинги, изменения в образовании, новости вузов и программ
- ресурсы — инструменты, гайды, сервисы, полезные ссылки, шаблоны

Теги — ключевые слова строчными буквами, 2-4 штуки."""


# ── Парсинг канала ──────────────────────────────────────────────────────────

# Только фото/превью видео поста. Первый попавшийся background-image в блоке —
# это часто иконка эмодзи (telegram.org/img/emoji/40/...), её брать нельзя.
PHOTO_RE = re.compile(
    r"tgme_widget_message_(?:photo_wrap|video_thumb)[^>]*?background-image:url\('([^']+)'\)"
)


def extract_photo_url(block: str) -> str:
    m = PHOTO_RE.search(block)
    if not m:
        return ""
    url = m.group(1)
    if url.startswith("//"):
        url = "https:" + url
    if "telegram.org/img/emoji" in url:
        return ""
    return url


def download_image(url: str, msg_id: int) -> str:
    """Скачивает фото в public/assets/posts/<id>.jpg. Ссылки CDN Telegram
    подписаны и протухают, поэтому храним копию у себя."""
    if not url:
        return ""
    os.makedirs(IMAGES_DIR, exist_ok=True)
    filename = f"{msg_id}.jpg"
    try:
        req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
        data = urllib.request.urlopen(req, timeout=20).read()
    except Exception as exc:
        print(f"[WARN] Не удалось скачать фото поста {msg_id}: {exc}", file=sys.stderr)
        return ""
    if len(data) < 2048:   # заглушка/иконка, а не фото
        return ""
    with open(os.path.join(IMAGES_DIR, filename), "wb") as f:
        f.write(data)
    return f"{IMAGES_URL_PREFIX}/{filename}"


def fetch_channel_posts(before: int | None = None) -> list[dict]:
    url = f"https://t.me/s/{CHANNEL}" + (f"?before={before}" if before else "")
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    try:
        html = urllib.request.urlopen(req, timeout=20).read().decode("utf-8")
    except Exception as exc:
        print(f"[ERROR] Не удалось получить страницу канала: {exc}", file=sys.stderr)
        return []

    posts = []
    # Разбиваем по блокам сообщений
    blocks = re.split(r'<div class="tgme_widget_message_wrap', html)

    for block in blocks[1:]:
        # ID поста
        id_match = re.search(r'data-post="[^/]+/(\d+)"', block)
        if not id_match:
            continue
        msg_id = int(id_match.group(1))
        tg_link = f"https://t.me/{CHANNEL}/{msg_id}"

        image_url = extract_photo_url(block)

        # Текст поста
        text_match = re.search(
            r'<div class="tgme_widget_message_text[^>]*>(.*?)</div>',
            block, re.DOTALL
        )
        if not text_match:
            continue

        raw = text_match.group(1)
        text = re.sub(r"<br\s*/?>", "\n", raw)
        text = re.sub(r'<a[^>]*href="([^"]*)"[^>]*>([^<]*)</a>', r"\2 (\1)", text)
        text = re.sub(r"<[^>]+>", "", text)
        text = unescape(text).strip()

        if len(text) < 30:   # пропускаем слишком короткие
            continue

        # Дата публикации
        date_match = re.search(r'datetime="([^"]+)"', block)
        if date_match:
            try:
                dt = datetime.fromisoformat(date_match.group(1).replace("Z", "+00:00"))
                date_str = dt.strftime("%Y-%m-%d")
            except ValueError:
                date_str = datetime.now(timezone.utc).strftime("%Y-%m-%d")
        else:
            date_str = datetime.now(timezone.utc).strftime("%Y-%m-%d")

        posts.append({
            "msg_id": msg_id,
            "tg_link": tg_link,
            "image": image_url,
            "text": text,
            "date": date_str,
        })

    posts.sort(key=lambda p: p["msg_id"], reverse=True)
    return posts[:MAX_FETCH]


# ── Claude API ──────────────────────────────────────────────────────────────

def process_with_claude(raw_post: dict) -> PostMeta | None:
    text_input = raw_post["text"][:6000]
    try:
        response = get_client().messages.parse(
            model=MODEL,
            max_tokens=16000,   # thinking у Haiku 5.5 тоже расходует этот лимит
            output_config={"effort": "low"},
            system=SYSTEM_PROMPT,
            messages=[{
                "role": "user",
                "content": f"Текст поста:\n\n{text_input}"
            }],
            output_format=PostMeta,
        )
    except anthropic.APIError as exc:
        print(f"[ERROR] API-ошибка на посте {raw_post['msg_id']}: {exc}", file=sys.stderr)
        return None
    if response.stop_reason != "end_turn" or response.parsed_output is None:
        print(f"[WARN] Пост {raw_post['msg_id']} пропущен: stop_reason={response.stop_reason}",
              file=sys.stderr)
        return None
    return response.parsed_output


# ── Хранилище ───────────────────────────────────────────────────────────────

def load_posts() -> list[dict]:
    if not os.path.exists(POSTS_FILE):
        return []
    with open(POSTS_FILE, encoding="utf-8") as f:
        return json.load(f)


def save_posts(posts: list[dict]) -> None:
    os.makedirs(os.path.dirname(POSTS_FILE), exist_ok=True)
    with open(POSTS_FILE, "w", encoding="utf-8") as f:
        json.dump(posts, f, ensure_ascii=False, indent=2)


# ── Git ─────────────────────────────────────────────────────────────────────

def git_push(commit_msg: str) -> None:
    cmds = [
        ["git", "config", "user.email", "sync-bot@globalstudyy.com"],
        ["git", "config", "user.name", "Global Study Sync Bot"],
        ["git", "add", "data/posts.json"],
    ]
    if os.path.isdir(IMAGES_DIR):
        cmds.append(["git", "add", "--", IMAGES_DIR])
    for cmd in cmds:
        subprocess.run(cmd, cwd=REPO_ROOT, check=True, capture_output=True)

    result = subprocess.run(
        ["git", "commit", "-m", commit_msg],
        cwd=REPO_ROOT, capture_output=True, text=True
    )
    if result.returncode == 0:
        subprocess.run(["git", "push"], cwd=REPO_ROOT, check=True, capture_output=True)
        print(f"[OK] Запушено: {commit_msg}")
    else:
        print("[INFO] Нет изменений для коммита")


# ── Основной поток ───────────────────────────────────────────────────────────

def fetch_all_since(oldest_id: int) -> dict[int, dict]:
    """Листает канал назад (?before=) пока не дойдёт до oldest_id."""
    by_id: dict[int, dict] = {}
    before = None
    for _ in range(20):   # предохранитель
        page = fetch_channel_posts(before)
        if not page:
            break
        for p in page:
            by_id[p["msg_id"]] = p
        min_id = min(p["msg_id"] for p in page)
        if min_id <= oldest_id or min_id == before:
            break
        before = min_id
    return by_id


def post_exists(msg_id: int) -> bool:
    """Удалённый из канала пост отдаёт embed-страницу с tgme_widget_message_error."""
    url = f"https://t.me/{CHANNEL}/{msg_id}?embed=1"
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    try:
        html = urllib.request.urlopen(req, timeout=20).read().decode("utf-8")
    except Exception:
        return True   # сеть подвела — не удаляем
    return "tgme_widget_message_error" not in html


def refresh_images() -> None:
    existing = load_posts()
    if not existing:
        print("[INFO] posts.json пуст")
        return
    oldest = min(p["id"] for p in existing)
    scraped = fetch_all_since(oldest)
    changed = 0
    kept: list[dict] = []
    for post in existing:
        raw = scraped.get(post["id"])
        if raw is None:
            if not post_exists(post["id"]):
                print(f"[INFO]  {post['id']}: удалён из канала — убираю с сайта")
                changed += 1
                continue
            print(f"[WARN] Пост {post['id']} не найден на страницах канала — фото не тронуто")
            kept.append(post)
            continue
        kept.append(post)
        new_image = download_image(raw["image"], post["id"])
        if new_image != post.get("image"):
            post["image"] = new_image
            changed += 1
        print(f"[INFO]  {post['id']}: {new_image or '(нет фото)'}")
    save_posts(kept)
    print(f"[OK] Изменений: {changed}, постов осталось: {len(kept)}")


def main() -> None:
    if "--refresh-images" in sys.argv:
        refresh_images()
        return

    print(f"[INFO] Получение постов из @{CHANNEL}...")
    raw_posts = fetch_channel_posts()
    print(f"[INFO] Найдено {len(raw_posts)} постов на странице")

    existing = load_posts()
    existing_links = {p["tg_link"] for p in existing}

    new_raw = [p for p in raw_posts if p["tg_link"] not in existing_links]
    print(f"[INFO] Новых постов: {len(new_raw)}")

    if not new_raw:
        print("[INFO] Нет новых постов. Выход.")
        return

    processed = []
    for raw in new_raw:
        print(f"[INFO]  → обработка поста {raw['msg_id']}...")
        meta = process_with_claude(raw)
        if not meta:
            continue

        processed.append({
            "id": raw["msg_id"],
            "date": raw["date"],
            "category": meta.category,
            "title": meta.title,
            "preview": meta.preview,
            "text": meta.translated_text,
            "image": download_image(raw["image"], raw["msg_id"]),
            "tags": [t.lower() for t in meta.tags[:4]],
            "tg_link": raw["tg_link"],
        })

    if not processed:
        print("[INFO] Ни один пост не был обработан успешно. Выход.")
        return

    # Объединяем: новые посты первыми, затем старые, без дубликатов
    all_posts = processed + existing
    seen: set[str] = set()
    unique: list[dict] = []
    for p in all_posts:
        key = p.get("tg_link", str(p.get("id", "")))
        if key not in seen:
            seen.add(key)
            unique.append(p)

    # Свежие сверху по id поста (в канал могут попасть и старые посты со страницы)
    unique.sort(key=lambda p: p.get("id", 0), reverse=True)
    unique = unique[:MAX_STORE]   # не храним больше MAX_STORE постов

    save_posts(unique)
    print(f"[OK] Сохранено {len(unique)} постов в {POSTS_FILE}")

    if "--no-push" not in sys.argv:
        today = datetime.now(timezone.utc).strftime('%Y-%m-%d')
        git_push(f"content: добавить {len(processed)} новых постов из Telegram ({today})")


if __name__ == "__main__":
    main()
