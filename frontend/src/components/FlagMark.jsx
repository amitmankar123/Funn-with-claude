/** The Bhagwa Dhwaj, the Maratha double pennant, as a small mark. */
export default function FlagMark({ className = 'h-8 w-8', title }) {
  return (
    <svg viewBox="0 0 40 48" className={className} role={title ? 'img' : undefined} aria-hidden={title ? undefined : true}>
      {title && <title>{title}</title>}
      <rect x="4" y="2" width="3" height="44" rx="1.5" fill="#E9B23F" />
      <circle cx="5.5" cy="3" r="2.6" fill="#E9B23F" />
      <path d="M7 5 L38 16 L7 25 Z" fill="#F2711C" />
      <path d="M7 21 L32 28.5 L7 36 Z" fill="#C9520B" />
    </svg>
  )
}
