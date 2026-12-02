import { useRef } from 'react'
import { motion } from 'framer-motion'
import { SectionHeading } from '../ui/SectionHeading'
import { universities } from '../../data/universities'
import type { University } from '../../types/university'
import { monogram } from '../../lib/monogram'

interface UniversitiesProps {
  onSelectUni: (uni: University) => void
}

export function Universities({ onSelectUni }: UniversitiesProps) {
  const carouselRef = useRef<HTMLDivElement>(null)

  const scroll = (dir: 'prev' | 'next') => {
    carouselRef.current?.scrollBy({
      left: dir === 'next' ? 304 : -304,
      behavior: 'smooth',
    })
  }

  return (
    <section id="universities" className="py-24 bg-white dark:bg-black">
      <div className="container mx-auto px-6">
        <div className="flex items-end justify-between mb-8">
          <SectionHeading kicker="Партнёры" title="Наши университеты" align="left" />
          <div className="flex gap-2">
            <button
              onClick={() => scroll('prev')}
              className="w-10 h-10 rounded-full border border-gray-300 dark:border-white/20 text-gray-900 dark:text-white hover:border-gold hover:text-gold transition-colors flex items-center justify-center"
              aria-label="Назад"
            >
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>
            <button
              onClick={() => scroll('next')}
              className="w-10 h-10 rounded-full border border-gray-300 dark:border-white/20 text-gray-900 dark:text-white hover:border-gold hover:text-gold transition-colors flex items-center justify-center"
              aria-label="Вперёд"
            >
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
          </div>
        </div>
        <div
          ref={carouselRef}
          className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide snap-x"
        >
          {universities.map(uni => (
            <motion.button
              key={uni.name}
              onClick={() => onSelectUni(uni)}
              className="liquid-glass group relative flex-shrink-0 w-72 min-h-[248px] p-6 rounded-2xl bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-white/10 text-left hover:border-gold/40 snap-start overflow-hidden flex flex-col"
            >
              {/* цветное свечение флага */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-6 -top-8 text-[140px] leading-none blur-2xl opacity-25 dark:opacity-30 select-none"
              >
                {uni.flag}
              </span>
              <div className="relative flex items-center gap-3 mb-5">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#f3d77a] via-gold to-gold-dark p-px shadow-[0_6px_20px_-6px_rgba(212,175,55,.55)]">
                  <div className="w-full h-full rounded-[11px] bg-white dark:bg-zinc-950 flex items-center justify-center font-inter font-extrabold text-[13px] tracking-tight text-gold-dark dark:text-gold">
                    {monogram(uni.name)}
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-gold/10 px-2.5 py-1 text-xs text-gold-dark dark:text-gold">
                  <span aria-hidden="true">{uni.flag}</span>
                  {uni.country}
                </span>
              </div>
              <div className="relative font-syne font-bold text-gray-900 dark:text-white text-lg leading-tight mb-3">
                {uni.name}
              </div>
              <p className="relative text-gray-500 dark:text-white/50 text-xs leading-relaxed line-clamp-2 mb-4">
                {uni.funding}
              </p>
              <span className="relative mt-auto inline-flex items-center gap-1 text-gold text-sm font-medium">
                Подробнее
                <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="transition-transform duration-200 group-hover:translate-x-1">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </span>
            </motion.button>
          ))}
        </div>
        <p className="text-center text-gray-400 dark:text-white/40 text-sm mt-6">
          И ещё более 100 топовых университетов с возможностью получить грант до 100%.
        </p>
      </div>
    </section>
  )
}
