import { configureStore } from '@reduxjs/toolkit'
import cart from './CartSlice.js'
import { save } from './storage.js'

export const store = configureStore({ reducer: { cart } })
store.subscribe(() => save('cart2', store.getState().cart))
