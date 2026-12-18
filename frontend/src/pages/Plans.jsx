import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import PlanBanner from '../components/PlanBanner'
import { useAuth } from '../context/AuthContext'
import { authApi, memberApi, publicApi } from '../api/endpoints'
import { errorMessage } from '../api/client'
import { durationLabel, formatDate, formatRupees } from '../utils/format'

export default function Plans() {
  const { isMember } = useAuth()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const [plans, setPlans] = useState([])
  // undefined while loading, null when there is no active membership
  const [active, setActive] = useState(undefined)
  const [memberError, setMemberError] = useState('')
  const [error, setError] = useState('')
  const [chosen, setChosen] = useState(null)
  const [paying, setPaying] = useState(false)
  const [payError, setPayError] = useState('')
  const dialog = useRef(null)

  useEffect(() => {
    publicApi.plans().then(setPlans).catch((e) => setError(errorMessage(e)))
    if (!isMember) return setActive(null)
    setMemberError('')
    authApi.me().then((me) => setActive(me.activeMembership ?? null)).catch((e) => setMemberError(errorMessage(e)))
  }, [isMember])

  // ?plan=ID (from the landing page or after registering) opens the checkout directly.
  useEffect(() => {
    const id = Number(params.get('plan'))
    if (!id || !plans.length || !isMember || active !== null) return
    const plan = plans.find((p) => p.id === id)
    if (plan) openCheckout(plan)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plans, isMember, active])

  const openCheckout = (plan) => {
    setChosen(plan)
    setPayError('')
    dialog.current?.showModal()
  }

  const closeCheckout = () => {
    dialog.current?.close()
    setChosen(null)
    if (params.get('plan')) setParams({}, { replace: true })
  }

  const pay = async () => {
    setPaying(true)
    setPayError('')
    try {
      await memberApi.subscribe(chosen.id)
      dialog.current?.close()
      navigate('/my-card', { state: { fresh: true } })
    } catch (e) {
      setPayError(errorMessage(e))
    } finally {
      setPaying(false)
    }
  }

  const actionFor = (plan) => {
    const tone = plan.highlighted ? 'bg-laterite text-chuna hover:bg-laterite-2' : 'bg-bhagwa text-laterite hover:bg-haldi'
    if (!isMember)
      return <Link to={`/register?plan=${plan.id}`} className={`btn w-full ${tone}`}>Join with {plan.name}</Link>
    if (active === undefined)
      return <button type="button" className={`btn w-full ${tone}`} disabled>Checking your membership…</button>
    if (active)
      return active.planCode === plan.code
        ? <Link to="/my-card" className={`btn w-full ${tone}`}>Your current plan</Link>
        : <button type="button" className={`btn w-full ${tone}`} disabled>Available after {formatDate(active.endDate)}</button>
    return (
      <button type="button" className={`btn w-full ${tone}`} onClick={() => openCheckout(plan)}>
        Choose {plan.name}
      </button>
    )
  }

  return (
    <section className="mx-auto max-w-7xl px-5 pb-10 pt-32 md:px-8">
      <h1 className="text-4xl md:text-6xl">Memberships</h1>
      <p className="mt-4 max-w-[56ch] text-chuna-dim">
        Every plan includes the full floor and the free guides. You get your I-card as soon as you join.
      </p>

      {memberError && <p role="alert" className="mt-8 rounded-2xl border border-bhagwa/40 p-5">{memberError}</p>}

      {active && (
        <div className="mt-8 flex flex-col gap-4 rounded-3xl border border-haldi/30 bg-laterite-2 p-6 md:flex-row md:items-center md:justify-between">
          <p>
            You're a <span className="text-haldi">{active.planName}</span> member until {formatDate(active.endDate)}.
          </p>
          <Link to="/my-card" className="btn-primary">Open my I-card</Link>
        </div>
      )}

      {error ? (
        <p role="alert" className="mt-10 rounded-2xl border border-bhagwa/40 p-6">{error}</p>
      ) : (
        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {plans.map((p) => (
            <PlanBanner key={p.id} plan={p} action={actionFor(p)} />
          ))}
        </div>
      )}

      <dialog
        ref={dialog}
        onClose={() => setChosen(null)}
        className="m-auto w-[min(30rem,92vw)] rounded-3xl border border-chuna/15 bg-laterite-2 p-0 text-chuna backdrop:bg-black/70 backdrop:backdrop-blur-sm"
      >
        {chosen && (
          <div className="p-8">
            <h2 className="text-3xl">Confirm your membership</h2>
            <dl className="mt-6 space-y-3">
              <div className="flex justify-between gap-4">
                <dt className="text-chuna-dim">Plan</dt>
                <dd>{chosen.name} <span lang="mr" className="text-haldi">({chosen.marathiName})</span></dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-chuna-dim">Length</dt>
                <dd>{durationLabel(chosen.durationMonths)}, starting today</dd>
              </div>
              <div className="flex justify-between gap-4 border-t border-chuna/10 pt-3">
                <dt className="text-chuna-dim">Total</dt>
                <dd className="font-display text-2xl">{formatRupees(chosen.price)}</dd>
              </div>
            </dl>
            <p className="mt-6 rounded-2xl bg-laterite p-4 text-sm text-chuna-dim">
              Test mode: no money is charged. Payment is simulated until a payment gateway is connected.
            </p>
            {payError && <p role="alert" className="mt-4 text-bhagwa">{payError}</p>}
            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button type="button" className="btn-ghost" onClick={closeCheckout} disabled={paying}>Cancel</button>
              <button type="button" className="btn-primary" onClick={pay} disabled={paying}>
                {paying ? 'Processing…' : `Pay ${formatRupees(chosen.price)}`}
              </button>
            </div>
          </div>
        )}
      </dialog>
    </section>
  )
}
