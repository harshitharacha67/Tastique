import { useState } from 'react'
import { api } from './api.js'

export default function Reviews({ name, list, refresh }) {
  const [msg, setMsg] = useState('')
  const mine = list.filter(r => r.dish === name)
  const submit = async e => {
    e.preventDefault()
    const form = e.target, f = new FormData(form), file = f.get('photo')
    if (file.size > 500000) return setMsg('Choose an image under 500 KB.')
    const image = file.size ? await new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(file) }) : undefined
    try { await api('reviews', { dish: name, stars: +f.get('stars'), text: f.get('text'), image }); form.reset(); setMsg('Review posted.'); refresh() } catch (x) { setMsg(x.message) }
  }
  return <div className="reviews"><h3>{name} reviews {mine.length > 0 && `★ ${(mine.reduce((t, r) => t + r.stars, 0) / mine.length).toFixed(1)}`}</h3>
    {mine.map(r => <article key={r.id}><b>{r.by} {'★'.repeat(r.stars)}</b><p>{r.text}</p>{r.image && <img src={r.image} alt="From the reviewer" />}
      <button className="btn btn-outline-dark btn-sm" onClick={() => api('report/' + r.id, {}).then(() => setMsg('Reported.')).catch(x => setMsg(x.message))}>Report</button></article>)}
    <form onSubmit={submit}><select className="form-select" name="stars" aria-label="Rating">{[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} stars</option>)}</select>
      <input className="form-control" name="text" placeholder="Write a review" /><input className="form-control" name="photo" type="file" accept="image/png,image/jpeg,image/webp" /><button className="btn btn-primary">Post review</button></form>
    <p role="status">{msg}</p></div>
}
