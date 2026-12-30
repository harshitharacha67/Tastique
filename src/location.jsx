import { useState } from 'react'
import { findAddress } from './LocationService.js'
import { toast } from './Modal.jsx'

export default function UseLocation({ pin, found, clear }) {
  const [busy, setBusy] = useState(false), [msg, setMsg] = useState('')
  const locate = async () => {
    setBusy(true); setMsg('')
    try {
      const place = await findAddress()
      found(place)
      toast(place.address ? 'Address found. Add your flat or house number.' : 'Location pinned. Now type your address.')
    } catch (x) { setMsg(x.message) } finally { setBusy(false) }
  }
  return <><div className="chips"><button className="btn btn-outline-dark btn-sm" type="button" onClick={locate} disabled={busy}>{busy ? 'Finding you…' : 'Use my location'}</button>
    {pin && <button className="btn btn-outline-dark btn-sm" type="button" onClick={clear}>Location pin added. Remove</button>}</div>
    <p role="alert" className="text-danger">{msg}</p></>
}
