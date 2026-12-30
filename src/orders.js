import { api } from './api.js'
import { paymentLabel } from './payment.js'

export const STAGES = ['Order placed', 'Order confirmed', 'Preparing your food', 'Out for delivery', 'Delivered']
export const when = d => new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
export const dishes = o => o.lines.map(l => `${l.qty} × ${l.name}`).join(', ')
export const getOrders = () => api('orders')
export const placeOrder = details => api('order', details)

export function receipt(o) {
  const text = ['Tastique receipt ' + o.id, when(o.date), o.contact?.name, o.contact?.phone, o.address, '', ...o.lines.map(l => `${l.qty} x ${l.name}  Rs ${l.qty * l.price}`), '', `Subtotal ${o.sub}`, `Discount ${o.discount}`, `Tax ${o.tax}`, `Delivery ${o.delivery}`, `Total Rs ${o.total}`, paymentLabel(o)].filter(x => x !== undefined).join('\n')
  const link = document.createElement('a'); link.href = URL.createObjectURL(new Blob([text])); link.download = o.id + '.txt'; link.click()
}
