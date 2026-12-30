import { useEffect, useState } from 'react'

export const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }

export const api = async (path, body, headers) => {
  const r = await fetch('/api/' + path, { method: body ? 'POST' : 'GET', headers: { 'Content-Type': 'application/json', Authorization: load('token', ''), ...headers }, body: body && JSON.stringify(body) })
    .catch(() => { throw Error('The server is not responding. Try again in a moment.') })
  const data = await r.json().catch(() => { throw Error('The server is not responding. Try again in a moment.') })
  if (!r.ok) throw Error(data.error)
  return data
}

// Short messages at the bottom of the screen: toast('Cart cleared.')
export const toast = text => dispatchEvent(new CustomEvent('toast', { detail: text }))
export function Toast() {
  const [text, setText] = useState('')
  useEffect(() => {
    let timer
    const show = e => { setText(e.detail); clearTimeout(timer); timer = setTimeout(() => setText(''), 3500) }
    addEventListener('toast', show)
    return () => { removeEventListener('toast', show); clearTimeout(timer) }
  }, [])
  return <div className="toast" role="status">{text && <p key={text}>{text}</p>}</div>
}
