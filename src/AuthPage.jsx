import { useState } from 'react'
import { api } from './api.js'
import { useAuth } from './AuthContext.jsx'
import { toast } from './Modal.jsx'
import SimplePage, { LoginFirst } from './SimplePage.jsx'

export default function AuthPage({ signup, done }) {
  const { enter } = useAuth()
  const [err, setErr] = useState(''), [busy, setBusy] = useState(false)
  const submit = async e => {
    e.preventDefault()
    const body = Object.fromEntries(new FormData(e.target))
    if (signup && body.password !== body.confirm) return setErr('The two passwords do not match.')
    setBusy(true); setErr('')
    try {
      done(await enter(signup ? 'signup' : 'login', body))
    } catch (x) { setErr(x.message); setBusy(false) }
  }
  return <SimplePage title={signup ? 'Create your account' : 'Welcome back'} onSubmit={submit}>
    {signup && <label className="form-label">Your name<input className="form-control" name="name" autoComplete="name" required /></label>}
    <label className="form-label">Email<input className="form-control" name="email" type="email" autoComplete="email" required /></label>
    <label className="form-label">Password{signup && ' (8 or more characters)'}<input className="form-control" name="password" type="password" autoComplete={signup ? 'new-password' : 'current-password'} minLength={signup ? 8 : 6} required /></label>
    {signup && <label className="form-label">Password again<input className="form-control" name="confirm" type="password" autoComplete="new-password" minLength="8" required /></label>}
    <p role="alert" className="text-danger">{err}</p>
    <button className="btn btn-primary" disabled={busy}>{signup ? 'Sign up' : 'Log in'}</button>
    <a href={signup ? '#login' : '#signup'}>{signup ? 'I already have an account' : 'Create an account'}</a>
  </SimplePage>
}

export function ConfirmEmail() {
  const { user, setUser } = useAuth()
  const [msg, setMsg] = useState('')
  if (!user) return <LoginFirst title="Log in to confirm your email" />
  if (!user.needsCode) return <SimplePage title="You’re all set"><p>{user.email}</p><a className="btn btn-primary" href="#menu">See the menu</a></SimplePage>
  const submit = e => {
    e.preventDefault()
    api('confirm-email', { code: new FormData(e.target).get('code') }).then(u => { setUser(u); toast('Email confirmed.') }).catch(x => setMsg(x.message))
  }
  return <SimplePage title="Check your email" onSubmit={submit}><p>We sent a 6-digit code to {user.email}.</p>
    <label className="form-label">Code<input className="form-control" name="code" inputMode="numeric" autoComplete="one-time-code" maxLength="6" required /></label>
    <p role="alert" className="text-danger">{msg}</p><button className="btn btn-primary">Confirm email</button>
    <button className="btn btn-outline-dark btn-sm" type="button" onClick={() => api('resend-code', {}).then(() => setMsg('New code sent.')).catch(x => setMsg(x.message))}>Send a new code</button>
  </SimplePage>
}
