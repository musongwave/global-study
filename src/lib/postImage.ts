/** Путь к фото поста с учётом base URL деплоя (GitHub Pages: /global-study/, AWS: /).
 *  Пустая строка — у поста нет фото, показываем заглушку. */
export function postImageUrl(image: string | undefined, base: string = import.meta.env.BASE_URL): string {
  if (!image) return ''
  if (/^(https?:)?\/\//.test(image)) return image
  return `${base.replace(/\/$/, '')}/${image.replace(/^\//, '')}`
}
