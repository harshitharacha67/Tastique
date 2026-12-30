import { api } from './api.js'

export const methods = config => [
  ['cod', 'Cash on delivery', true],
  ['upi', config.upi ? 'UPI: Google Pay, PhonePe, Paytm' : 'UPI (not available yet)', !!config.upi],
  ...(config.online ? [['online', 'Card or online payment (Razorpay)', true]] : []),
]
export const upiLink = (id, total) => `upi://pay?pa=${encodeURIComponent(id)}&pn=Tastique&am=${total}&cu=INR&tn=Tastique%20order`
// UPI money counts as received once staff confirm the order
export const paymentLabel = o => ({ cod: 'Cash on delivery', upi: o.stage > 0 ? 'Paid by UPI' : 'UPI payment being checked', online: 'Paid online' })[o.method]

// Opens Razorpay, then asks the server to check the payment
export async function payOnline({ key, order }, form, done, failed) {
  if (!window.Razorpay) await new Promise((ok, no) => { const t = document.createElement('script'); t.src = 'https://checkout.razorpay.com/v1/checkout.js'; t.onload = ok; t.onerror = () => no(Error('Payment could not start.')); document.body.append(t) })
  new window.Razorpay({ key, order_id: order.rzp, name: 'Tastique', prefill: { name: form.name, email: form.email, contact: form.phone }, handler: p => api('verify', p).then(done).catch(x => failed(x.message)) }).open()
}
