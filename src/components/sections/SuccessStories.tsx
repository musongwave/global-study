import { motion } from 'framer-motion'
import { LinkButton } from '../ui/Button'
import { SectionHeading } from '../ui/SectionHeading'

const STORIES = [
  {
    name: 'Алия М.',
    location: 'Казахстан',
    university: 'TU Berlin, Германия',
    quote: 'Global Study помогли мне с мотивационным письмом и языковыми требованиями. Получила оффер за 3 месяца!',
    initials: 'АМ',
  },
  {
    name: 'Дмитрий К.',
    location: 'Украина',
    university: 'University of Warsaw, Польша',
    quote: 'Команда сопровождала меня на каждом шагу — от выбора программы до получения студенческой визы.',
    initials: 'ДК',
  },
  {
    name: 'Нилуфар Р.',
    location: 'Узбекистан',
    university: 'Charles University, Чехия',
    quote: 'Даже не верила, что смогу поступить на грант. Global Study показали, что это реально.',
    initials: 'НР',
  },
  {
    name: 'Сергей Л.',
    location: 'Беларусь',
    university: 'Corvinus University, Венгрия',
    quote: 'Грамотная помощь с документами и подготовка к интервью — всё прошло идеально.',
    initials: 'СЛ',
  },
  {
    name: 'Мадина Т.',
    location: 'Кыргызстан',
    university: 'Masaryk University, Чехия',
    quote: 'Получила Erasmus+ стипендию. Без Global Study я бы не знала с чего начать.',
    initials: 'МТ',
  },
  {
    name: 'Арман Б.',
    location: 'Казахстан',
    university: 'Vilnius University, Литва',
    quote: 'Всё организовано чётко: сроки, документы, визовый центр. Никакого стресса.',
    initials: 'АБ',
  },
]

export function SuccessStories() {
  return (
    <section className="py-24 bg-gray-50 dark:bg-zinc-950">
      <div className="container mx-auto px-6">
        <SectionHeading
          kicker="Отзывы студентов"
          title="Истории успеха"
          subtitle="Более 3 000 студентов из СНГ уже учатся в топовых университетах мира"
          className="mb-16"
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {STORIES.map((s, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
            >
              <figure className="liquid-glass group relative h-full overflow-hidden bg-white dark:bg-zinc-900 rounded-2xl p-6 flex flex-col gap-5 border border-gray-100 dark:border-white/5 hover:border-gold/30 dark:hover:border-gold/30">
                {/* золотая кромка сверху */}
                <span aria-hidden="true" className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-gold/60 to-transparent" />
                <svg aria-hidden="true" className="absolute right-5 top-4 w-12 h-12 text-gold/15 dark:text-gold/20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M9.6 6C6.5 7.2 4.5 9.9 4.5 13.4V18h5.6v-5.6H7.4c.1-2 1.2-3.5 3.1-4.4L9.6 6Zm9 0c-3.1 1.2-5.1 3.9-5.1 7.4V18h5.6v-5.6h-2.7c.1-2 1.2-3.5 3.1-4.4L18.6 6Z" />
                </svg>
                <blockquote className="relative text-[15px] text-gray-600 dark:text-white/75 leading-relaxed">
                  {s.quote}
                </blockquote>
                <figcaption className="relative mt-auto flex items-center gap-3 pt-4 border-t border-gray-100 dark:border-white/5">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#e8c65a] to-[#b8962c] flex items-center justify-center text-black font-bold text-xs flex-shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,.4)]">
                    {s.initials}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-gray-900 dark:text-white text-sm">{s.name}</p>
                    <p className="text-xs text-gray-400 dark:text-white/40 truncate">
                      {s.location} <span className="text-gold">→</span> {s.university}
                    </p>
                  </div>
                </figcaption>
              </figure>
            </motion.div>
          ))}
        </div>

        <div className="text-center">
          <LinkButton href="https://t.me/globalstudyuzz" target="_blank" rel="noopener noreferrer" variant="gold">
            Начать свой путь
          </LinkButton>
        </div>
      </div>
    </section>
  )
}
