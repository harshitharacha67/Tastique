import { createContext, useContext, useState } from 'react'
import { diets, rupees } from './menu.js'
import { Photos } from './images.js'

// What the dish cards need from App: open(dish), ratings, favs, toggleFav(name)
export const Menu = createContext({})

export function Photo({ title }) {
  const src = useContext(Photos)[title]
  return src ? <img src={src} alt={title} loading="lazy" onError={e => { const img = e.target; if (!img.dataset.retried) { img.dataset.retried = 1; setTimeout(() => { img.src = src }, 2000) } }} /> : <span className="noimg">{title}</span>
}

function Card({ d, i, open }) {
  return <button className="dish" style={{ '--d': (i % 8) * 60 + 'ms' }} onClick={() => open(d)}
    onMouseMove={e => { const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.transform = `perspective(700px) rotateY(${(e.clientX - r.left) / r.width * 8 - 4}deg) rotateX(${4 - (e.clientY - r.top) / r.height * 8}deg)` }}
    onMouseLeave={e => e.currentTarget.style.transform = ''}>
    <div className="pic"><Photo title={d.wiki} /></div>
    <h3>{d.name}</h3><p>{d.desc}</p>
    <footer><span><em className={d.veg ? 'dot' : 'dot red'} />{d.cuisine}</span><b>{rupees(d.price)}</b></footer>
  </button>
}

export function DishCard(p) {
  const { open, ratings, favs, toggleFav } = useContext(Menu), { name } = p.d, liked = favs.includes(name)
  return <div className="wrap"><Card {...p} open={open} />
    <button className="fav" aria-label={'Favourite ' + name} aria-pressed={liked} onClick={() => toggleFav(name)}>{liked ? '♥' : '♡'}</button>
    {ratings[name] && <small>★ {ratings[name].avg.toFixed(1)} ({ratings[name].n})</small>}</div>
}

export default function MenuPage({ title, items, courses }) {
  const [cuisine, setCuisine] = useState('All'), [course, setCourse] = useState('All'), [find, setFind] = useState(''), [diet, setDiet] = useState('All')
  const [max, setMax] = useState(Infinity), [min, setMin] = useState(0), [sort, setSort] = useState('')
  const { ratings } = useContext(Menu)
  const sorters = { popular: (a, b) => (ratings[b.name]?.n || 0) - (ratings[a.name]?.n || 0), price: (a, b) => a.price - b.price, rating: (a, b) => (ratings[b.name]?.avg || 0) - (ratings[a.name]?.avg || 0) }
  const shown = items.filter(d => (diet === 'All' || diets[diet](d)) && (cuisine === 'All' || d.cuisine === cuisine) && (course === 'All' || d.course === course) && (d.name + ' ' + d.cuisine + ' Tastique').toLowerCase().includes(find.toLowerCase()) && d.price <= max && (ratings[d.name]?.avg || 0) >= min)
  if (sort) shown.sort(sorters[sort])
  const chips = (list, val, set) => <div className="chips">{['All', ...list].map(x => <button key={x} className={'btn btn-outline-dark btn-sm rounded-pill' + (x === val ? ' active' : '')} aria-pressed={x === val} onClick={() => set(x)}>{x}</button>)}</div>
  return <section className="page"><h2>{title}</h2>
    <input className="form-control search" placeholder="Search dishes" value={find} onChange={e => setFind(e.target.value)} />
    {chips([...new Set(items.map(d => d.cuisine))], cuisine, setCuisine)}
    {courses !== false && chips(['Drinks', 'Appetisers', 'Entrée', 'Dessert'], course, setCourse)}
    {chips(Object.keys(diets).filter(k => items.some(diets[k])), diet, setDiet)}
    {(diet === 'Vegan' || diet === 'Gluten-free') && <p>Recipes vary. Confirm with our staff before ordering if you have an allergy or strict diet.</p>}
    <div className="chips"><select className="form-select" aria-label="Maximum price" onChange={e => setMax(+e.target.value)}><option value="Infinity">Any price</option>{[1500, 2500, 3500].map(n => <option key={n} value={n}>Up to {rupees(n)}</option>)}</select>
      <select className="form-select" aria-label="Minimum rating" onChange={e => setMin(+e.target.value)}><option value="0">Any rating</option><option value="3">3★ and up</option><option value="4">4★ and up</option></select>
      <select className="form-select" aria-label="Sort" onChange={e => setSort(e.target.value)}><option value="">Sort: featured</option><option value="popular">Popularity</option><option value="price">Price: low to high</option><option value="rating">Customer rating</option></select></div>
    <div className="grid">{shown.map((d, i) => <DishCard key={d.name} d={d} i={i} />)}</div>
    {!shown.length && <p>No dishes match. Choose “All” or clear the search.</p>}
  </section>
}
