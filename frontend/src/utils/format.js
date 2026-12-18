const rupee = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })
const day = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

export const formatRupees = (n) => rupee.format(Number(n ?? 0))
export const formatDate = (d) => (d ? day.format(new Date(d)) : '—')

export const durationLabel = (months) =>
  months === 12 ? '1 year' : months === 1 ? '1 month' : `${months} months`

export const initials = (name = '') =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('')

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
