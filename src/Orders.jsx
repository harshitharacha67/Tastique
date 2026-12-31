import { useEffect, useState } from 'react'
import { useAuth } from './AuthContext.jsx'
import { dishes, getOrders, receipt, STAGES, when } from './orders.js'
import { paymentLabel } from './payment.js'
import { LoginFirst } from './SimplePage.jsx'
import { rupees } from './menu.js'

// Loads the orders, and checks again every 15 seconds so tracking stays current
export function useOrders() {
  const { user } = useAuth()
  const [orders, setOrders] = useState(null), [err, setErr] = useState('')
  useEffect(() => {
    if (!user) return
    const get = () => getOrders().then(x => { setOrders(x); setErr('') }).catch(x => setErr(x.message))
    get(); const timer = setInterval(get, 15000)
    return () => clearInterval(timer)
  }, [user?.email])
  return [user, orders, err]
}

export default function Orders() {
  const [user, orders, err] = useOrders()
  if (!user) return <LoginFirst title="Log in to see your orders" />
  return <section className="page"><h2>My orders</h2><p role="alert" className="text-danger">{err}</p>
    {orders?.length === 0 && <p>No orders yet. <a className="link" href="#menu">See the menu</a></p>}
    <div className="row g-4 my-2">{orders?.map(o => <div className="col-md-6 col-xl-4" key={o.id}><article className="card card-body h-100 gap-2">
      <header className="d-flex justify-content-between gap-3"><h3>{STAGES[o.stage || 0]}</h3><b>{rupees(o.total)}</b></header>
      <p>{dishes(o)}</p>
      <small>{o.id} · {when(o.date)} · {paymentLabel(o)}</small>
      <div className="chips"><a className="btn btn-primary" href={'#track/' + o.id}>Track order</a><button className="btn btn-outline-dark btn-sm" onClick={() => receipt(o)}>Receipt</button></div>
    </article></div>)}</div></section>
}
