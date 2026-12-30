export default function OrderBill({ q }) {
  const row = (name, value) => <p><span>{name}</span><span>{value}</span></p>
  return <div className="bill">{row('Subtotal', '₹' + q.sub)}{q.discount > 0 && row('Discount', '−₹' + q.discount)}{row('Tax', '₹' + q.tax)}{row('Delivery', q.delivery ? '₹' + q.delivery : 'Free')}<p><b>Total</b><b>₹{q.total}</b></p></div>
}
