import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { authApi, memberApi } from '../api/endpoints'
import { errorMessage } from '../api/client'
import { formatDate, formatRupees } from '../utils/format'

const statusTone = {
  ACTIVE: 'text-haldi',
  EXPIRED: 'text-chuna-dim',
  CANCELLED: 'text-bhagwa',
}

export default function Dashboard() {
  const [me, setMe] = useState(null)
  const [history, setHistory] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([authApi.me(), memberApi.history()])
      .then(([m, h]) => {
        setMe(m)
        setHistory(h)
      })
      .catch((e) => setError(errorMessage(e)))
  }, [])

  if (error)
    return (
      <section className="mx-auto max-w-3xl px-5 pb-10 pt-40">
        <h1 className="text-4xl">Your membership didn't load</h1>
        <p role="alert" className="mt-4 text-chuna-dim">{error}</p>
        <button type="button" className="btn-primary mt-8" onClick={() => window.location.reload()}>Try again</button>
      </section>
    )
  if (!me) return <p className="mx-auto max-w-3xl px-5 pt-36 text-chuna-dim">Loading your membership…</p>

  const active = me.activeMembership
  const daysLeft = active ? Math.max(0, Math.ceil((new Date(active.endDate) - new Date()) / 86400000) + 1) : 0

  return (
    <section className="mx-auto max-w-5xl px-5 pb-10 pt-32 md:px-8">
      <p lang="mr" className="font-display text-2xl text-haldi">नमस्कार,</p>
      <h1 className="mt-1 text-4xl md:text-6xl">{me.user.name}</h1>

      {active ? (
        <div className="mt-10 grid gap-6 rounded-[2rem] border border-haldi/25 bg-laterite-2 p-8 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <p className="text-chuna-dim">Your membership</p>
            <p className="mt-1 font-display text-3xl">
              {active.planName} <span lang="mr" className="text-haldi">{active.planMarathiName}</span>
            </p>
            <p className="mt-3 text-chuna-dim">
              Valid until {formatDate(active.endDate)}, {daysLeft} {daysLeft === 1 ? 'day' : 'days'} left. Member code{' '}
              <span className="tracking-wider text-chuna">{active.memberCode}</span>
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <Link to="/my-card" className="btn-primary text-lg">Open my I-card</Link>
            <button type="button" className="btn-ghost" onClick={() => window.dispatchEvent(new Event('chat:open'))}>
              Message the gym team
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-10 rounded-[2rem] border border-bhagwa/30 bg-laterite-2 p-8">
          <p className="font-display text-3xl">You don't have a membership yet</p>
          <p className="mt-3 max-w-[50ch] text-chuna-dim">
            Pick a plan to get floor access and your member I-card. The diet and cardio guides are free either way.
          </p>
          <Link to="/plans" className="btn-primary mt-6">Choose a plan</Link>
        </div>
      )}

      <div className="mt-14 grid gap-10 md:grid-cols-2">
        <div>
          <h2 className="text-2xl md:text-3xl">Your guides</h2>
          <ul className="mt-5 space-y-3">
            <li><Link to="/programs/bulk" className="text-haldi hover:underline">Bulking diet</Link></li>
            <li><Link to="/programs/cut" className="text-haldi hover:underline">Cutting diet</Link></li>
            <li><Link to="/programs/cardio" className="text-haldi hover:underline">Cardio routines</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="text-2xl md:text-3xl">Membership history</h2>
          {history.length === 0 ? (
            <p className="mt-5 text-chuna-dim">Your memberships will be listed here.</p>
          ) : (
            <ul className="mt-5 divide-y divide-chuna/10">
              {history.map((h) => (
                <li key={h.subscriptionId} className="flex justify-between gap-4 py-3">
                  <span>
                    {h.planName}
                    <span className="block text-sm text-chuna-dim">
                      {formatDate(h.startDate)} to {formatDate(h.endDate)}
                    </span>
                  </span>
                  <span className="text-right">
                    {formatRupees(h.amountPaid)}
                    <span className={`block text-sm ${statusTone[h.status]}`}>{h.status.toLowerCase()}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}
