import { useEffect, useState } from 'react'
import celebrate from './celebrate.js'
import Modal from './Modal.jsx'
import { receipt } from './orders.js'
import SimplePage from './SimplePage.jsx'
import { rupees } from './menu.js'

export default function OrderPlaced({ order: o, sent }) {
  const [popup, setPopup] = useState(true)
  useEffect(() => { scrollTo(0, 0); celebrate() }, [])
  return <SimplePage title="Order placed"><p>Thank you, {o.contact.name}. Your order is <b>{o.id}</b>, total {rupees(o.total)}.</p>
    {o.method === 'upi' && <p>We’ll check your UPI payment and then confirm the order.</p>}
    {sent.email === 'sent' && <p>We emailed the details to {o.contact.email}.</p>}
    {sent.sms === 'sent' && <p>We texted {o.contact.phone}.</p>}
    {(sent.email === 'failed' || sent.sms === 'failed') && <p>Some of your confirmation messages could not be sent, but your order is safe under My orders.</p>}
    <a className="btn btn-primary" href={'#track/' + o.id}>Track order</a><button className="btn btn-outline-dark" onClick={() => receipt(o)}>Download receipt</button>
    {popup && <Modal title="Your order is placed!" close={() => setPopup(false)}><p>Thank you, {o.contact.name}. Your order is <b>{o.id}</b>.</p></Modal>}</SimplePage>
}
