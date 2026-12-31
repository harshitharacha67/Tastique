import { dishes, STAGES, when } from './orders.js'
import { useOrders } from './Orders.jsx'
import { paymentLabel } from './payment.js'
import { LoginFirst } from './SimplePage.jsx'
import { rupees } from './menu.js'

export default function Track({ id }) {
  const [user, orders, err] = useOrders()
  if (!user) return <LoginFirst title="Log in to see your orders" />
  const o = orders?.find(x => x.id === id), stage = o?.stage || 0
  return <section className="page track-page"><h2>Track your order</h2>
    <form className="chips" onSubmit={e => { e.preventDefault(); location.hash = 'track/' + new FormData(e.target).get('id').trim().toUpperCase() }}>
      <input className="form-control" name="id" key={id} defaultValue={id} aria-label="Order ID" placeholder="Order ID, like TQ123" required /><button className="btn btn-primary">Track</button></form>
    <p role="alert" className="text-danger">{err || (id && orders && !o && 'We could not find that order on your account. Check the ID under My orders.')}</p>
    {o && <><ol className="steps">{STAGES.map((name, i) => <li key={name} className={i <= stage ? 'on' : ''} aria-current={i === stage ? 'step' : undefined}><b>{name}</b>{i <= stage && o.times?.[i] && <small>{when(o.times[i])}</small>}</li>)}</ol>
      <p>{dishes(o)}</p><p>{rupees(o.total)}. {paymentLabel(o)}.</p><p>Delivering to {o.address}</p></>}
    <a className="link" href="#orders">All my orders</a></section>
}
