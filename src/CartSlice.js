import { createSlice } from '@reduxjs/toolkit'
import { load } from './storage.js'

const cart = createSlice({
  name: 'cart',
  initialState: () => load('cart2', []),
  reducers: {
    addToCart(items, { payload: d }) {
      const x = items.find(x => x.name === d.name)
      x ? x.qty = Math.min(20, x.qty + 1) : items.push({ name: d.name, price: d.price, qty: 1 })
    },
    decreaseQuantity: (items, { payload }) => items.map(x => x.name === payload ? { ...x, qty: x.qty - 1 } : x).filter(x => x.qty > 0),
    removeFromCart: (items, { payload }) => items.filter(x => x.name !== payload),
    clearCart: () => [],
  },
})
export const { addToCart, decreaseQuantity, removeFromCart, clearCart } = cart.actions
export default cart.reducer
