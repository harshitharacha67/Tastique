import { useEffect, useState } from 'react'
import { api } from './api.js'
import { dishes, STAGES, when } from './orders.js'
import { paymentLabel } from './payment.js'
import { rupees } from './menu.js'

// For restaurant staff. Open it at /#staff
export default function Staff() {
  const [key, setKey] = useState(() => sessionStorage.getItem('staff') || ''), [data, setData] = useState(null), [msg, setMsg] = useState('')
  const get = k => api('staff', null, { 'x-staff-key': encodeURIComponent(k) }).then(d => { setData(d); setMsg(''); setKey(k); sessionStorage.setItem('staff', k) }).catch(x => setMsg(x.message))
  useEffect(() => { if (key) get(key) }, [])
  const move = (id, stage) => api('staff/stage', { id, stage }, { 'x-staff-key': encodeURIComponent(key) }).then(o => setData(d => ({ ...d, orders: d.orders.map(x => x.id === o.id ? o : x) }))).catch(x => setMsg(x.message))
  if (!data) return <form className="auth" onSubmit={e => { e.preventDefault(); get(new FormData(e.target).get('key')) }}><h2>Staff</h2><label className="form-label">Staff password<input className="form-control" name="key" type="password" required /></label><p role="alert" className="text-danger">{msg}</p><button className="btn btn-primary">Open orders</button></form>
  return <section className="page"><h2>Staff</h2><div className="chips"><button className="btn btn-outline-dark btn-sm" onClick={() => get(key)}>Refresh</button><button className="btn btn-outline-dark btn-sm" onClick={() => { sessionStorage.removeItem('staff'); setKey(''); setData(null) }}>Lock</button></div><p role="alert" className="text-danger">{msg}</p>
    <div className="row g-4 my-2">{data.orders.map(o => <div className="col-md-6 col-xl-4" key={o.id}><article className="card card-body h-100 gap-2">
      <header className="d-flex justify-content-between gap-3"><h3>{o.contact?.name || o.email}</h3><b>{rupees(o.total)}</b></header>
      <p>{dishes(o)}</p>
      <p>{o.address}{o.location && <> · <a className="link" target="_blank" rel="noreferrer" href={`https://www.google.com/maps?q=${o.location.lat},${o.location.lon}`}>Map</a></>}<br />{o.note}{o.contact && <> · <a className="link" href={'tel:' + o.contact.phone}>{o.contact.phone}</a></>}</p>
      {o.method === 'upi' && !o.stage && <p><b>Check the UPI payment before confirming. Reference {o.upiRef}</b></p>}
      <small>{o.id} · {when(o.date)} · {paymentLabel(o)}</small>
      <label className="form-label">Status<select className="form-select" value={o.stage || 0} onChange={e => move(o.id, +e.target.value)}>{STAGES.map((s, i) => <option key={s} value={i}>{s}</option>)}</select></label>
    </article></div>)}</div>{!data.orders.length && <p>No orders yet.</p>}
    <h3>Messages</h3><div className="row g-4 my-2">{data.contacts.map(c => <div className="col-md-6 col-xl-4" key={c.id}><article className="card card-body h-100 gap-2"><b>{c.name}</b><p>{c.message}</p><small><a className="link" href={'mailto:' + c.email}>{c.email}</a> · {when(c.date)}</small></article></div>)}</div>{!data.contacts.length && <p>No messages yet.</p>}</section>
}
