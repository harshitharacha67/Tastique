import { createContext, useContext, useEffect, useState } from 'react'
import { api } from './api.js'
import { forget, load, save } from './storage.js'

const Auth = createContext(null)
export const useAuth = () => useContext(Auth)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const refreshUser = () => api('me').then(setUser).catch(() => {})
  useEffect(() => { if (load('token', '')) refreshUser() }, [])
  // path is 'signup' or 'login'
  const enter = async (path, details) => { const r = await api(path, details); save('token', r.token); setUser(r.user); return r.user }
  const logout = () => { api('logout', {}).catch(() => {}); forget('token'); setUser(null) }
  return <Auth.Provider value={{ user, setUser, refreshUser, enter, logout }}>{children}</Auth.Provider>
}
