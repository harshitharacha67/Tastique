import { all } from './menu.js'
import { OFFER, offerNow } from './offer.js'

// The server works out every price with this file, so nobody can change a total from the browser
export const menu = new Map(all.map(d => [d.name, d]))
const unavailable = ['Peking Duck'] // edit to mark dishes sold out

export const COUPONS = {
  WELCOME: '20% off your first order, up to ₹200',
  FOOD10: '10% off any order',
  WELCOME50: '₹50 off any order',
  FESTIVE: '₹100 off orders of ₹600 or more',
  BOGO: 'Your lowest-priced dish free when you order two or more',
  [OFFER.code]: `${OFFER.percent}% off from 4 pm to 7 pm`,
}

export function quote(items, coupon, firstOrder) {
  if (!Array.isArray(items) || !items.length) throw Error('Your cart is empty.')
  if (items.length > 50) throw Error('That is too many dishes for one order.')
  const lines = items.map(x => {
    const name = String(x?.name), qty = x?.qty, d = menu.get(name)
    if (!d || unavailable.includes(name)) throw Error(name + ' is unavailable. Remove it to continue.')
    if (!Number.isInteger(qty) || qty < 1 || qty > 20) throw Error('Quantity must be 1 to 20.')
    return { name, qty, price: d.price }
  })
  const sub = lines.reduce((t, l) => t + l.price * l.qty, 0)
  const units = lines.flatMap(l => Array(l.qty).fill(l.price))
  const offers = {
    WELCOME: firstOrder && Math.min(200, Math.round(sub * 0.2)),
    FOOD10: Math.round(sub * 0.1),
    WELCOME50: Math.min(50, sub),
    FESTIVE: sub >= 600 && 100,
    BOGO: units.length > 1 && Math.min(...units),
    [OFFER.code]: offerNow().on && Math.round(sub * OFFER.percent / 100),
  }
  const code = String(coupon || '').toUpperCase()
  if (code && !(Object.hasOwn(offers, code) && offers[code])) throw Error('That coupon does not apply to this order.')
  const discount = offers[code] || 0
  const tax = Math.round((sub - discount) * 0.05), delivery = sub >= 999 ? 0 : 49
  return { lines, sub, coupon: code, discount, tax, delivery, total: sub - discount + tax + delivery }
}
