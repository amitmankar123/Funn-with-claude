import { lazy, Suspense, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import Liquid from '../components/Liquid'
import FortSkyline from '../components/FortSkyline'
import PlanBanner from '../components/PlanBanner'
import SceneBoundary from '../components/SceneBoundary'
import { publicApi } from '../api/endpoints'
import { errorMessage } from '../api/client'
import { prefersReducedMotion } from '../utils/format'

const HeroScene = lazy(() => import('../components/three/HeroScene'))

const virtues = [
  {
    word: 'शिस्त',
    name: 'Discipline',
    text: "Shivaji Maharaj's soldiers drilled before every campaign. Show up on schedule, especially on the days you don't feel like it.",
  },
  {
    word: 'गनिमी कावा',
    name: 'Strategy',
    text: 'The Marathas won with planning, not brute force. Train with a plan, log your lifts, and adjust every month.',
  },
  {
    word: 'स्वाभिमान',
    name: 'Self-respect',
    text: 'Strength is for carrying your family, your community and yourself with dignity, not only for the mirror.',
  },
]

const spaces = [
  ['Strength floor', 'Six squat racks, two deadlift platforms and dumbbells up to 50 kg.'],
  ['Cardio arena', 'Treadmills, air bikes, rowers and a stair climber for your fort-step intervals.'],
  ['Mallakhamb and akhada', 'A traditional wooden pole and a mud-floor wrestling pit, with coaching on weekends.'],
  ['Recovery', 'A steam room and a quiet stretching corner for the end of a hard session.'],
]

const guides = [
  { slug: 'bulk', mr: 'बल्किंग', title: 'Bulking', text: 'Add muscle on poha, bhakri and dal, with a day of meals laid out hour by hour.' },
  { slug: 'cut', mr: 'कटिंग', title: 'Cutting', text: 'Lose fat while keeping your strength, with a high-protein plan you can follow at home.' },
  { slug: 'cardio', mr: 'कार्डिओ', title: 'Cardio', text: 'Stair intervals, incline walks and weekend treks to Sinhagad or Rajgad.' },
]

const rise = (delay) => ({
  initial: { opacity: 0, y: 40 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.9, delay, ease: [0.2, 0.7, 0.2, 1] },
})

export default function Landing() {
  const reduced = prefersReducedMotion()
  const [plans, setPlans] = useState([])
  const [plansError, setPlansError] = useState('')

  useEffect(() => {
    publicApi.plans().then(setPlans).catch((e) => setPlansError(errorMessage(e)))
  }, [])

  return (
    <>
      {/* Hero: the 3D flag and kettlebell are the one big moment on the page */}
      <section className="grain relative isolate min-h-[100svh] overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_72%_38%,rgb(242_113_28/0.22),transparent_55%),radial-gradient(ellipse_at_10%_90%,rgb(163_32_26/0.25),transparent_50%)]" />
        <div className="absolute inset-0 opacity-40 md:opacity-100">
          <SceneBoundary>
            <Suspense fallback={null}>
              <HeroScene reduced={reduced} />
            </Suspense>
          </SceneBoundary>
        </div>
        <FortSkyline className="pointer-events-none absolute inset-x-0 bottom-0 h-[22vh] min-h-[120px] w-full" ridgeColor="#3A1A12" wallColor="#2A120D" />

        <div className="pointer-events-none relative mx-auto flex min-h-[100svh] max-w-7xl flex-col justify-center px-5 pb-40 pt-32 md:px-8">
          <motion.p {...rise(0.1)} lang="mr" className="font-display text-xl text-haldi md:text-2xl">
            ॥ जय भवानी, जय शिवाजी ॥
          </motion.p>
          <Liquid as="h1" strength={16} className="pointer-events-auto mt-4 w-fit text-[clamp(3.2rem,9vw,7.6rem)] leading-[0.92] text-chuna">
            <motion.span {...rise(0.25)} className="block">Chhatrapati</motion.span>
            <motion.span {...rise(0.4)} className="block text-bhagwa">Shivaji Gym</motion.span>
          </Liquid>
          <motion.p {...rise(0.6)} className="mt-7 max-w-[44ch] text-lg text-chuna-dim md:text-xl">
            Train like the Mavle who held the Sahyadri forts. Heavy iron, honest food, and the discipline
            to show up every day.
          </motion.p>
          <motion.div {...rise(0.75)} className="pointer-events-auto mt-9 flex flex-wrap gap-3">
            <Link to="/plans" className="btn-primary text-lg">Become a member</Link>
            <Link to="/programs" className="btn-ghost text-lg">Free diet and cardio guides</Link>
          </motion.div>
        </div>
        <p className="pointer-events-none absolute bottom-6 right-6 hidden text-sm text-chuna-dim/70 md:block">
          Move your cursor over the flag and the kettlebell
        </p>
      </section>

      {/* What the forts teach */}
      <section className="mx-auto max-w-7xl px-5 py-28 md:px-8">
        <div className="grid gap-14 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <h2 className="text-4xl text-chuna md:text-6xl">What the forts teach</h2>
            <p className="mt-6 max-w-[48ch] text-chuna-dim">
              Swarajya wasn't won in a day. It was built fort by fort, season after season. A strong body is
              built the same way, and that's how we coach.
            </p>
          </div>
          <dl className="divide-y divide-chuna/10 border-y border-chuna/10">
            {virtues.map((v) => (
              <div key={v.name} className="grid gap-2 py-8 md:grid-cols-[14rem_1fr] md:gap-8">
                <dt>
                  <Liquid as="span" strength={20} className="block w-fit font-display text-5xl text-bhagwa" lang="mr">
                    {v.word}
                  </Liquid>
                  <span className="mt-1 block text-chuna-dim">{v.name}</span>
                </dt>
                <dd className="self-center text-lg">{v.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* The floor */}
      <section className="border-y border-chuna/10 bg-laterite-2/60">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-24 md:px-8 lg:grid-cols-2">
          <div>
            <h2 className="text-4xl md:text-5xl">One floor, old and new</h2>
            <p className="mt-6 max-w-[46ch] text-chuna-dim">
              Modern racks and machines sit next to the mallakhamb and the akhada, the training grounds
              Maharashtra had long before anyone said "gym".
            </p>
          </div>
          <dl className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {spaces.map(([name, text]) => (
              <div key={name} className="border-l-2 border-bhagwa pl-5">
                <dt className="font-display text-2xl text-haldi">{name}</dt>
                <dd className="mt-2 text-chuna-dim">{text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Free guides */}
      <section className="mx-auto max-w-7xl px-5 py-28 md:px-8">
        <h2 className="text-4xl md:text-6xl">Diet and cardio guides, free for everyone</h2>
        <p className="mt-5 max-w-[52ch] text-chuna-dim">No membership needed. Pick the guide that matches your goal.</p>
        <ul className="mt-12 divide-y divide-chuna/10 border-y border-chuna/10">
          {guides.map((g) => (
            <li key={g.slug}>
              <Link to={`/programs/${g.slug}`} className="group grid items-baseline gap-2 py-8 md:grid-cols-[16rem_1fr_auto] md:gap-10">
                <Liquid as="span" strength={22} className="block w-fit font-display text-5xl text-chuna transition-colors group-hover:text-bhagwa md:text-6xl" lang="mr">
                  {g.mr}
                </Liquid>
                <span>
                  <span className="block font-display text-2xl text-haldi">{g.title}</span>
                  <span className="mt-1 block max-w-[52ch] text-chuna-dim">{g.text}</span>
                </span>
                <span className="text-chuna-dim transition-colors group-hover:text-haldi">Read the guide</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Memberships */}
      <section className="mx-auto max-w-7xl px-5 pb-12 md:px-8">
        <h2 className="text-4xl md:text-6xl">Choose your rank</h2>
        <p className="mt-5 max-w-[54ch] text-chuna-dim">
          Every member gets an I-card the moment they join. Longer plans add coaching time.
        </p>
        {plansError ? (
          <p role="alert" className="mt-10 rounded-2xl border border-bhagwa/40 p-6 text-chuna-dim">{plansError}</p>
        ) : (
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {plans.map((p) => (
              <PlanBanner
                key={p.id}
                plan={p}
                action={
                  <Link
                    to={`/plans?plan=${p.id}`}
                    className={`btn w-full ${p.highlighted ? 'bg-laterite text-chuna hover:bg-laterite-2' : 'bg-bhagwa text-laterite hover:bg-haldi'}`}
                  >
                    Choose {p.name}
                  </Link>
                }
              />
            ))}
          </div>
        )}
      </section>
    </>
  )
}
