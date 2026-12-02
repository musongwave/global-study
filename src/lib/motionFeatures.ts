// Отдельный чанк с движком framer-motion: грузится после первого рендера.
// domMax (а не domAnimation) — нужен для layout-анимаций сетки постов.
export { domMax as default } from 'framer-motion'
