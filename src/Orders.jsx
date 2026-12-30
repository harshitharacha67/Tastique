import { useEffect, useState } from 'react'
import { api } from './api.jsx'

const when = d => new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
// UPI money counts as received once staff confirm the order
const payment = o => ({ cod: 'Cash on delivery', upi: o.stage > 0 ? 'Paid by UPI' : 'UPI payment being checked', online: 'Paid online' })[o.method]

export function receipt(o) {
  const text = ['Tastique receipt ' + o.id, when(o.date), o.contact?.name, o.contact?.phone, o.address, '', ...o.lines.map(l => `${l.qty} x ${l.name}  Rs ${l.qty * l.price}`), '', `Subtotal ${o.sub}`, `Discount ${o.discount}`, `Tax ${o.tax}`, `Delivery ${o.delivery}`, `Total Rs ${o.total}`, payment(o)].filter(x => x !== undefined).join('\n')
  const link = document.createElement('a'); link.href = URL.createObjectURL(new Blob([text])); link.download = o.id + '.txt'; link.click()
}

const Login = () => <div className="auth"><h2>Log in to see your orders</h2><a className="btn" href="#login">Log in</a></div>

// Loads the orders, and checks again every 15 seconds so tracking stays current
function useOrders(user) {
  const [orders, setOrders] = useState(null), [err, setErr] = useState('')
  useEffect(() => {
    if (!user) return
    const get = () => api('orders').then(x => { setOrders(x); setErr('') }).catch(x => setErr(x.message))
    get(); const timer = setInterval(get, 15000)
    return () => clearInterval(timer)
  }, [user?.email])
  return [orders, err]
}

export function MyOrders({ user, config }) {
  const [orders, err] = useOrders(user)
  if (!user) return <Login />
  return <section className="page"><h2>My orders</h2><p role="alert">{err}</p>
    {orders?.length === 0 && <p>No orders yet. <a className="link" href="#menu">See the menu</a></p>}
    <div className="orders">{orders?.map(o => <article key={o.id}>
      <header><h3>{config.stages[o.stage || 0]}</h3><b>₹{o.total}</b></header>
      <p>{o.lines.map(l => `${l.qty} × ${l.name}`).join(', ')}</p>
      <small>{o.id} · {when(o.date)} · {payment(o)}</small>
      <div className="chips"><a className="btn" href={'#track/' + o.id}>Track order</a><button onClick={() => receipt(o)}>Receipt</button></div>
    </article>)}</div></section>
}

export function Track({ user, id, config }) {
  const [orders, err] = useOrders(user)
  if (!user) return <Login />
  const o = orders?.find(x => x.id === id), stage = o?.stage || 0
  return <section className="page track-page"><h2>Track your order</h2>
    <form className="chips" onSubmit={e => { e.preventDefault(); location.hash = 'track/' + new FormData(e.target).get('id').trim().toUpperCase() }}>
      <input name="id" key={id} defaultValue={id} aria-label="Order ID" placeholder="Order ID, like TQ123" required /><button className="btn">Track</button></form>
    <p role="alert">{err || (id && orders && !o && 'We could not find that order on your account. Check the ID under My orders.')}</p>
    {o && <><ol className="steps">{config.stages.map((name, i) => <li key={name} className={i <= stage ? 'on' : ''} aria-current={i === stage ? 'step' : undefined}><b>{name}</b>{i <= stage && o.times?.[i] && <small>{when(o.times[i])}</small>}</li>)}</ol>
      <p>{o.lines.map(l => `${l.qty} × ${l.name}`).join(', ')}</p><p>₹{o.total}. {payment(o)}.</p><p>Delivering to {o.address}</p></>}
    <a className="link" href="#orders">All my orders</a></section>
}

// For restaurant staff. Open it at /#staff
export function Staff({ config }) {
  const [key, setKey] = useState(() => sessionStorage.getItem('staff') || ''), [data, setData] = useState(null), [msg, setMsg] = useState('')
  const get = k => api('staff', null, { 'x-staff-key': encodeURIComponent(k) }).then(d => { setData(d); setMsg(''); setKey(k); sessionStorage.setItem('staff', k) }).catch(x => setMsg(x.message))
  useEffect(() => { if (key) get(key) }, [])
  const move = (id, stage) => api('staff/stage', { id, stage }, { 'x-staff-key': encodeURIComponent(key) }).then(o => setData(d => ({ ...d, orders: d.orders.map(x => x.id === o.id ? o : x) }))).catch(x => setMsg(x.message))
  if (!data) return <form className="auth" onSubmit={e => { e.preventDefault(); get(new FormData(e.target).get('key')) }}><h2>Staff</h2><label>Staff password<input name="key" type="password" required /></label><p role="alert">{msg}</p><button className="btn">Open orders</button></form>
  return <section className="page"><h2>Staff</h2><div className="chips"><button onClick={() => get(key)}>Refresh</button><button onClick={() => { sessionStorage.removeItem('staff'); setKey(''); setData(null) }}>Lock</button></div><p role="alert">{msg}</p>
    <div className="orders">{data.orders.map(o => <article key={o.id}>
      <header><h3>{o.contact?.name || o.email}</h3><b>₹{o.total}</b></header>
      <p>{o.lines.map(l => `${l.qty} × ${l.name}`).join(', ')}</p>
      <p>{o.address}{o.location && <> · <a className="link" target="_blank" rel="noreferrer" href={`https://www.google.com/maps?q=${o.location.lat},${o.location.lon}`}>Map</a></>}<br />{o.note}{o.contact && <> · <a className="link" href={'tel:' + o.contact.phone}>{o.contact.phone}</a></>}</p>
      {o.method === 'upi' && !o.stage && <p><b>Check the UPI payment before confirming. Reference {o.upiRef}</b></p>}
      <small>{o.id} · {when(o.date)} · {payment(o)}</small>
      <label>Status<select value={o.stage || 0} onChange={e => move(o.id, +e.target.value)}>{config.stages.map((s, i) => <option key={s} value={i}>{s}</option>)}</select></label>
    </article>)}</div>{!data.orders.length && <p>No orders yet.</p>}
    <h3>Messages</h3><div className="orders">{data.contacts.map(c => <article key={c.id}><b>{c.name}</b><p>{c.message}</p><small><a className="link" href={'mailto:' + c.email}>{c.email}</a> · {when(c.date)}</small></article>)}</div>{!data.contacts.length && <p>No messages yet.</p>}</section>
}
