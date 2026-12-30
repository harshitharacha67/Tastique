import express from 'express'
import crypto from 'node:crypto'
import fs from 'node:fs'
import { buildSync } from 'esbuild'

// Read settings from .env, if there is one (see .env.example)
if (fs.existsSync('.env')) process.loadEnvFile('.env')
const { emailOn, smsOn, sendEmail, orderMessages } = await import('./notify.js')

// Build the dish catalogue from the same files the frontend uses
buildSync({ stdin: { contents: "export {vegItems} from './src/Veg.jsx'; export {nonVegItems} from './src/Nonveg.jsx'", resolveDir: '.' }, bundle: true, format: 'esm', jsx: 'automatic', packages: 'external', outfile: 'server/.catalog.mjs' })
const { vegItems, nonVegItems } = await import('./.catalog.mjs')
const menu = new Map([...vegItems, ...nonVegItems].map(d => [d.name, d]))
const unavailable = ['Peking Duck'] // edit to mark dishes sold out
const FILE = 'server/db.json'
const db = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE)) : { users: {}, tokens: {}, orders: [], reviews: [] }
db.contacts ||= []
const save = () => fs.writeFileSync(FILE, JSON.stringify(db))
const app = express()
app.use(express.json({ limit: '1mb' }))
const bad = (res, error, code = 400) => res.status(code).json({ error })
const hash = (p, salt) => crypto.scryptSync(p, salt, 32).toString('hex')
const auth = (req, res, next) => {
  req.email = db.tokens[req.headers.authorization]
  req.user = db.users[req.email]
  req.user ? next() : bad(res, 'Please log in first.', 401)
}
const profile = (u, email) => ({ name: u.name, email, phone: u.phone || '', points: u.points, addresses: u.addresses, needsCode: emailOn && u.verified === false })
const session = (res, email) => {
  const token = crypto.randomUUID()
  db.tokens[token] = email; save()
  res.json({ token, user: profile(db.users[email], email) })
}
const isEmail = e => /^[^\s@<>,;:"]+@[^\s@<>,;:"]+\.[^\s@<>,;:"]+$/.test(e) && e.length <= 200
const clean = (v, max) => String(v ?? '').trim().slice(0, max)
const cleanPhone = v => {
  const n = String(v ?? '').replace(/[\s()-]/g, '')
  if (/^[6-9]\d{9}$/.test(n)) return '+91' + n
  if (/^\+[1-9]\d{8,14}$/.test(n)) return n
  throw Error('Enter a 10-digit mobile number, or include the country code.')
}
// Accounts made before emails were lower-cased still work
const findKey = v => { const e = clean(v, 200); return db.users[e] ? e : e.toLowerCase() }
const sendCode = (u, email) => {
  u.code = { value: String(crypto.randomInt(100000, 1000000)), until: Date.now() + 15 * 60000, sent: Date.now(), tries: 0 }; save()
  return sendEmail(email, 'Your Tastique code: ' + u.code.value, `Hi ${u.name},\n\nYour code to confirm this email is ${u.code.value}. It works for 15 minutes.\n\nIf you did not sign up for Tastique, ignore this email.`)
}

app.get('/api/health', (req, res) => res.json({ status: 'ok' }))
app.get('/api/config', (req, res) => res.json({ upi: UPI_ID, online: !!(key && secret), email: emailOn, sms: smsOn, coupons: COUPONS, stages: STAGES }))
app.post('/api/signup', async (req, res) => {
  const name = clean(req.body.name, 80), email = findKey(req.body.email), password = String(req.body.password || '')
  if (!name || !isEmail(email) || password.length < 8) return bad(res, 'Enter a name, a valid email and a password of 8 or more characters.')
  if (password !== req.body.confirm) return bad(res, 'The two passwords do not match.')
  if (db.users[email]) return bad(res, 'That email already has an account.')
  const salt = crypto.randomUUID()
  db.users[email] = { name, salt, pass: hash(password, salt), points: 0, addresses: [], verified: false }
  if (emailOn) sendCode(db.users[email], email)
  session(res, email)
})
app.post('/api/login', (req, res) => {
  const email = findKey(req.body.email), u = db.users[email]
  u && u.pass === hash(String(req.body.password), u.salt) ? session(res, email) : bad(res, 'Email or password is incorrect.')
})
app.post('/api/logout', auth, (req, res) => { delete db.tokens[req.headers.authorization]; save(); res.json({ ok: true }) })
app.get('/api/me', auth, (req, res) => res.json(profile(req.user, req.email)))
app.post('/api/confirm-email', auth, (req, res) => {
  const c = req.user.code
  if (!c || c.until < Date.now() || c.tries >= 5) return bad(res, 'That code has expired. Send a new one.')
  if (c.value !== clean(req.body.code, 10)) { c.tries++; save(); return bad(res, 'That code is not right. Check the email and try again.') }
  req.user.verified = true; delete req.user.code; save(); res.json(profile(req.user, req.email))
})
app.post('/api/resend-code', auth, async (req, res) => {
  if (req.user.verified !== false) return bad(res, 'Your email is already confirmed.')
  if (req.user.code && Date.now() - req.user.code.sent < 60000) return bad(res, 'Wait a minute before asking for another code.')
  await sendCode(req.user, req.email) === 'sent' ? res.json({ ok: true }) : bad(res, 'The email could not be sent. Try again later.')
})
app.post('/api/contact', async (req, res) => {
  const c = { id: crypto.randomUUID(), name: clean(req.body.name, 80), email: clean(req.body.email, 200), message: clean(req.body.message, 2000), date: new Date().toISOString() }
  if (!c.name || !isEmail(c.email) || c.message.length < 5) return bad(res, 'Enter your name, a valid email and a message.')
  db.contacts.push(c); save()
  if (process.env.SMTP_USER) sendEmail(process.env.SMTP_USER, 'Tastique message from ' + c.name, `${c.message}\n\n${c.name}\n${c.email}`)
  res.json({ ok: true })
})

const COUPONS = {
  WELCOME: '20% off your first order, up to ₹200',
  FOOD10: '10% off any order',
  WELCOME50: '₹50 off any order',
  FESTIVE: '₹100 off orders of ₹600 or more',
  BOGO: 'Your lowest-priced dish free when you order two or more',
}
function quote(items, coupon, email) {
  if (!Array.isArray(items) || !items.length) throw Error('Your cart is empty.')
  const lines = items.map(({ name, qty }) => {
    const d = menu.get(name)
    if (!d || unavailable.includes(name)) throw Error(name + ' is unavailable. Remove it to continue.')
    if (!Number.isInteger(qty) || qty < 1 || qty > 20) throw Error('Quantity must be 1 to 20.')
    return { name, qty, price: d.price }
  })
  const sub = lines.reduce((t, l) => t + l.price * l.qty, 0)
  const units = lines.flatMap(l => Array(l.qty).fill(l.price))
  const first = !db.orders.some(o => o.email === email && o.status === 'confirmed')
  const offers = {
    WELCOME: first && Math.min(200, Math.round(sub * 0.2)),
    FOOD10: Math.round(sub * 0.1),
    WELCOME50: Math.min(50, sub),
    FESTIVE: sub >= 600 && 100,
    BOGO: units.length > 1 && Math.min(...units),
  }
  const code = String(coupon || '').toUpperCase()
  if (code && !(Object.hasOwn(offers, code) && offers[code])) throw Error('That coupon does not apply to this order.')
  const discount = offers[code] || 0
  const tax = Math.round((sub - discount) * 0.05), delivery = sub >= 999 ? 0 : 49
  return { lines, sub, discount, tax, delivery, total: sub - discount + tax + delivery }
}
app.post('/api/quote', auth, (req, res) => {
  try { res.json(quote(req.body.items, req.body.coupon, req.email)) } catch (e) { bad(res, e.message) }
})
const STAGES = ['Order placed', 'Order confirmed', 'Preparing your food', 'Out for delivery', 'Delivered']
const confirm = async (o, user) => {
  o.status = 'confirmed'; o.stage = 0; o.times = [new Date().toISOString()]
  user.points += Math.floor(o.total / 10); save()
  return { order: o, sent: await orderMessages(o) }
}
const { RAZORPAY_KEY_ID: key, RAZORPAY_KEY_SECRET: secret, UPI_ID = '', ADMIN_KEY } = process.env
app.post('/api/order', auth, async (req, res) => {
  try {
    const { items, coupon, note, method, location } = req.body, address = clean(req.body.address, 300)
    const contact = { name: clean(req.body.name, 80), phone: cleanPhone(req.body.phone), email: clean(req.body.email, 200) }
    if (!contact.name) throw Error('Enter the name for this delivery.')
    if (!isEmail(contact.email)) throw Error('Enter a valid email for the order confirmation.')
    if (address.length < 8) throw Error('Enter your full delivery address.')
    if (!['cod', 'upi', 'online'].includes(method)) throw Error('Select a payment method.')
    const o = { id: 'TQ' + Date.now() + crypto.randomInt(10, 100), email: req.email, contact, address, note: clean(note, 200), method, status: 'pending', date: new Date().toISOString(), ...quote(items, coupon, req.email) }
    if (Number.isFinite(location?.lat) && Number.isFinite(location?.lon)) o.location = { lat: location.lat, lon: location.lon }
    if (method === 'upi') {
      if (!UPI_ID) throw Error('UPI is not set up yet. Choose cash on delivery.')
      o.upiRef = clean(req.body.upiRef, 20)
      if (!/^\d{12}$/.test(o.upiRef)) throw Error('Enter the 12-digit UPI reference number from your payment app.')
      if (db.orders.some(x => x.upiRef === o.upiRef)) throw Error('That UPI reference was already used for another order.')
    }
    if (method === 'online') {
      if (!key || !secret) throw Error('Online payment is not set up yet. Choose cash on delivery.')
      const r = await fetch('https://api.razorpay.com/v1/orders', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Basic ' + Buffer.from(key + ':' + secret).toString('base64') }, body: JSON.stringify({ amount: o.total * 100, currency: 'INR', receipt: o.id }) })
      if (!r.ok) throw Error('The payment provider rejected the request.')
      o.rzp = (await r.json()).id
    }
    // Remember these details for next time
    req.user.phone = contact.phone
    if (!req.user.addresses.includes(address)) req.user.addresses = [...req.user.addresses, address].slice(-5)
    db.orders.push(o); save()
    res.json(method === 'online' ? { order: o, key } : await confirm(o, req.user))
  } catch (e) { bad(res, e.message) }
})
app.post('/api/verify', auth, async (req, res) => {
  const { razorpay_order_id: id, razorpay_payment_id: pay, razorpay_signature: sig } = req.body
  const o = db.orders.find(x => x.rzp === id && x.email === req.email && x.status === 'pending')
  if (!secret || !o || crypto.createHmac('sha256', secret).update(id + '|' + pay).digest('hex') !== sig) return bad(res, 'Payment could not be verified.')
  res.json(await confirm(o, req.user))
})
app.get('/api/orders', auth, (req, res) => res.json(db.orders.filter(o => o.email === req.email && o.status === 'confirmed').reverse()))

// Staff page (#staff): see orders and messages, and move orders along. Off until ADMIN_KEY is set.
let wrong = []
const staff = (req, res, next) => {
  if (!ADMIN_KEY) return bad(res, 'Set ADMIN_KEY in .env to use the staff page.', 403)
  wrong = wrong.filter(t => t > Date.now() - 60000)
  if (wrong.length >= 10) return bad(res, 'Too many wrong passwords. Wait a minute.', 429)
  const h = v => crypto.createHash('sha256').update(String(v || '')).digest()
  if (!crypto.timingSafeEqual(h(req.headers['x-staff-key']), h(encodeURIComponent(ADMIN_KEY)))) { wrong.push(Date.now()); return bad(res, 'That staff password is not right.', 401) }
  next()
}
app.get('/api/staff', staff, (req, res) => res.json({ orders: db.orders.filter(o => o.status === 'confirmed').reverse(), contacts: [...db.contacts].reverse() }))
app.post('/api/staff/stage', staff, (req, res) => {
  const o = db.orders.find(x => x.id === req.body.id && x.status === 'confirmed'), stage = req.body.stage
  if (!o || !Number.isInteger(stage) || !STAGES[stage]) return bad(res, 'That order or step was not found.')
  o.times = [...(o.times || [o.date]).slice(0, stage)]; o.times[stage] = new Date().toISOString(); o.stage = stage
  save(); res.json(o)
})
app.get('/api/reviews', (req, res) => res.json(db.reviews.filter(r => r.reports.length < 3).map(({ email, reports, ...r }) => r)))
app.post('/api/reviews', auth, (req, res) => {
  const { dish, stars, text, image } = req.body
  if ((dish !== 'Tastique' && !menu.has(dish)) || ![1, 2, 3, 4, 5].includes(stars)) return bad(res, 'Choose a rating from 1 to 5.')
  if (image && !/^data:image\/(png|jpeg|webp);base64,/.test(image)) return bad(res, 'Use a PNG, JPG or WebP image.')
  db.reviews.push({ id: crypto.randomUUID(), email: req.email, by: req.user.name, dish, stars, text: String(text || '').slice(0, 500), image, reports: [] })
  save(); res.json({ ok: true })
})
app.post('/api/report/:id', auth, (req, res) => {
  const r = db.reviews.find(x => x.id === req.params.id)
  if (r && !r.reports.includes(req.email)) { r.reports.push(req.email); save() }
  res.json({ ok: true })
})
app.use(express.static('dist'))
app.listen(process.env.PORT || 3001, () => console.log('Tastique API on port ' + (process.env.PORT || 3001)))
