import { useState } from 'react'
import { api } from './api.js'

export default function Reviews({ name, list, refresh }) {
  const [msg, setMsg] = useState(''), [photo, setPhoto] = useState('')
  const mine = list.filter(r => r.dish === name)
  const submit = async e => {
    e.preventDefault()
    const form = e.target, f = new FormData(form), file = f.get('photo')
    if (file.size > 500000) return setMsg('Choose an image under 500 KB.')
    const image = file.size ? await new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(file) }) : undefined
    try { await api('reviews', { dish: name, stars: +f.get('stars'), text: f.get('text'), image }); form.reset(); setPhoto(''); setMsg('Review posted.'); refresh() } catch (x) { setMsg(x.message) }
  }
  return <div className="reviews"><h3>{name} reviews {mine.length > 0 && `★ ${(mine.reduce((t, r) => t + r.stars, 0) / mine.length).toFixed(1)}`}</h3>
    {mine.map(r => <article key={r.id}><b>{r.by} {'★'.repeat(r.stars)}</b><p>{r.text}</p>{r.image && <img src={r.image} alt="From the reviewer" />}
      <button className="btn btn-outline-dark btn-sm" onClick={() => api('report/' + r.id, {}).then(() => setMsg('Reported.')).catch(x => setMsg(x.message))}>Report</button></article>)}
    <form className="review-form" onSubmit={submit}><select className="form-select" name="stars" aria-label="Rating">{[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} stars</option>)}</select>
      <input className="form-control" name="text" placeholder="Write a review" />
      <label className="add-photo"><input className="visually-hidden" name="photo" type="file" accept="image/png,image/jpeg,image/webp" onChange={e => setPhoto(e.target.files[0]?.name || '')} />
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true"><path d="M3 8a2 2 0 0 1 2-2h2.5L9 4h6l1.5 2H19a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><circle cx="12" cy="12.5" r="3.5" /></svg>
        <span>{photo || 'Add a photo'}</span></label>
      <button className="btn btn-primary">Post review</button></form>
    <p role="status">{msg}</p></div>
}
