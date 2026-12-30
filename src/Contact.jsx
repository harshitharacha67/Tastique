import { useState } from 'react'
import { api } from './api.js'
import { useAuth } from './AuthContext.jsx'
import SimplePage from './SimplePage.jsx'

export default function Contact() {
  const { user } = useAuth()
  const [msg, setMsg] = useState(''), [sent, setSent] = useState(false), [busy, setBusy] = useState(false)
  const submit = async e => {
    e.preventDefault(); setBusy(true); setMsg('')
    try { await api('contact', Object.fromEntries(new FormData(e.target))); setSent(true) } catch (x) { setMsg(x.message) } finally { setBusy(false) }
  }
  if (sent) return <SimplePage title="Message sent"><p>Thank you. We’ll reply by email.</p><button className="btn btn-primary" onClick={() => setSent(false)}>Send another</button></SimplePage>
  return <SimplePage title="Contact us" onSubmit={submit}><p>Ask a question, tell us about an allergy, or let us know how your meal was.</p>
    <label className="form-label">Your name<input className="form-control" name="name" autoComplete="name" defaultValue={user?.name} required /></label>
    <label className="form-label">Email<input className="form-control" name="email" type="email" autoComplete="email" defaultValue={user?.email} required /></label>
    <label className="form-label">Message<textarea className="form-control" name="message" rows="5" minLength="5" maxLength="2000" required /></label>
    <p role="alert" className="text-danger">{msg}</p><button className="btn btn-primary" disabled={busy}>{busy ? 'Sending…' : 'Send message'}</button>
  </SimplePage>
}
