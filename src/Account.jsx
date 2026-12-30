import { useState } from 'react'
import { api, toast } from './api.jsx'

export function Auth({ signup, done }) {
  const [err, setErr] = useState(''), [busy, setBusy] = useState(false)
  const submit = async e => {
    e.preventDefault()
    const body = Object.fromEntries(new FormData(e.target))
    if (signup && body.password !== body.confirm) return setErr('The two passwords do not match.')
    setBusy(true); setErr('')
    try {
      const r = await api(signup ? 'signup' : 'login', body)
      localStorage.setItem('token', JSON.stringify(r.token)); done(r.user)
    } catch (x) { setErr(x.message); setBusy(false) }
  }
  return <form className="auth" onSubmit={submit}>
    <h2>{signup ? 'Create your account' : 'Welcome back'}</h2>
    {signup && <label>Your name<input name="name" autoComplete="name" required /></label>}
    <label>Email<input name="email" type="email" autoComplete="email" required /></label>
    <label>Password{signup && ' (8 or more characters)'}<input name="password" type="password" autoComplete={signup ? 'new-password' : 'current-password'} minLength={signup ? 8 : 6} required /></label>
    {signup && <label>Password again<input name="confirm" type="password" autoComplete="new-password" minLength="8" required /></label>}
    <p role="alert">{err}</p>
    <button className="btn" disabled={busy}>{signup ? 'Sign up' : 'Log in'}</button>
    <a href={signup ? '#login' : '#signup'}>{signup ? 'I already have an account' : 'Create an account'}</a>
  </form>
}

export function ConfirmEmail({ user, setUser }) {
  const [msg, setMsg] = useState('')
  if (!user) return <div className="auth"><h2>Log in to confirm your email</h2><a className="btn" href="#login">Log in</a></div>
  if (!user.needsCode) return <div className="auth"><h2>You’re all set</h2><p>{user.email}</p><a className="btn" href="#menu">See the menu</a></div>
  const submit = e => {
    e.preventDefault()
    api('confirm-email', { code: new FormData(e.target).get('code') }).then(u => { setUser(u); toast('Email confirmed.') }).catch(x => setMsg(x.message))
  }
  return <form className="auth" onSubmit={submit}>
    <h2>Check your email</h2><p>We sent a 6-digit code to {user.email}.</p>
    <label>Code<input name="code" inputMode="numeric" autoComplete="one-time-code" maxLength="6" required /></label>
    <p role="alert">{msg}</p><button className="btn">Confirm email</button>
    <button type="button" onClick={() => api('resend-code', {}).then(() => setMsg('New code sent.')).catch(x => setMsg(x.message))}>Send a new code</button>
  </form>
}

export function Contact({ user }) {
  const [msg, setMsg] = useState(''), [sent, setSent] = useState(false), [busy, setBusy] = useState(false)
  const submit = async e => {
    e.preventDefault(); setBusy(true); setMsg('')
    try { await api('contact', Object.fromEntries(new FormData(e.target))); setSent(true) } catch (x) { setMsg(x.message) } finally { setBusy(false) }
  }
  if (sent) return <div className="auth"><h2>Message sent</h2><p>Thank you. We’ll reply by email.</p><button className="btn" onClick={() => setSent(false)}>Send another</button></div>
  return <form className="auth" onSubmit={submit}>
    <h2>Contact us</h2><p>Ask a question, tell us about an allergy, or let us know how your meal was.</p>
    <label>Your name<input name="name" autoComplete="name" defaultValue={user?.name} required /></label>
    <label>Email<input name="email" type="email" autoComplete="email" defaultValue={user?.email} required /></label>
    <label>Message<textarea name="message" rows="5" minLength="5" maxLength="2000" required /></label>
    <p role="alert">{msg}</p><button className="btn" disabled={busy}>{busy ? 'Sending…' : 'Send message'}</button>
  </form>
}
