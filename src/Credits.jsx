import { useEffect, useState } from 'react'

// Every photo on the site, who took it and its licence
export default function Credits() {
  const [list, setList] = useState([]), [failed, setFailed] = useState(false)
  useEffect(() => { fetch('/credits.json').then(r => r.json()).then(setList).catch(() => setFailed(true)) }, [])
  return <section className="page credits">
    <h2>Photo credits</h2>
    <p>The food photos come from Wikimedia Commons. We cropped them, adjusted their colour and shaped some into 3D dishes. Those altered versions keep the licence of the original photo.</p>
    {failed && <p role="alert">The list didn't load. Refresh the page to try again.</p>}
    <ul>{list.map(([title, by, licence, page]) => <li key={title + page}><b>{title}</b> <a href={page} target="_blank" rel="noreferrer">{by || 'Photo page'}</a> <small>{licence}</small></li>)}</ul>
  </section>
}
