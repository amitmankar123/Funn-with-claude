import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import AuthShell from '../components/AuthShell'
import Field from '../components/Field'
import { useAuth } from '../context/AuthContext'
import { errorMessage } from '../api/client'

/** Used for both member and staff login; `admin` switches the endpoint and wording. */
export default function Login({ admin = false }) {
  const auth = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setMessage('')
    try {
      await (admin ? auth.adminLogin(form) : auth.login(form))
      navigate(location.state?.from ?? (admin ? '/admin' : '/dashboard'), { replace: true })
    } catch (err) {
      setMessage(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell
      title={admin ? 'Staff login' : 'Welcome back'}
      subtitle={admin ? 'For gym staff managing members and plans.' : 'Log in to see your membership and I-card.'}
      aside={
        admin
          ? { mr: 'गडाचा दरवाजा', en: 'The fort gate. Only the keepers of the gym pass through here.' }
          : { mr: 'पुन्हा स्वागत', en: 'Good to see you again. The bar is loaded and waiting.' }
      }
    >
      <form onSubmit={submit} className="space-y-5">
        <Field label="Email" type="email" autoComplete="email" value={form.email} onChange={set('email')} required />
        <Field label="Password" type="password" autoComplete="current-password" value={form.password} onChange={set('password')} required />
        {message && <p role="alert" className="text-bhagwa">{message}</p>}
        <button type="submit" className="btn-primary w-full text-lg" disabled={busy}>
          {busy ? 'Logging in…' : 'Log in'}
        </button>
        {!admin && (
          <p className="text-center text-chuna-dim">
            New here? <Link to="/register" className="text-haldi underline-offset-4 hover:underline">Create an account</Link>
          </p>
        )}
      </form>
    </AuthShell>
  )
}
