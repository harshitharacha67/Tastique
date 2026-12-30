// Sends emails (SMTP) and texts (Twilio). Each one stays off until its settings are in .env
import nodemailer from 'nodemailer'

const { SMTP_USER, SMTP_PASS, SMTP_HOST = 'smtp.gmail.com', SMTP_PORT = '465', MAIL_FROM = SMTP_USER, TWILIO_SID, TWILIO_TOKEN, TWILIO_FROM } = process.env
export const emailOn = !!(SMTP_USER && SMTP_PASS)
export const smsOn = !!(TWILIO_SID && TWILIO_TOKEN && TWILIO_FROM)
const mailer = emailOn && nodemailer.createTransport({ host: SMTP_HOST, port: +SMTP_PORT, secure: +SMTP_PORT === 465, auth: { user: SMTP_USER, pass: SMTP_PASS }, connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 8000 })

// Both return 'sent', 'failed' or 'off', and never throw: an order must not fail because a message did
export async function sendEmail(to, subject, text) {
  if (!emailOn) return 'off'
  try { await mailer.sendMail({ from: { name: 'Tastique', address: MAIL_FROM }, to: { name: '', address: to }, subject, text }); return 'sent' } catch (e) { console.error('Email failed:', e.message); return 'failed' }
}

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

export async function orderMessages(o) {
  const paid = { cod: 'Cash on delivery', upi: 'UPI, reference ' + o.upiRef + ' (we will check this payment)', online: 'Paid online' }[o.method]
  const text = [`Hi ${o.contact.name},`, '', `We have your Tastique order ${o.id}.`, '', ...o.lines.map(l => `${l.qty} x ${l.name}   Rs ${l.qty * l.price}`), '',
    `Subtotal: Rs ${o.sub}`, `Discount: Rs ${o.discount}`, `Tax: Rs ${o.tax}`, `Delivery: Rs ${o.delivery}`, `Total: Rs ${o.total}`, '',
    `Payment: ${paid}`, `Deliver to: ${o.address}`, `Phone: ${o.contact.phone}`, '', 'Follow your order under My orders on Tastique.'].join('\n')
  const [email, sms] = await Promise.all([
    sendEmail(o.contact.email, 'Your Tastique order ' + o.id, text),
    sendText(o.contact.phone, `Tastique: we have your order ${o.id}, total Rs ${o.total}. Track it under My orders.`),
  ])
  return { email, sms }
}
