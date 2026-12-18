import { useId } from 'react'

export default function Field({ label, error, hint, ...input }) {
  const id = useId()
  const describedBy = error ? `${id}-err` : hint ? `${id}-hint` : undefined
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      <input id={id} className={`field ${error ? 'border-bhagwa' : ''}`} aria-invalid={!!error} aria-describedby={describedBy} {...input} />
      {error ? (
        <p id={`${id}-err`} className="mt-1.5 text-sm text-bhagwa">{error}</p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-chuna-dim/80">{hint}</p>
      ) : null}
    </div>
  )
}
