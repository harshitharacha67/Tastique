import express from 'express'
import crypto from 'node:crypto'
import fs from 'node:fs'
import { buildSync } from 'esbuild'

// Build the dish catalogue from the same files the frontend uses
buildSync({ stdin: { contents: "export {vegItems} from './src/Veg.jsx'; export {nonVegItems} from './src/Nonveg.jsx'", resolveDir: '.' }, bundle: true, format: 'esm', jsx: 'automatic', packages: 'external', outfile: 'server/.catalog.mjs' })
const { vegItems, nonVegItems } = await import('./.catalog.mjs')
const menu = new Map([...vegItems, ...nonVegItems].map(d => [d.name, d]))
const unavailable = ['Peking Duck'] // edit to mark dishes sold out
const FILE = 'server/db.json'
const db = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE)) : { users: {}, tokens: {}, orders: [], reviews: [] }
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
const profile = u => ({ name: u.name, points: u.points, addresses: u.addresses })
const session = (res, email) => {
  const token = crypto.randomUUID()
  db.tokens[token] = email; save()
  res.json({ token, user: profile(db.users[email]) })
}
app.post('/api/signup', (req, res) => {
  const { name, email, password } = req.body
  if (!name || !email?.includes('@') || !(password?.length >= 6)) return bad(res, 'Enter a name, email and password of 6+ characters.')
  if (db.users[email]) return bad(res, 'That email already has an account.')
  const salt = crypto.randomUUID()
  db.users[email] = { name, salt, pass: hash(password, salt), points: 0, addresses: [] }
  session(res, email)
})
app.post('/api/login', (req, res) => {
  const u = db.users[req.body.email]
  u && u.pass === hash(String(req.body.password), u.salt) ? session(res, req.body.email) : bad(res, 'Email or password is incorrect.')
})
app.get('/api/me', auth, (req, res) => res.json(profile(req.user)))
app.post('/api/address', auth, (req, res) => {
  const a = String(req.body.address || '').trim().slice(0, 200)
  if (!a) return bad(res, 'Enter an address.')
  req.user.addresses.push(a); save(); res.json(profile(req.user))
})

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
    FESTIVE: sub >= 600 && 100,
    BOGO: units.length > 1 && Math.min(...units),
  }
  const code = String(coupon || '').toUpperCase()
  if (code && !offers[code]) throw Error('That coupon does not apply to this order.')
  const discount = offers[code] || 0
  const tax = Math.round((sub - discount) * 0.05), delivery = sub >= 999 ? 0 : 49
  return { lines, sub, discount, tax, delivery, total: sub - discount + tax + delivery }
}
app.post('/api/quote', auth, (req, res) => {
  try { res.json(quote(req.body.items, req.body.coupon, req.email)) } catch (e) { bad(res, e.message) }
})
const confirm = (o, user) => { o.status = 'confirmed'; user.points += Math.floor(o.total / 10); save(); return o }
const { RAZORPAY_KEY_ID: key, RAZORPAY_KEY_SECRET: secret } = process.env
app.post('/api/order', auth, async (req, res) => {
  try {
    const { items, coupon, address, note, method } = req.body
    if (!req.user.addresses.includes(address)) throw Error('Select a delivery address.')
    if (!['cod', 'online'].includes(method)) throw Error('Select a payment method.')
    const o = { id: 'TQ' + Date.now(), email: req.email, address, note: String(note || '').slice(0, 200), method, status: 'pending', date: new Date().toISOString(), ...quote(items, coupon, req.email) }
    if (method === 'cod') { db.orders.push(o); return res.json({ order: confirm(o, req.user) }) }
    if (!key || !secret) throw Error('Online payment is not set up yet. Choose cash on delivery.')
    const r = await fetch('https://api.razorpay.com/v1/orders', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Basic ' + Buffer.from(key + ':' + secret).toString('base64') }, body: JSON.stringify({ amount: o.total * 100, currency: 'INR', receipt: o.id }) })
    if (!r.ok) throw Error('The payment provider rejected the request.')
    o.rzp = (await r.json()).id; db.orders.push(o); save()
    res.json({ order: o, key })
  } catch (e) { bad(res, e.message) }
})
app.post('/api/verify', auth, (req, res) => {
  const { razorpay_order_id: id, razorpay_payment_id: pay, razorpay_signature: sig } = req.body
  const o = db.orders.find(x => x.rzp === id && x.email === req.email && x.status === 'pending')
  if (!secret || !o || crypto.createHmac('sha256', secret).update(id + '|' + pay).digest('hex') !== sig) return bad(res, 'Payment could not be verified.')
  res.json({ order: confirm(o, req.user) })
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
