// Sends emails (EmailJS) and texts (Twilio). Each one stays off until its settings are in .env
import { paymentLabel } from '../src/payment.js'

const { EMAILJS_SERVICE_ID, EMAILJS_PUBLIC_KEY, EMAILJS_PRIVATE_KEY, EMAILJS_ORDER_TEMPLATE, EMAILJS_MESSAGE_TEMPLATE, TWILIO_SID, TWILIO_TOKEN, TWILIO_FROM } = process.env
const keys = !!(EMAILJS_SERVICE_ID && EMAILJS_PUBLIC_KEY && EMAILJS_PRIVATE_KEY)
export const emailOn = !!(keys && EMAILJS_MESSAGE_TEMPLATE) // sign-up codes and contact messages
const orderEmailOn = !!(keys && EMAILJS_ORDER_TEMPLATE)
export const smsOn = !!(TWILIO_SID && TWILIO_TOKEN && TWILIO_FROM)

// These return 'sent', 'failed' or 'off', and never throw: an order must not fail because a message did
async function email(template, params) {
  try {
    const r = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST', signal: AbortSignal.timeout(8000), headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ service_id: EMAILJS_SERVICE_ID, template_id: template, user_id: EMAILJS_PUBLIC_KEY, accessToken: EMAILJS_PRIVATE_KEY, template_params: params }),
    })
    if (!r.ok) throw Error(`EmailJS answered ${r.status}: ${(await r.text()).slice(0, 200)}`)
    return 'sent'
  } catch (e) { console.error('Email failed:', e.message); return 'failed' }
}
export const sendEmail = async (to, subject, message) => emailOn ? email(EMAILJS_MESSAGE_TEMPLATE, { to_email: to, subject, message }) : 'off'

export async function sendText(phone, body) {
  if (!smsOn) return 'off'
  try {
    const r = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${TWILIO_SID}/Messages.json`, {
      method: 'POST', signal: AbortSignal.timeout(8000),
      headers: { Authorization: 'Basic ' + Buffer.from(TWILIO_SID + ':' + TWILIO_TOKEN).toString('base64') },
      body: new URLSearchParams({ To: phone, From: TWILIO_FROM, Body: body }),
    })
    if (!r.ok) throw Error('Twilio answered ' + r.status)
    return 'sent'
  } catch (e) { console.error('Text failed:', e.message); return 'failed' }
}

// The names here must match the {{names}} in the EmailJS order template
const orderEmail = async o => orderEmailOn ? email(EMAILJS_ORDER_TEMPLATE, {
  order_id: o.id, email: o.contact.email, customer_name: o.contact.name, phone: o.contact.phone, address: o.address,
  orders: o.lines.map(l => ({ name: l.name, units: l.qty, price: l.qty * l.price })),
  cost: { subtotal: o.sub, discount: o.discount, tax: o.tax, delivery: o.delivery, total: o.total },
  payment_method: paymentLabel(o) + (o.upiRef ? `, reference ${o.upiRef}` : ''),
}) : 'off'

export async function orderMessages(o) {
  const [email, sms] = await Promise.all([orderEmail(o), sendText(o.contact.phone, `Tastique: we have your order ${o.id}, total Rs ${o.total}. Track it under My orders.`)])
  return { email, sms }
}
