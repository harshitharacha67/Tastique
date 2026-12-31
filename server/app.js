// The Tastique API. server/index.js runs it on a computer, api/index.js runs it on Vercel.
import express from 'express'
import crypto from 'node:crypto'
import { db, dbReady } from './db.js'
import { emailOn, sendEmail, orderMessages } from './orderEmail.js'
import { menu, quote } from '../src/pricing.js'
import { STAGES } from '../src/orders.js'

const { RAZORPAY_KEY_ID: key, RAZORPAY_KEY_SECRET: secret, UPI_ID = '', ADMIN_KEY, CONTACT_EMAIL } = process.env
const app = express()
app.set('trust proxy', 1)
app.use(express.json({ limit: '1mb' }))

// throw Stop('message') anywhere in a route to answer with an error the customer can read
const Stop = (message, status = 400) => Object.assign(Error(message), { status })
const route = fn => (req, res, next) => fn(req, res, next).catch(next)
const clean = (v, max) => String(v ?? '').trim().slice(0, max)
const isEmail = e => /^[^\s@<>,;:"]+@[^\s@<>,;:"]+\.[^\s@<>,;:"]+$/.test(e) && e.length <= 200
const cleanPhone = v => {
  const n = String(v ?? '').replace(/[\s()-]/g, '')
  if (/^[6-9]\d{9}$/.test(n)) return '+91' + n
  if (/^\+[1-9]\d{8,14}$/.test(n)) return n
  throw Stop('Enter a 10-digit mobile number, or include the country code.')
}
const hash = (p, salt) => crypto.scryptSync(p, salt, 32).toString('hex')
const same = (a, b) => { const h = v => crypto.createHash('sha256').update(String(v ?? '')).digest(); return crypto.timingSafeEqual(h(a), h(b)) }

// At most `max` tries a minute
async function limit(name, max) {
  const _id = name + ':' + Math.floor(Date.now() / 60000)
  await db.add('limits', { _id, n: 0, expires: new Date(Date.now() + 120000) })
  const x = await db.change('limits', { _id }, {}, { n: 1 })
  if (x?.n > max) throw Stop('Too many tries. Wait a minute and try again.', 429)
}

/* Accounts */
// Accounts made before emails were lower-cased still work
const findUser = async v => { const e = clean(v, 200); return await db.get('users', e) || db.get('users', e.toLowerCase()) }
const auth = route(async (req, res, next) => {
  const token = req.headers.authorization && await db.get('tokens', req.headers.authorization)
  req.user = token && await db.get('users', token.email)
  if (!req.user) throw Stop('Please log in first.', 401)
  req.email = req.user._id
  next()
})
const profile = u => ({ name: u.name, email: u._id, phone: u.phone || '', points: u.points, addresses: u.addresses, needsCode: emailOn && u.verified === false })
const session = async user => {
  const token = crypto.randomUUID()
  await db.add('tokens', { _id: token, email: user._id })
  return { token, user: profile(user) }
}
async function sendCode(u) {
  const value = String(crypto.randomInt(100000, 1000000))
  await db.change('users', { _id: u._id }, { code: value, codeUntil: Date.now() + 15 * 60000, codeSent: Date.now(), codeTries: 0 })
  return sendEmail(u._id, 'Your Tastique code: ' + value, `Hi ${u.name},\n\nYour code to confirm this email is ${value}. It works for 15 minutes.\n\nIf you did not sign up for Tastique, ignore this email.`)
}

// Says whether each setting reached the server, never its value
const settings = () => Object.fromEntries(['MONGODB_URI', 'ADMIN_KEY', 'UPI_ID', 'EMAILJS_SERVICE_ID', 'EMAILJS_PUBLIC_KEY', 'EMAILJS_PRIVATE_KEY', 'EMAILJS_ORDER_TEMPLATE'].map(k => [k, process.env[k] === undefined ? 'missing' : process.env[k].trim() ? 'set' : 'blank']))
app.get('/api/health', (req, res) => res.json({ status: 'ok', settings: settings(), database: dbReady, version: (process.env.VERCEL_GIT_COMMIT_SHA || 'local').slice(0, 7), environment: process.env.VERCEL_ENV || 'local' }))
app.get('/api/config', (req, res) => res.json({ upi: UPI_ID, online: !!(key && secret) }))
app.post('/api/signup', route(async (req, res) => {
  const name = clean(req.body.name, 80), email = clean(req.body.email, 200).toLowerCase(), password = String(req.body.password || '')
  if (!name || !isEmail(email) || password.length < 8) throw Stop('Enter a name, a valid email and a password of 8 or more characters.')
  if (password !== req.body.confirm) throw Stop('The two passwords do not match.')
  await limit('signup:' + req.ip, 10)
  const salt = crypto.randomUUID(), user = { _id: email, name, salt, pass: hash(password, salt), points: 0, addresses: [], verified: false }
  if (await findUser(req.body.email) || !await db.add('users', user)) throw Stop('That email already has an account.')
  if (emailOn) await sendCode(user)
  res.json(await session(user))
}))
app.post('/api/login', route(async (req, res) => {
  await limit('login:' + clean(req.body.email, 200).toLowerCase(), 10)
  const u = await findUser(req.body.email)
  if (!u || !same(u.pass, hash(String(req.body.password), u.salt))) throw Stop('Email or password is incorrect.')
  res.json(await session(u))
}))
app.post('/api/logout', auth, route(async (req, res) => { await db.remove('tokens', req.headers.authorization); res.json({ ok: true }) }))
app.get('/api/me', auth, (req, res) => res.json(profile(req.user)))
app.post('/api/confirm-email', auth, route(async (req, res) => {
  const u = await db.change('users', { _id: req.email }, {}, { codeTries: 1 })
  if (!u.code || u.codeUntil < Date.now() || u.codeTries > 5) throw Stop('That code has expired. Send a new one.')
  if (u.code !== clean(req.body.code, 10)) throw Stop('That code is not right. Check the email and try again.')
  res.json(profile(await db.change('users', { _id: req.email }, { verified: true, code: null })))
}))
app.post('/api/resend-code', auth, route(async (req, res) => {
  if (req.user.verified !== false) throw Stop('Your email is already confirmed.')
  if (Date.now() - (req.user.codeSent || 0) < 60000) throw Stop('Wait a minute before asking for another code.')
  if (await sendCode(req.user) !== 'sent') throw Stop('The email could not be sent. Try again later.')
  res.json({ ok: true })
}))
app.post('/api/contact', route(async (req, res) => {
  const id = crypto.randomUUID(), c = { _id: id, id, name: clean(req.body.name, 80), email: clean(req.body.email, 200), message: clean(req.body.message, 2000), date: new Date().toISOString() }
  if (!c.name || !isEmail(c.email) || c.message.length < 5) throw Stop('Enter your name, a valid email and a message.')
  await limit('contact:' + req.ip, 5)
  await db.add('contacts', c)
  if (CONTACT_EMAIL) await sendEmail(CONTACT_EMAIL, 'Tastique message from ' + c.name, `${c.message}\n\n${c.name}\n${c.email}`)
  res.json({ ok: true })
}))

/* Orders */
const price = async (body, email) => {
  const first = !(await db.list('orders', { email, status: 'confirmed' })).length
  try { return quote(body.items, body.coupon, first) } catch (e) { throw Stop(e.message) }
}
const thank = async o => { await db.change('users', { _id: o.email }, {}, { points: Math.floor(o.total / 10) }); return { order: o, sent: await orderMessages(o) } }
const placed = () => ({ status: 'confirmed', stage: 0, times: [new Date().toISOString()] })
app.post('/api/quote', auth, route(async (req, res) => res.json(await price(req.body, req.email))))
app.post('/api/order', auth, route(async (req, res) => {
  const { method, location } = req.body, address = clean(req.body.address, 300)
  const contact = { name: clean(req.body.name, 80), phone: cleanPhone(req.body.phone), email: clean(req.body.email, 200) }
  if (!contact.name) throw Stop('Enter the name for this delivery.')
  if (!isEmail(contact.email)) throw Stop('Enter a valid email for the order confirmation.')
  if (address.length < 8) throw Stop('Enter your full delivery address.')
  if (!['cod', 'upi', 'online'].includes(method)) throw Stop('Select a payment method.')
  if (method === 'upi' && !UPI_ID) throw Stop('UPI is not set up yet. Choose cash on delivery.')
  if (method === 'online' && !(key && secret)) throw Stop('Online payment is not set up yet. Choose cash on delivery.')
  await limit('order:' + req.email, 10)
  const id = 'TQ' + Date.now() + crypto.randomInt(10, 100)
  const o = { _id: id, id, email: req.email, contact, address, note: clean(req.body.note, 200), method, date: new Date().toISOString(), ...await price(req.body, req.email), ...(method === 'online' ? { status: 'pending' } : placed()) }
  if (Number.isFinite(location?.lat) && Number.isFinite(location?.lon)) o.location = { lat: location.lat, lon: location.lon }
  if (method === 'upi') {
    o.upiRef = clean(req.body.upiRef, 20)
    if (!/^\d{12}$/.test(o.upiRef)) throw Stop('Enter the 12-digit UPI reference number from your payment app.')
    if (!await db.add('upiRefs', { _id: o.upiRef, order: id })) throw Stop('That UPI reference was already used for another order.')
  }
  if (method === 'online') {
    const r = await fetch('https://api.razorpay.com/v1/orders', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Basic ' + Buffer.from(key + ':' + secret).toString('base64') }, body: JSON.stringify({ amount: o.total * 100, currency: 'INR', receipt: id }) })
    if (!r.ok) throw Stop('The payment provider rejected the request.')
    o.rzp = (await r.json()).id
  }
  await db.add('orders', o)
  // Remember these details for next time
  const addresses = req.user.addresses.includes(address) ? req.user.addresses : [...req.user.addresses, address].slice(-5)
  await db.change('users', { _id: req.email }, { phone: contact.phone, addresses })
  res.json(method === 'online' ? { order: o, key } : await thank(o))
}))
app.post('/api/verify', auth, route(async (req, res) => {
  const id = clean(req.body.razorpay_order_id, 100), pay = clean(req.body.razorpay_payment_id, 100)
  if (!secret || !same(crypto.createHmac('sha256', secret).update(id + '|' + pay).digest('hex'), req.body.razorpay_signature)) throw Stop('Payment could not be verified.')
  const o = await db.change('orders', { rzp: id, email: req.email, status: 'pending' }, placed())
  if (!o) throw Stop('Payment could not be verified.')
  res.json(await thank(o))
}))
const newest = rows => rows.sort((a, b) => b.date.localeCompare(a.date))
app.get('/api/orders', auth, route(async (req, res) => res.json(newest(await db.list('orders', { email: req.email, status: 'confirmed' })))))

/* Staff page (#staff): see orders and messages, and move orders along. Off until ADMIN_KEY is set. */
const staff = route(async (req, res, next) => {
  if (!ADMIN_KEY) throw Stop('Set ADMIN_KEY to use the staff page.', 403)
  if (!same(req.headers['x-staff-key'], encodeURIComponent(ADMIN_KEY))) { await limit('staff:' + req.ip, 10); throw Stop('That staff password is not right.', 401) }
  next()
})
app.get('/api/staff', staff, route(async (req, res) => {
  const [orders, contacts] = await Promise.all([db.list('orders', { status: 'confirmed' }), db.list('contacts')])
  res.json({ orders: newest(orders).slice(0, 200), contacts: newest(contacts).slice(0, 200) })
}))
app.post('/api/staff/stage', staff, route(async (req, res) => {
  const { stage } = req.body, o = await db.get('orders', clean(req.body.id, 40))
  if (o?.status !== 'confirmed' || !Number.isInteger(stage) || !STAGES[stage]) throw Stop('That order or step was not found.')
  const times = (o.times || [o.date]).slice(0, stage)
  while (times.length < stage) times.push(null)
  res.json(await db.change('orders', { _id: o._id }, { stage, times: [...times, new Date().toISOString()] }))
}))

/* Reviews */
app.get('/api/reviews', route(async (req, res) => res.json((await db.list('reviews')).filter(r => r.reports.length < 3)
  .map(({ id, by, dish, stars, text, image }) => ({ id, by, dish, stars, text, image: image && `/api/reviews/${id}/photo` })))))
app.get('/api/reviews/:id/photo', route(async (req, res) => {
  const r = await db.get('reviews', req.params.id), [, type, data] = r?.image?.match(/^data:(image\/(?:png|jpeg|webp));base64,(.+)$/) || []
  if (!data || r.reports.length >= 3) return res.sendStatus(404)
  res.set({ 'Content-Type': type, 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'public, max-age=3600' }).send(Buffer.from(data, 'base64'))
}))
app.post('/api/reviews', auth, route(async (req, res) => {
  const { dish, stars, image } = req.body
  if ((dish !== 'Tastique' && !menu.has(dish)) || ![1, 2, 3, 4, 5].includes(stars)) throw Stop('Choose a rating from 1 to 5.')
  if (image && !/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(image)) throw Stop('Use a PNG, JPG or WebP image.')
  await limit('review:' + req.email, 5)
  const id = crypto.randomUUID()
  await db.add('reviews', { _id: id, id, email: req.email, by: req.user.name, dish, stars, text: clean(req.body.text, 500), image: image || null, reports: [] })
  res.json({ ok: true })
}))
app.post('/api/report/:id', auth, route(async (req, res) => {
  const r = await db.get('reviews', req.params.id)
  if (r && !r.reports.includes(req.email)) await db.change('reviews', { _id: r._id }, { reports: [...r.reports, req.email] })
  res.json({ ok: true })
}))

app.use('/api', (req, res) => res.status(404).json({ error: 'Not found.' }))
app.use((e, req, res, next) => {
  if (!e.status) console.error(e)
  const error = e.type === 'entity.too.large' ? 'That is too large to send.' : e.status && !e.type ? e.message : 'Something went wrong. Try again in a moment.'
  res.status(e.status || 500).json({ error })
})
export default app
