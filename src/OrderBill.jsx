import { rupees } from './menu.js'
export default function OrderBill({ q }) {
  const row = (name, value) => <p><span>{name}</span><span>{value}</span></p>
  return <div className="bill">{row('Subtotal', rupees(q.sub))}{q.discount > 0 && row('Discount', '−' + rupees(q.discount))}{row('Tax', rupees(q.tax))}{row('Delivery', q.delivery ? rupees(q.delivery) : 'Free')}<p><b>Total</b><b>{rupees(q.total)}</b></p></div>
}
