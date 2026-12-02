import { useState, type ReactElement } from 'react'
import { postImageUrl } from '../../lib/postImage'
import type { Post } from '../../types/post'

const COVER_TINT: Record<Post['category'], string> = {
  новости: 'from-sky-900/70',
  образование: 'from-emerald-900/70',
  возможности: 'from-[#5a4512]/80',
  ресурсы: 'from-violet-900/70',
}

const COVER_ICON: Record<Post['category'], ReactElement> = {
  новости: <path d="M4 5h13v14H6a2 2 0 0 1-2-2V5Zm13 4h3v8a2 2 0 0 1-2 2M8 9h5M8 13h5" />,
  образование: <path d="m2 9 10-5 10 5-10 5L2 9Zm4 2v5c3 2.5 9 2.5 12 0v-5" />,
  возможности: <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3Z" />,
  ресурсы: <path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2V5Zm0 16a2 2 0 0 1 2-2h12" />,
}

interface PostCoverProps {
  post: Post
  className?: string
}

/** Фото поста или фирменная заглушка (градиент категории + золотое свечение + иконка). */
export function PostCover({ post, className = '' }: PostCoverProps) {
  const src = postImageUrl(post.image)
  const [failed, setFailed] = useState(false)
  const showImage = src && !failed

  return (
    <div className={`overflow-hidden bg-zinc-900 ${className || 'relative'}`}>
      {showImage ? (
        <img
          src={src}
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
          loading="lazy"
          onError={() => setFailed(true)}
        />
      ) : (
        <div
          data-testid="post-cover-fallback"
          className={`absolute inset-0 bg-gradient-to-br ${COVER_TINT[post.category] ?? 'from-zinc-800'} via-zinc-900 to-black`}
          aria-hidden="true"
        >
          <div className="absolute -right-10 -top-10 w-48 h-48 rounded-full bg-gold/20 blur-3xl" />
          <div
            className="absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage:
                'linear-gradient(rgba(255,255,255,.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.8) 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          />
          <svg
            className="absolute right-5 bottom-4 w-20 h-20 text-gold/40"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {COVER_ICON[post.category]}
          </svg>
          <span className="absolute left-5 bottom-4 font-syne font-extrabold text-2xl text-white/15 uppercase tracking-wider">
            {post.category}
          </span>
        </div>
      )}
    </div>
  )
}
