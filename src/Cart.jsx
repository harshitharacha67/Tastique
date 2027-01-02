import { useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { api } from './api.js'
import { useAuth } from './AuthContext.jsx'
import { addToCart, clearCart, decreaseQuantity, removeFromCart } from './CartSlice.js'
import CouponApplied from './CouponApplied.jsx'
import UseLocation from './location.jsx'
import { toast } from './Modal.jsx'
import OfferTimer from './OfferTimer.jsx'
import OrderBill from './OrderBill.jsx'
import OrderPlaced from './OrderPlaced.jsx'
import { placeOrder } from './orders.js'
import { methods, payOnline } from './payment.js'
import { COUPONS } from './pricing.js'
import SimplePage, { LoginFirst } from './SimplePage.jsx'
import UpiPayment from './UpiPayment.jsx'
import { rupees } from './menu.js'

const empty = dispatch => { dispatch(clearCart()); toast('Cart cleared.') }
const more = (dispatch, x) => { if (x.qty >= 20) return toast('20 is the most you can order of one dish.'); dispatch(addToCart(x)); toast(`${x.name}: ${x.qty + 1} in your cart.`) }
const less = (dispatch, x) => { dispatch(decreaseQuantity(x.name)); toast(x.qty > 1 ? `${x.name}: ${x.qty - 1} in your cart.` : `${x.name} removed from your cart.`) }
const remove = (dispatch, x) => { dispatch(removeFromCart(x.name)); toast(`${x.name} removed from your cart.`) }

// The panel that slides in from the right
export function CartPanel({ close }) {
  const cart = useSelector(s => s.cart), dispatch = useDispatch()
  return <aside className="offcanvas offcanvas-end show" data-lenis-prevent aria-label="Cart">
      <div className="offcanvas-header"><h3>Your cart</h3><button className="btn-close" aria-label="Close cart" onClick={() => close()} /></div>
      <div className="offcanvas-body d-flex flex-column gap-3">
        {cart.length > 0 && <ul className="list-group list-group-flush">{cart.map(x => <li className="list-group-item px-0" key={x.name}>
          <div className="d-flex justify-content-between"><b>{x.name}</b><span>{rupees(x.price * x.qty)}</span></div>
          <div className="d-flex align-items-center gap-2 mt-2"><button className="btn btn-outline-dark btn-sm" aria-label={'One less ' + x.name} onClick={() => less(dispatch, x)}>−</button>{x.qty}<button className="btn btn-outline-dark btn-sm" aria-label={'One more ' + x.name} onClick={() => more(dispatch, x)}>+</button><button className="btn btn-link btn-sm ms-auto" onClick={() => remove(dispatch, x)}>Remove</button></div>
        </li>)}</ul>}
        {cart.length ? <><b>Subtotal {rupees(cart.reduce((t, x) => t + x.price * x.qty, 0))}</b><a className="btn btn-primary" href="#checkout" onClick={() => close()}>Check out</a><button className="btn btn-outline-dark" onClick={() => empty(dispatch)}>Clear cart</button></> : <p>Your cart is empty.</p>}
      </div></aside>
}

// The checkout page
export default function Cart({ config }) {
  const cart = useSelector(s => s.cart), dispatch = useDispatch(), { user, refreshUser } = useAuth()
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '', email: user?.email || '', address: user?.addresses.at(-1) || '', location: null, note: 'Leave at the door', method: 'cod', upiRef: '' })
  const [coupon, setCoupon] = useState(''), [applied, setApplied] = useState('')
  const [q, setQ] = useState(null), [msg, setMsg] = useState(''), [offer, setOffer] = useState(''), [done, setDone] = useState(null), [busy, setBusy] = useState(false), [popup, setPopup] = useState(false)
  const latest = useRef(0)
  const set = k => e => setForm({ ...form, [k]: e.target.value })

  const price = async code => {
    const mine = ++latest.current
    try { const x = await api('quote', { items: cart, coupon: code }); if (mine === latest.current) { setQ(x); setMsg('') } return true } catch (x) {
      if (mine !== latest.current) return
      if (code) { setApplied(''); setOffer(x.message); price('') } else { setQ(null); setMsg(x.message) }
    }
  }
  useEffect(() => { if (user && cart.length) price(applied) }, [cart])
  const apply = async code => {
    code = code.trim().toUpperCase()
    if (!code) return setOffer('Enter a coupon code.')
    setCoupon(code); setOffer('')
    if (await price(code)) { setApplied(code); setPopup(true) }
  }
  const drop = () => { toast(`${applied} removed.`); setApplied(''); setCoupon(''); setOffer(''); price('') }

  const finish = r => { setDone(r); dispatch(clearCart()); refreshUser() }
  const place = async e => {
    e.preventDefault(); setBusy(true); setMsg('')
    try {
      const r = await placeOrder({ items: cart, coupon: applied, ...form })
      if (!r.key) return finish(r)
      await payOnline(r, form, finish, setMsg)
    } catch (x) { setMsg(x.message || 'Payment could not start.') } finally { setBusy(false) }
  }

  if (done) return <OrderPlaced {...done} />
  if (!user) return <LoginFirst title="Log in to check out" />
  if (!cart.length) return <SimplePage title="Your cart is empty"><a className="btn btn-primary" href="#menu">See the menu</a></SimplePage>

  return <section className="page"><h2>Checkout</h2><form className="row gy-5 gx-lg-5" onSubmit={place}>
    <div className="col-lg-7"><div className="fields">
      <h3>Delivery details</h3>
      <label className="form-label">Full name<input className="form-control" value={form.name} onChange={set('name')} autoComplete="name" required /></label>
      <label className="form-label">Mobile number<input className="form-control" value={form.phone} onChange={set('phone')} type="tel" autoComplete="tel" required /></label>
      <label className="form-label">Email for the confirmation<input className="form-control" value={form.email} onChange={set('email')} type="email" autoComplete="email" required /></label>
      <label className="form-label">Delivery address<textarea className="form-control" value={form.address} onChange={set('address')} rows="3" minLength="8" maxLength="300" autoComplete="street-address" required /></label>
      <UseLocation pin={form.location} clear={() => setForm({ ...form, location: null })} found={({ pin, address }) => setForm(f => ({ ...f, location: pin, address: address || f.address }))} />
      {user.addresses.length > 0 && <label className="form-label">Saved addresses<select className="form-select" value={user.addresses.includes(form.address) ? form.address : ''} onChange={e => e.target.value && setForm({ ...form, address: e.target.value, location: null })}><option value="">Choose one</option>{user.addresses.map(x => <option key={x}>{x}</option>)}</select></label>}
      <label className="form-label">Delivery instructions<select className="form-select" value={form.note} onChange={set('note')}>{['Leave at the door', 'Ring the bell', 'Call on arrival'].map(x => <option key={x}>{x}</option>)}</select></label>

      <h3>Payment</h3>
      {methods(config).map(([v, label, on]) =>
        <label className="form-check" key={v}><input className="form-check-input" type="radio" name="method" value={v} checked={form.method === v} disabled={!on} onChange={set('method')} />{label}</label>)}
      {form.method === 'upi' && q && <UpiPayment id={config.upi} total={q.total} value={form.upiRef} onChange={set('upiRef')} />}
    </div></div>
    <div className="col-lg-5"><div className="fields summary card card-body">
      <h3>Your order</h3><OfferTimer />
      {cart.map(x => <p key={x.name}><span>{x.qty} × {x.name}</span><span>{rupees(x.price * x.qty)}</span></p>)}
      <label className="form-label">Coupon<input className="form-control" value={coupon} disabled={!!applied} onChange={e => setCoupon(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); apply(coupon) } }} /></label>
      {applied ? <button className="btn btn-outline-dark btn-sm" type="button" onClick={drop}>Remove {applied}</button> : <>
        <button className="btn btn-outline-dark btn-sm" type="button" onClick={() => apply(coupon)}>Apply coupon</button>
        <div className="list-group">{Object.entries(COUPONS).map(([c, about]) => <button className="list-group-item list-group-item-action" type="button" key={c} onClick={() => apply(c)}><b>{c}</b> {about}</button>)}</div></>}
      <p role="status">{offer}</p>
      {q && <OrderBill q={q} />}
      <p role="alert" className="text-danger">{msg}</p>
      <button className="btn btn-primary" disabled={busy || !q}>{busy ? 'Placing order…' : 'Place order'}</button>
      <button className="btn btn-outline-dark btn-sm" type="button" disabled={busy} onClick={() => empty(dispatch)}>Clear cart</button>
    </div></div>
  </form>{popup && q && <CouponApplied code={applied} saved={q.discount} close={() => setPopup(false)} />}</section>
}
