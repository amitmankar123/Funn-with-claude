import Liquid from './Liquid'
import { durationLabel, formatRupees } from '../utils/format'

/**
 * A membership plan drawn as a hanging war banner with a swallow-tail hem.
 * The highlighted plan is dyed saffron.
 */
export default function PlanBanner({ plan, action }) {
  const hi = plan.highlighted
  return (
    <Liquid strength={26} className="relative">
      <article
        className={`relative flex h-full flex-col px-7 pb-20 pt-9 ${
          hi ? 'bg-bhagwa text-laterite' : 'bg-laterite-2 text-chuna'
        }`}
        style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% calc(100% - 34px), 0 100%)' }}
      >
        <span className={`absolute inset-x-0 top-0 h-2 ${hi ? 'bg-laterite/25' : 'bg-haldi/70'}`} aria-hidden="true" />
        <p lang="mr" className={`font-display text-5xl ${hi ? 'text-laterite' : 'text-haldi'}`}>
          {plan.marathiName}
        </p>
        <h3 className="mt-2 font-display text-2xl">
          {plan.name}
          <span className={`ml-2 font-body text-base font-normal ${hi ? 'text-laterite/75' : 'text-chuna-dim'}`}>
            {durationLabel(plan.durationMonths)}
          </span>
        </h3>
        <p className="mt-6 font-display text-4xl tabular-nums">{formatRupees(plan.price)}</p>
        <p className={`mt-3 ${hi ? 'text-laterite/80' : 'text-chuna-dim'}`}>{plan.tagline}</p>
        <ul className="mt-6 space-y-2.5">
          {plan.features.map((f) => (
            <li key={f} className="flex gap-3">
              <svg viewBox="0 0 16 16" className={`mt-1.5 h-3.5 w-3.5 shrink-0 ${hi ? 'text-laterite' : 'text-bhagwa'}`} aria-hidden="true">
                <path d="M2 8.5l4 4 8-9" fill="none" stroke="currentColor" strokeWidth="2.2" />
              </svg>
              <span>{f}</span>
            </li>
          ))}
        </ul>
        <div className="mt-auto pt-8">{action}</div>
      </article>
    </Liquid>
  )
}
