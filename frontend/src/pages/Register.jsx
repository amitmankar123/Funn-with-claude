import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import AuthShell from '../components/AuthShell'
import Field from '../components/Field'
import { useAuth } from '../context/AuthContext'
import { errorMessage, fieldErrors } from '../api/client'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const plan = params.get('plan')
  const [form, setForm] = useState({ name: '', age: '', email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setErrors({})
    setMessage('')
    try {
      await register({ ...form, age: form.age === '' ? null : Number(form.age) })
      navigate(plan ? `/plans?plan=${plan}` : '/plans', { replace: true })
    } catch (err) {
      setErrors(fieldErrors(err))
      setMessage(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell
      title="Join the gym"
      subtitle="Create your account, then pick a membership. It takes a minute."
      aside={{ mr: 'हर हर महादेव', en: 'Every Mavla started with a first climb. Yours starts with this form.' }}
    >
      <form onSubmit={submit} className="space-y-5" noValidate>
        <Field label="Full name" autoComplete="name" value={form.name} onChange={set('name')} error={errors.name} required />
        <Field label="Age" type="number" inputMode="numeric" min="14" max="90" value={form.age} onChange={set('age')} error={errors.age} required />
        <Field label="Email" type="email" autoComplete="email" value={form.email} onChange={set('email')} error={errors.email} required />
        <Field
          label="Password"
          type="password"
          autoComplete="new-password"
          value={form.password}
          onChange={set('password')}
          error={errors.password}
          hint="At least 8 characters."
          required
        />
        {message && !Object.keys(errors).length && <p role="alert" className="text-bhagwa">{message}</p>}
        <button type="submit" className="btn-primary w-full text-lg" disabled={busy}>
          {busy ? 'Creating your account…' : 'Create account'}
        </button>
        <p className="text-center text-chuna-dim">
          Already a member? <Link to="/login" className="text-haldi underline-offset-4 hover:underline">Log in</Link>
        </p>
      </form>
    </AuthShell>
  )
}
