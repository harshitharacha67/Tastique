import { load } from './storage.js'

const offline = 'The server is not responding. Try again in a moment.'
export async function api(path, body, headers) {
  const r = await fetch('/api/' + path, { method: body ? 'POST' : 'GET', headers: { 'Content-Type': 'application/json', Authorization: load('token', ''), ...headers }, body: body && JSON.stringify(body) }).catch(() => { throw Error(offline) })
  const data = await r.json().catch(() => { throw Error(offline) })
  if (!r.ok) throw Error(data.error || offline)
  return data
}
