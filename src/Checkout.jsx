import { useEffect, useRef, useState } from 'react'
import confetti from 'canvas-confetti'
import { QRCodeSVG } from 'qrcode.react'
import { api, toast } from './api.jsx'
import { receipt } from './Orders.jsx'

const celebrate = () => {
  const go = o => confetti({ colors: ['#a24c2e', '#e0a085', '#f2eee3', '#2f7d32'], zIndex: 20, disableForReducedMotion: true, ...o })
  go({ particleCount: 180, spread: 110, startVelocity: 45, origin: { y: 0.65 } })
  setTimeout(() => go({ particleCount: 100, spread: 140, startVelocity: 35, origin: { y: 0.55 } }), 350)
}

// Phone GPS to a street address, looked up on OpenStreetMap
async function findAddress() {
  if (!navigator.geolocation) throw Error('This browser cannot share your location. Type your address instead.')
  const { coords } = await new Promise((ok, no) => navigator.geolocation.getCurrentPosition(ok, e => no(Error(e.code === 1 ? 'Location is blocked. Allow it in your browser, or type your address.' : 'We could not find your location. Type your address instead.')), { enableHighAccuracy: true, timeout: 15000 }))
  const pin = { lat: +coords.latitude.toFixed(6), lon: +coords.longitude.toFixed(6) }
  const data = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${pin.lat}&lon=${pin.lon}`).then(r => r.json()).catch(() => ({}))
  return { pin, address: data.display_name?.slice(0, 300) }
}

export default function Checkout({ cart, setCart, clearCart, user, setUser, config }) {
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '', email: user?.email || '', address: user?.addresses.at(-1) || '', location: null, note: 'Leave at the door', method: 'cod', upiRef: '' })
  const [coupon, setCoupon] = useState(''), [applied, setApplied] = useState('')
  const [q, setQ] = useState(null), [msg, setMsg] = useState(''), [offer, setOffer] = useState(''), [done, setDone] = useState(null), [busy, setBusy] = useState(false), [finding, setFinding] = useState(false)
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
    if (await price(code)) { setApplied(code); toast(code + ' applied.') }
  }
  const drop = () => { setApplied(''); setCoupon(''); setOffer(''); price('') }

  const locate = async () => {
    setFinding(true); setMsg('')
    try {
      const { pin, address } = await findAddress()
      setForm(f => ({ ...f, location: pin, address: address || f.address }))
      toast(address ? 'Address found. Add your flat or house number.' : 'Location pinned. Now type your address.')
    } catch (x) { setMsg(x.message) } finally { setFinding(false) }
  }
  const finish = r => { setDone(r); setCart([]); scrollTo(0, 0); celebrate(); api('me').then(setUser).catch(() => {}) }
  const place = async e => {
    e.preventDefault(); setBusy(true); setMsg('')
    try {
      const r = await api('order', { items: cart, coupon: applied, ...form })
      if (!r.key) return finish(r)
      if (!window.Razorpay) await new Promise((ok, no) => { const t = document.createElement('script'); t.src = 'https://checkout.razorpay.com/v1/checkout.js'; t.onload = ok; t.onerror = no; document.body.append(t) })
      new window.Razorpay({ key: r.key, order_id: r.order.rzp, name: 'Tastique', prefill: { name: form.name, email: form.email, contact: form.phone }, handler: p => api('verify', p).then(finish).catch(x => setMsg(x.message)) }).open()
    } catch (x) { setMsg(x.message || 'Payment could not start.') } finally { setBusy(false) }
  }

  if (done) {
    const { order: o, sent } = done
    return <div className="auth"><h2>Order placed</h2><p>Thank you, {o.contact.name}. Your order is <b>{o.id}</b>, total ₹{o.total}.</p>
      {o.method === 'upi' && <p>We’ll check your UPI payment and then confirm the order.</p>}
      {sent.email === 'sent' && <p>We emailed the details to {o.contact.email}.</p>}
      {sent.sms === 'sent' && <p>We texted {o.contact.phone}.</p>}
      {(sent.email === 'failed' || sent.sms === 'failed') && <p>Some of your confirmation messages could not be sent, but your order is safe under My orders.</p>}
      <a className="btn" href={'#track/' + o.id}>Track order</a><button onClick={() => receipt(o)}>Download receipt</button></div>
  }
  if (!user) return <div className="auth"><h2>Log in to check out</h2><a className="btn" href="#login">Log in</a><a href="#signup">Create an account</a></div>
  if (!cart.length) return <div className="auth"><h2>Your cart is empty</h2><a className="btn" href="#menu">See the menu</a></div>

  const upiLink = q && `upi://pay?pa=${encodeURIComponent(config.upi)}&pn=Tastique&am=${q.total}&cu=INR&tn=Tastique%20order`
  return <section className="page"><h2>Checkout</h2><form className="checkout" onSubmit={place}>
    <div className="fields">
      <h3>Delivery details</h3>
      <label>Full name<input value={form.name} onChange={set('name')} autoComplete="name" required /></label>
      <label>Mobile number<input value={form.phone} onChange={set('phone')} type="tel" autoComplete="tel" required /></label>
      <label>Email for the confirmation<input value={form.email} onChange={set('email')} type="email" autoComplete="email" required /></label>
      <label>Delivery address<textarea value={form.address} onChange={set('address')} rows="3" minLength="8" maxLength="300" autoComplete="street-address" required /></label>
      <div className="chips"><button type="button" onClick={locate} disabled={finding}>{finding ? 'Finding you…' : 'Use my location'}</button>
        {form.location && <button type="button" onClick={() => setForm({ ...form, location: null })}>Location pin added. Remove</button>}</div>
      {user.addresses.length > 0 && <label>Saved addresses<select value={user.addresses.includes(form.address) ? form.address : ''} onChange={e => e.target.value && setForm({ ...form, address: e.target.value, location: null })}><option value="">Choose one</option>{user.addresses.map(x => <option key={x}>{x}</option>)}</select></label>}
      <label>Delivery instructions<select value={form.note} onChange={set('note')}>{['Leave at the door', 'Ring the bell', 'Call on arrival'].map(x => <option key={x}>{x}</option>)}</select></label>

      <h3>Payment</h3>
      {[['cod', 'Cash on delivery', true], ['upi', config.upi ? 'UPI: Google Pay, PhonePe, Paytm' : 'UPI (not available yet)', !!config.upi], ...(config.online ? [['online', 'Card or online payment (Razorpay)', true]] : [])].map(([v, label, on]) =>
        <label className="pick" key={v}><input type="radio" name="method" value={v} checked={form.method === v} disabled={!on} onChange={set('method')} />{label}</label>)}
      {form.method === 'upi' && q && <div className="upi">
        <p>Pay <b>₹{q.total}</b> to <b>{config.upi}</b> <button type="button" onClick={() => navigator.clipboard.writeText(config.upi).then(() => toast('UPI ID copied.')).catch(() => toast('Copying is blocked. Select the UPI ID instead.'))}>Copy</button></p>
        <QRCodeSVG value={upiLink} size={210} marginSize={3} title="UPI payment QR code" />
        <a href={upiLink}>On your phone? Open a UPI app</a>
        <label>UPI reference number (12 digits)<input value={form.upiRef} onChange={set('upiRef')} inputMode="numeric" pattern="\d{12}" title="The 12-digit number shown in your payment app" required /></label>
        <small>Pay first, then enter the number from your payment app. We check every payment by hand.</small></div>}
    </div>
    <div className="fields summary">
      <h3>Your order</h3>
      {cart.map(x => <p key={x.name}><span>{x.qty} × {x.name}</span><span>₹{x.price * x.qty}</span></p>)}
      <label>Coupon<input value={coupon} disabled={!!applied} onChange={e => setCoupon(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); apply(coupon) } }} /></label>
      {applied ? <button type="button" onClick={drop}>Remove {applied}</button> : <>
        <button type="button" onClick={() => apply(coupon)}>Apply coupon</button>
        <div className="offers">{Object.entries(config.coupons).map(([c, about]) => <button type="button" key={c} onClick={() => apply(c)}><b>{c}</b> {about}</button>)}</div></>}
      <p role="status">{offer}</p>
      {q && <><p><span>Subtotal</span><span>₹{q.sub}</span></p>{q.discount > 0 && <p><span>Discount</span><span>−₹{q.discount}</span></p>}<p><span>Tax</span><span>₹{q.tax}</span></p><p><span>Delivery</span><span>{q.delivery ? '₹' + q.delivery : 'Free'}</span></p><p><b>Total</b><b>₹{q.total}</b></p></>}
      <p role="alert">{msg}</p>
      <button className="btn" disabled={busy || !q}>{busy ? 'Placing order…' : 'Place order'}</button>
      <button type="button" disabled={busy} onClick={clearCart}>Clear cart</button>
    </div>
  </form></section>
}
