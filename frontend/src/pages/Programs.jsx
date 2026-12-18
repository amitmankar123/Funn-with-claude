import { useEffect, useState } from 'react'
import { NavLink, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import Liquid from '../components/Liquid'
import { publicApi } from '../api/endpoints'
import { errorMessage } from '../api/client'

const tabs = [
  { slug: 'bulk', label: 'Bulking' },
  { slug: 'cut', label: 'Cutting' },
  { slug: 'cardio', label: 'Cardio' },
]

export default function Programs() {
  const { slug = 'bulk' } = useParams()
  const [program, setProgram] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let live = true
    setError('')
    publicApi
      .program(slug)
      .then((p) => live && setProgram(p))
      .catch((e) => live && setError(errorMessage(e)))
    return () => {
      live = false
    }
  }, [slug])

  return (
    <section className="mx-auto max-w-6xl px-5 pb-10 pt-32 md:px-8">
      <h1 className="text-4xl md:text-6xl">Diet and cardio guides</h1>
      <p className="mt-4 max-w-[56ch] text-chuna-dim">Free for everyone. Pick your goal and follow the plan for four weeks before you judge it.</p>

      <nav className="mt-10 flex flex-wrap gap-2" aria-label="Guides">
        {tabs.map((t) => (
          <NavLink
            key={t.slug}
            to={`/programs/${t.slug}`}
            className={({ isActive }) =>
              `rounded-full px-5 py-2 font-semibold transition-colors ${
                isActive || (t.slug === 'bulk' && !slug) ? 'bg-bhagwa text-laterite' : 'border border-chuna/20 text-chuna-dim hover:border-haldi hover:text-haldi'
              }`
            }
          >
            {t.label}
          </NavLink>
        ))}
      </nav>

      {error && <p role="alert" className="mt-10 rounded-2xl border border-bhagwa/40 p-6">{error}</p>}

      <AnimatePresence mode="wait">
        {program && !error && (
          <motion.article
            key={program.slug}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35 }}
            className="mt-14"
          >
            <header className="grid gap-6 lg:grid-cols-[auto_1fr] lg:items-end lg:gap-14">
              <Liquid as="p" strength={24} lang="mr" className="w-fit font-display text-7xl text-bhagwa md:text-8xl">
                {program.marathiTitle}
              </Liquid>
              <div>
                <h2 className="text-3xl text-haldi md:text-4xl">{program.title}</h2>
                <p className="mt-3 max-w-[60ch] text-lg">{program.summary}</p>
              </div>
            </header>

            <dl className="mt-12 grid gap-px overflow-hidden rounded-3xl border border-chuna/10 bg-chuna/10 sm:grid-cols-2 lg:grid-cols-4">
              {program.stats.map((s) => (
                <div key={s.label} className="bg-laterite-2 p-6">
                  <dt className="text-chuna-dim">{s.label}</dt>
                  <dd className="mt-1 font-display text-xl text-chuna">{s.value}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-16 grid gap-14 lg:grid-cols-[1.4fr_1fr]">
              <div>
                <h3 className="text-2xl text-chuna md:text-3xl">{program.slug === 'cardio' ? 'Sessions' : 'A day of eating'}</h3>
                <ol className="relative mt-8 space-y-9 border-l border-haldi/30 pl-8">
                  {program.blocks.map((b) => (
                    <li key={b.heading} className="relative">
                      <span className="absolute -left-[39px] top-2 h-3.5 w-3.5 rounded-full border-2 border-haldi bg-laterite" aria-hidden="true" />
                      <p className="font-display text-xl text-haldi">
                        {b.heading} <span className="ml-2 font-body text-base text-chuna-dim">{b.meta}</span>
                      </p>
                      <ul className="mt-2 space-y-1.5">
                        {b.items.map((item) => (
                          <li key={item} className="max-w-[60ch]">{item}</li>
                        ))}
                      </ul>
                    </li>
                  ))}
                </ol>
              </div>
              <aside>
                <h3 className="text-2xl text-chuna md:text-3xl">Coach's notes</h3>
                <ul className="mt-8 space-y-5">
                  {program.tips.map((t) => (
                    <li key={t} className="border-l-2 border-bhagwa pl-5 text-chuna-dim">{t}</li>
                  ))}
                </ul>
                <p className="mt-10 rounded-2xl bg-laterite-2 p-5 text-sm text-chuna-dim">
                  This is general guidance, not medical advice. Scale portions to your body weight, and check with
                  a doctor first if you have a medical condition.
                </p>
              </aside>
            </div>
          </motion.article>
        )}
      </AnimatePresence>
    </section>
  )
}
