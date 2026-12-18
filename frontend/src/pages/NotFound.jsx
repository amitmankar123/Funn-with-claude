import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <section className="mx-auto max-w-3xl px-5 pb-10 pt-40 text-center">
      <p lang="mr" className="font-display text-7xl text-bhagwa">वाट चुकली?</p>
      <h1 className="mt-4 text-3xl md:text-4xl">This page doesn't exist</h1>
      <p className="mt-3 text-chuna-dim">The link may be old, or the address may have a typo.</p>
      <Link to="/" className="btn-primary mt-8">Go to the home page</Link>
    </section>
  )
}
