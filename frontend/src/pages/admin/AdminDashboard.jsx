import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import FlagMark from '../../components/FlagMark'
import AdminChat from './AdminChat'
import Status from './Status'
import useAdminChat from '../../chat/useAdminChat'
import { useAuth } from '../../context/AuthContext'
import { adminApi } from '../../api/endpoints'
import { errorMessage } from '../../api/client'
import { formatDate, formatRupees } from '../../utils/format'

const TABS = ['Overview', 'Members', 'Memberships', 'Plans', 'Chat']

function ErrorNote({ children }) {
  return children ? <p role="alert" className="rounded-2xl border border-bhagwa/40 p-4 text-bhagwa">{children}</p> : null
}

/* ---------------- Overview ---------------- */
function Overview() {
  const [stats, setStats] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => {
    adminApi.stats().then(setStats).catch((e) => setError(errorMessage(e)))
  }, [])
  if (error) return <ErrorNote>{error}</ErrorNote>
  if (!stats) return <p className="text-chuna-dim">Loading…</p>
  const max = Math.max(1, ...stats.activeByPlan.map((p) => p.members))
  const tiles = [
    ['Registered members', stats.totalMembers],
    ['Active memberships', stats.activeMembers],
    ['Joined in the last 30 days', stats.newMembersLast30Days],
    ['Revenue (test payments)', formatRupees(stats.totalRevenue)],
  ]
  return (
    <div className="space-y-10">
      <dl className="grid gap-px overflow-hidden rounded-3xl border border-chuna/10 bg-chuna/10 sm:grid-cols-2 lg:grid-cols-4">
        {tiles.map(([label, value]) => (
          <div key={label} className="bg-laterite-2 p-6">
            <dt className="text-chuna-dim">{label}</dt>
            <dd className="mt-2 font-display text-4xl tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="panel p-6">
        <h2 className="text-2xl">Active members by plan</h2>
        {stats.activeByPlan.length === 0 ? (
          <p className="mt-4 text-chuna-dim">No active memberships yet. They'll appear here as members join.</p>
        ) : (
          <ul className="mt-6 space-y-4">
            {stats.activeByPlan.map((p) => (
              <li key={p.planName} className="grid grid-cols-[7rem_1fr_3rem] items-center gap-4">
                <span>{p.planName}</span>
                <span className="h-3 overflow-hidden rounded-full bg-laterite">
                  <span className="block h-full rounded-full bg-bhagwa" style={{ width: `${(p.members / max) * 100}%` }} />
                </span>
                <span className="text-right tabular-nums">{p.members}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

/* ---------------- Members ---------------- */
function Members({ onMessage }) {
  const [rows, setRows] = useState(null)
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')

  const load = useCallback((q) => {
    adminApi.members(q).then(setRows).catch((e) => setError(errorMessage(e)))
  }, [])

  useEffect(() => {
    const t = setTimeout(() => load(search), 250)
    return () => clearTimeout(t)
  }, [search, load])

  const remove = async (m) => {
    if (!window.confirm(`Delete ${m.name} and all their memberships? This can't be undone.`)) return
    try {
      await adminApi.deleteMember(m.id)
      load(search)
    } catch (e) {
      setError(errorMessage(e))
    }
  }

  return (
    <div className="space-y-6">
      <label className="block max-w-sm">
        <span className="label">Search by name or email</span>
        <input className="field" type="search" value={search} onChange={(e) => setSearch(e.target.value)} />
      </label>
      <ErrorNote>{error}</ErrorNote>
      {!rows ? (
        <p className="text-chuna-dim">Loading…</p>
      ) : rows.length === 0 ? (
        <p className="text-chuna-dim">{search ? 'No members match that search.' : 'No members have registered yet.'}</p>
      ) : (
        <div className="panel overflow-x-auto">
          <table className="w-full min-w-[760px] text-left">
            <thead className="text-sm text-chuna-dim">
              <tr className="border-b border-chuna/10">
                <th className="p-4 font-medium">Member</th>
                <th className="p-4 font-medium">Age</th>
                <th className="p-4 font-medium">Joined</th>
                <th className="p-4 font-medium">Membership</th>
                <th className="p-4 font-medium">Valid until</th>
                <th className="p-4"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((m) => (
                <tr key={m.id} className="border-b border-chuna/5 last:border-0">
                  <td className="p-4">
                    {m.name}
                    <span className="block text-sm text-chuna-dim">{m.email}</span>
                  </td>
                  <td className="p-4 tabular-nums">{m.age}</td>
                  <td className="p-4">{formatDate(m.joinedAt)}</td>
                  <td className="p-4">
                    <Status value={m.membershipStatus} />
                    {m.planName && <span className="ml-2 text-chuna-dim">{m.planName}</span>}
                  </td>
                  <td className="p-4">{m.validUntil ? formatDate(m.validUntil) : '—'}</td>
                  <td className="space-x-4 whitespace-nowrap p-4 text-right">
                    <button type="button" className="text-sm text-haldi hover:underline" onClick={() => onMessage(m)}>
                      Message
                    </button>
                    <button type="button" className="text-sm text-bhagwa hover:underline" onClick={() => remove(m)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

/* ---------------- Memberships ---------------- */
function Memberships() {
  const [rows, setRows] = useState(null)
  const [error, setError] = useState('')
  const load = () => adminApi.subscriptions().then(setRows).catch((e) => setError(errorMessage(e)))
  useEffect(() => {
    load()
  }, [])

  const cancel = async (s) => {
    if (!window.confirm(`Cancel ${s.memberName}'s ${s.planName} membership?`)) return
    try {
      await adminApi.cancelSubscription(s.subscriptionId)
      load()
    } catch (e) {
      setError(errorMessage(e))
    }
  }

  return (
    <div className="space-y-6">
      <ErrorNote>{error}</ErrorNote>
      {!rows ? (
        <p className="text-chuna-dim">Loading…</p>
      ) : rows.length === 0 ? (
        <p className="text-chuna-dim">No memberships have been bought yet.</p>
      ) : (
        <div className="panel overflow-x-auto">
          <table className="w-full min-w-[860px] text-left">
            <thead className="text-sm text-chuna-dim">
              <tr className="border-b border-chuna/10">
                <th className="p-4 font-medium">Member code</th>
                <th className="p-4 font-medium">Member</th>
                <th className="p-4 font-medium">Plan</th>
                <th className="p-4 font-medium">Dates</th>
                <th className="p-4 font-medium">Paid</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((s) => (
                <tr key={s.subscriptionId} className="border-b border-chuna/5 last:border-0">
                  <td className="p-4 tracking-wider tabular-nums">{s.memberCode}</td>
                  <td className="p-4">{s.memberName}</td>
                  <td className="p-4">{s.planName}</td>
                  <td className="p-4 text-sm">{formatDate(s.startDate)} to {formatDate(s.endDate)}</td>
                  <td className="p-4 tabular-nums">
                    {formatRupees(s.amountPaid)}
                    <span className="block text-xs text-chuna-dim">{s.paymentRef}</span>
                  </td>
                  <td className="p-4"><Status value={s.status} /></td>
                  <td className="p-4 text-right">
                    {s.status === 'ACTIVE' && (
                      <button type="button" className="text-sm text-bhagwa hover:underline" onClick={() => cancel(s)}>
                        Cancel
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

/* ---------------- Plans ---------------- */
function PlanEditor({ plan, onSaved }) {
  const [form, setForm] = useState({ ...plan, features: plan.features.join('\n') })
  const [state, setState] = useState({ busy: false, message: '', error: '' })
  const set = (key, cast = (v) => v) => (e) =>
    setForm((f) => ({ ...f, [key]: e.target.type === 'checkbox' ? e.target.checked : cast(e.target.value) }))

  const save = async (e) => {
    e.preventDefault()
    setState({ busy: true, message: '', error: '' })
    try {
      const body = { ...form, features: form.features.split('\n').map((s) => s.trim()).filter(Boolean) }
      const saved = await adminApi.updatePlan(plan.id, body)
      onSaved(saved)
      setState({ busy: false, message: 'Plan saved.', error: '' })
    } catch (err) {
      setState({ busy: false, message: '', error: errorMessage(err) })
    }
  }

  return (
    <form onSubmit={save} className="panel space-y-4 p-6">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-2xl">{plan.name}</h2>
        <span className="text-sm text-chuna-dim">{plan.code}</span>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label><span className="label">Name</span><input className="field" value={form.name} onChange={set('name')} required /></label>
        <label><span className="label">Marathi name</span><input className="field" lang="mr" value={form.marathiName ?? ''} onChange={set('marathiName')} /></label>
        <label><span className="label">Price (₹)</span><input className="field" type="number" min="0" value={form.price} onChange={set('price', Number)} required /></label>
        <label><span className="label">Length (months)</span><input className="field" type="number" min="1" max="36" value={form.durationMonths} onChange={set('durationMonths', Number)} required /></label>
      </div>
      <label className="block"><span className="label">Tagline</span><input className="field" value={form.tagline ?? ''} onChange={set('tagline')} /></label>
      <label className="block">
        <span className="label">Features, one per line</span>
        <textarea className="field min-h-32" value={form.features} onChange={set('features')} />
      </label>
      <div className="flex flex-wrap gap-6">
        <label className="flex items-center gap-2"><input type="checkbox" className="h-4 w-4 accent-bhagwa" checked={form.active} onChange={set('active')} /> Shown on the site</label>
        <label className="flex items-center gap-2"><input type="checkbox" className="h-4 w-4 accent-bhagwa" checked={form.highlighted} onChange={set('highlighted')} /> Highlighted in saffron</label>
      </div>
      <div className="flex items-center gap-4">
        <button type="submit" className="btn-primary" disabled={state.busy}>{state.busy ? 'Saving…' : 'Save plan'}</button>
        {state.message && <p role="status" className="text-haldi">{state.message}</p>}
        {state.error && <p role="alert" className="text-bhagwa">{state.error}</p>}
      </div>
    </form>
  )
}

function Plans() {
  const [plans, setPlans] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => {
    adminApi.plans().then(setPlans).catch((e) => setError(errorMessage(e)))
  }, [])
  if (error) return <ErrorNote>{error}</ErrorNote>
  if (!plans) return <p className="text-chuna-dim">Loading…</p>
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {plans.map((p) => (
        <PlanEditor key={p.id} plan={p} onSaved={(saved) => setPlans((all) => all.map((x) => (x.id === saved.id ? saved : x)))} />
      ))}
    </div>
  )
}

/* ---------------- Shell ---------------- */
export default function AdminDashboard() {
  const { admin, adminLogout } = useAuth()
  const navigate = useNavigate()
  const [tab, setTab] = useState(TABS[0])
  const chat = useAdminChat(tab === 'Chat')

  const messageMember = (m) => {
    chat.select({ ...m, memberId: m.id })
    setTab('Chat')
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-chuna/10 bg-laterite-2/70">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4 md:px-8">
          <Link to="/" className="flex items-center gap-3">
            <FlagMark className="h-9 w-8" />
            <span className="font-display text-lg">Admin panel</span>
          </Link>
          <div className="flex items-center gap-5 text-chuna-dim">
            <span className="hidden sm:inline">{admin?.email}</span>
            <button
              type="button"
              className="hover:text-haldi"
              onClick={() => {
                adminLogout()
                navigate('/admin/login')
              }}
            >
              Log out
            </button>
          </div>
        </div>
        <nav className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-5 md:px-8" aria-label="Admin sections">
          {TABS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              aria-current={tab === t ? 'page' : undefined}
              className={`border-b-2 px-4 py-3 transition-colors ${tab === t ? 'border-bhagwa text-chuna' : 'border-transparent text-chuna-dim hover:text-chuna'}`}
            >
              {t}
              {t === 'Chat' && chat.unread > 0 && (
                <span className="ml-2 inline-grid h-5 min-w-5 place-items-center rounded-full bg-bhagwa px-1.5 text-xs font-semibold text-laterite">
                  {chat.unread}<span className="sr-only"> unread</span>
                </span>
              )}
            </button>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-7xl px-5 py-10 md:px-8">
        <h1 className="mb-8 text-4xl">{tab}</h1>
        {tab === 'Overview' && <Overview />}
        {tab === 'Members' && <Members onMessage={messageMember} />}
        {tab === 'Memberships' && <Memberships />}
        {tab === 'Plans' && <Plans />}
        {tab === 'Chat' && <AdminChat chat={chat} />}
      </main>
    </div>
  )
}
