import FlagMark from './FlagMark'
import FortSkyline from './FortSkyline'

/** Shared frame for the register and login screens. */
export default function AuthShell({ title, subtitle, children, aside }) {
  return (
    <section className="mx-auto grid min-h-[100svh] max-w-6xl items-center gap-12 px-5 pb-16 pt-28 md:px-8 lg:grid-cols-[1fr_1.05fr]">
      <div className="relative hidden h-full min-h-[520px] overflow-hidden rounded-[2rem] bg-laterite-2 lg:block">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,rgb(242_113_28/0.3),transparent_60%)]" />
        <div className="relative p-10">
          <FlagMark className="h-20 w-16" />
          <p lang="mr" className="mt-8 font-display text-5xl leading-tight text-haldi">{aside?.mr}</p>
          <p className="mt-4 max-w-[34ch] text-chuna-dim">{aside?.en}</p>
        </div>
        <FortSkyline className="absolute inset-x-0 bottom-0 h-40 w-full" ridgeColor="#4d2418" wallColor="#2A120D" />
      </div>
      <div className="w-full max-w-md justify-self-center lg:justify-self-start">
        <h1 className="text-4xl md:text-5xl">{title}</h1>
        {subtitle && <p className="mt-3 text-chuna-dim">{subtitle}</p>}
        <div className="mt-8">{children}</div>
      </div>
    </section>
  )
}
