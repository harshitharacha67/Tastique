import { createContext, useContext, useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import Home, { photoTex, makeTable } from './home.jsx'
import Veg, { vegItems } from './Veg.jsx'
import Nonveg, { nonVegItems } from './Nonveg.jsx'
import Aboutus from './Aboutus.jsx'

const all = [...vegItems, ...nonVegItems]
const diets = { Vegetarian: d => d.veg, Vegan: d => d.vegan, 'Gluten-free': d => d.gf, Seafood: d => d.seafood }
const Photos = createContext({})
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }

// Backup: search Wikimedia Commons when Wikipedia has no photo for a title
const searchOnly = ['Pepperoni pizza']
async function searchPhoto(title) {
  const q = new URLSearchParams({ action: 'query', generator: 'search', gsrnamespace: 6, gsrlimit: 1, gsrsearch: 'filetype:bitmap ' + title.replace(/ as food| \(.*\)/g, ''), prop: 'imageinfo', iiprop: 'url', iiurlwidth: 960, format: 'json', origin: '*' })
  const data = await (await fetch('https://commons.wikimedia.org/w/api.php?' + q)).json()
  return Object.values(data.query?.pages || {})[0]?.imageinfo?.[0]?.thumburl
}

function usePhotos() {
  const [map, setMap] = useState({})
  useEffect(() => {
    const titles = [...new Set([...all.flatMap(d => [d.wiki, ...d.ing]), 'Chef', 'Spice', 'Wood-fired oven'])]
    fetch('/photos.json').then(r => r.json()).catch(() => ({})).then(saved => {
    setMap(saved)
    const wanted = titles.filter(t => !saved[t])
    for (let i = 0; i < wanted.length; i += 40) {
      const part = wanted.slice(i, i + 40)
      const q = new URLSearchParams({ action: 'query', prop: 'pageimages', piprop: 'thumbnail', pithumbsize: 960, pilimit: 50, redirects: 1, format: 'json', origin: '*', titles: part.join('|') })
      fetch('https://en.wikipedia.org/w/api.php?' + q).then(r => r.json()).then(async ({ query }) => {
        const step = Object.fromEntries([...(query.normalized || []), ...(query.redirects || [])].map(x => [x.from, x.to]))
        const img = Object.fromEntries(Object.values(query.pages).map(p => [p.title, p.thumbnail?.source]))
        const found = part.map(t => { let k = t; for (let n = 0; n < 3 && step[k]; n++) k = step[k]; return [t, searchOnly.includes(t) ? undefined : img[k]] })
        setMap(m => ({ ...m, ...Object.fromEntries(found) }))
        for (const [t, src] of found) {
          if (src) continue
          const backup = await searchPhoto(t).catch(() => {})
          if (backup) setMap(m => ({ ...m, [t]: backup }))
        }
      }).catch(() => {})
    }
    })
  }, [])
  return map
}

function Photo({ title }) {
  const src = useContext(Photos)[title]
  return src ? <img src={src} alt={title} loading="lazy" onError={e => { const img = e.target; if (!img.dataset.retried) { img.dataset.retried = 1; setTimeout(() => { img.src = src }, 2000) } }} /> : <span className="noimg">{title}</span>
}

gsap.registerPlugin(ScrollTrigger)
const api = async (path, body) => {
  const r = await fetch('/api/' + path, { method: body ? 'POST' : 'GET', headers: { 'Content-Type': 'application/json', Authorization: load('token', '') }, body: body && JSON.stringify(body) })
  const data = await r.json().catch(() => ({ error: 'The server is not responding.' }))
  if (!r.ok) throw Error(data.error)
  return data
}

function Story({ d, close, add, children }) {
  const photos = useContext(Photos), box = useRef(), canvas = useRef()
  const [s, setS] = useState(0)
  useEffect(() => {
    const el = box.current, st = { p: 0 }, cl = gsap.utils.clamp, mix = gsap.utils.interpolate, PI = Math.PI
    const renderer = new THREE.WebGLRenderer({ canvas: canvas.current, alpha: true, antialias: true })
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(42, 1, 0.1, 100)
    const table = new THREE.Group(); table.position.y = -1.6
    const top = new THREE.Mesh(new THREE.CircleGeometry(8, 64), new THREE.MeshBasicMaterial({ map: makeTable() })); top.rotation.x = -PI / 2
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(3, 2.5, 0.3, 64), new THREE.MeshStandardMaterial({ color: '#f4efe6', roughness: 0.3 })); plate.position.y = 0.15
    const dishTex = photoTex(); if (photos[d.wiki]) dishTex.userData.load(photos[d.wiki])
    const food = new THREE.Mesh(new THREE.CircleGeometry(2.45, 64), new THREE.MeshBasicMaterial({ map: dishTex, transparent: true })); food.rotation.x = -PI / 2; food.position.y = 0.32
    table.add(top, plate, food)
    const parts = d.ing.map(g => {
      const t = photoTex(g.replace(/ (as food|\(.*\))/, ''), '#f2eee3'); if (photos[g]) t.userData.load(photos[g])
      return new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true }))
    })
    const light = new THREE.DirectionalLight('#fff', 2.5); light.position.set(4, 8, 5)
    scene.add(table, ...parts, light, new THREE.AmbientLight('#fff', 1.4))
    const lenis = new Lenis({ wrapper: el, content: el.firstChild })
    lenis.on('scroll', ScrollTrigger.update)
    const tween = gsap.to(st, { p: 1, ease: 'none', scrollTrigger: { scroller: el, trigger: el.firstChild, start: 'top top', end: 'bottom bottom', scrub: 0.6 }, onUpdate: () => setS(Math.min(3, Math.floor(st.p * 4))) })
    let mx = 0, size = {}
    const move = e => { mx = e.clientX / innerWidth - 0.5 }
    const tick = time => {
      lenis.raf(time * 1000)
      const w = el.clientWidth, h = el.clientHeight, p = st.p
      if (size.w !== w || size.h !== h) { size = { w, h }; renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix() }
      cam.position.set(mx * 2, w < h ? 13 : 9, w < h ? 17 : 12); cam.lookAt(0, -0.6, 0)
      table.rotation.y = p * PI * 2
      const spread = cl(0, 1, (p - 0.08) / 0.2), land = cl(0, 1, (p - 0.72) / 0.22)
      food.position.y = 0.32 + 3.4 * spread * (1 - land); food.material.opacity = 1 - 0.8 * spread * (1 - land)
      parts.forEach((m, i) => {
        const base = i / parts.length * PI * 2, a = base + p * 14, la = base - table.rotation.y
        m.position.set(mix(Math.cos(a) * 3.2, Math.cos(la) * 4.6, land), mix(0.3 + i * 0.8 + Math.sin(time * 2 + i) * 0.15, -0.6, land), mix(Math.sin(a) * 3.2, Math.sin(la) * 4.6, land))
        m.scale.set(0.01 + 1.7 * spread, 0.01 + 2.06 * spread, 1)
      })
      renderer.render(scene, cam)
    }
    gsap.ticker.add(tick); addEventListener('pointermove', move)
    const esc = e => e.key === 'Escape' && close()
    addEventListener('keydown', esc)
    return () => {
      gsap.ticker.remove(tick); tween.scrollTrigger.kill(); tween.kill(); lenis.destroy(); renderer.dispose()
      removeEventListener('pointermove', move); removeEventListener('keydown', esc)
    }
  }, [d, photos])
  const titles = [d.name, 'The ingredient ballet.', 'A little bit of everything.', 'Your table is waiting.']
  return <div className="story" ref={box} data-lenis-prevent role="dialog" aria-label={d.name}>
    <div className="track"><div className={'stage s' + s}>
      <canvas ref={canvas} />
      <button className="x" onClick={close}>Close</button>
      <h2 key={s}>{titles[s]}</h2>
      {s === 0 && <p className="hint">{d.desc} Scroll to explore.</p>}
      {s === 2 && <p className="hint">{d.ing.map(g => g.replace(/ (as food|\(.*\))/, '')).join(' · ')}</p>}
      {s === 3 && <div className="order"><span>₹{d.price}</span><button className="btn" onClick={() => add(d)}>Add to cart</button></div>}
    </div></div>
    <div className="page">{children}</div>
  </div>
}

function Reviews({ name, list, refresh }) {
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
      <button onClick={() => api('report/' + r.id, {}).then(() => setMsg('Reported.')).catch(x => setMsg(x.message))}>Report</button></article>)}
    <form onSubmit={submit}><select name="stars" aria-label="Rating">{[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} stars</option>)}</select>
      <input name="text" placeholder="Write a review" /><input name="photo" type="file" accept="image/png,image/jpeg,image/webp" /><button className="btn">Post review</button></form>
    <p role="status">{msg}</p></div>
}

function Checkout({ cart, setCart, user, setUser }) {
  const [form, setForm] = useState({ address: user?.addresses[0] || '', note: 'Leave at the door', method: 'cod', coupon: '' })
  const [q, setQ] = useState(null), [msg, setMsg] = useState(''), [done, setDone] = useState(null), [busy, setBusy] = useState(false), [fresh, setFresh] = useState('')
  const set = k => e => setForm({ ...form, [k]: e.target.value })
  const price = () => api('quote', { items: cart, coupon: form.coupon }).then(x => { setQ(x); setMsg('') }).catch(x => { setQ(null); setMsg(x.message) })
  useEffect(() => { if (user && cart.length) price() }, [cart, user])
  const finish = o => { setDone(o); setCart([]); api('me').then(setUser) }
  const place = async () => {
    setBusy(true)
    try {
      const { order, key } = await api('order', { items: cart, ...form })
      if (!key) return finish(order)
      if (!window.Razorpay) await new Promise((ok, no) => { const t = document.createElement('script'); t.src = 'https://checkout.razorpay.com/v1/checkout.js'; t.onload = ok; t.onerror = no; document.body.append(t) })
      new window.Razorpay({ key, order_id: order.rzp, name: 'Tastique', handler: r => api('verify', r).then(x => finish(x.order)).catch(x => setMsg(x.message)) }).open()
    } catch (x) { setMsg(x.message || 'Payment could not start.') } finally { setBusy(false) }
  }
  const invoice = () => {
    const text = ['Tastique receipt ' + done.id, done.date, done.address, '', ...done.lines.map(l => `${l.qty} x ${l.name}  Rs ${l.qty * l.price}`), '', `Subtotal ${done.sub}`, `Discount ${done.discount}`, `Tax ${done.tax}`, `Delivery ${done.delivery}`, `Total Rs ${done.total}`, done.method === 'cod' ? 'Pay on delivery' : 'Paid online'].join('\n')
    const link = document.createElement('a'); link.href = URL.createObjectURL(new Blob([text])); link.download = done.id + '.txt'; link.click()
  }
  if (!user) return <div className="auth"><h2>Log in to check out</h2><a className="btn" href="#login">Log in</a></div>
  if (done) return <div className="auth"><h2>Order confirmed</h2><p>{done.id}, total ₹{done.total}</p><button className="btn" onClick={invoice}>Download receipt</button></div>
  if (!cart.length) return <div className="auth"><h2>Your cart is empty</h2><a className="btn" href="#menu">See the menu</a></div>
  return <div className="auth"><h2>Checkout</h2>
    <select value={form.address} onChange={set('address')} aria-label="Delivery address"><option value="">Select an address</option>{user.addresses.map((x, i) => <option key={i}>{x}</option>)}</select>
    <input placeholder="New address" value={fresh} onChange={e => setFresh(e.target.value)} />
    <button onClick={() => api('address', { address: fresh }).then(u => { setUser(u); setForm({ ...form, address: fresh.trim().slice(0, 200) }); setFresh('') }).catch(x => setMsg(x.message))}>Save address</button>
    <select value={form.note} onChange={set('note')} aria-label="Delivery instructions">{['Leave at the door', 'Ring the bell', 'Call on arrival'].map(x => <option key={x}>{x}</option>)}</select>
    <select value={form.method} onChange={set('method')} aria-label="Payment method"><option value="cod">Cash on delivery</option><option value="online">UPI or card (Razorpay)</option></select>
    <input placeholder="Coupon: WELCOME, FESTIVE or BOGO" value={form.coupon} onChange={set('coupon')} /><button onClick={price}>Apply coupon</button>
    {q && <p>Subtotal ₹{q.sub}<br />Discount −₹{q.discount}<br />Tax ₹{q.tax}<br />Delivery ₹{q.delivery}<br /><b>Total ₹{q.total}</b></p>}
    <p role="alert">{msg}</p><button className="btn" disabled={busy || !q} onClick={place}>Place order</button></div>
}

function Card({ d, i, open }) {
  return <button className="card" style={{ '--d': (i % 8) * 60 + 'ms' }} onClick={() => open(d)}
    onMouseMove={e => { const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.transform = `perspective(700px) rotateY(${(e.clientX - r.left) / r.width * 8 - 4}deg) rotateX(${4 - (e.clientY - r.top) / r.height * 8}deg)` }}
    onMouseLeave={e => e.currentTarget.style.transform = ''}>
    <div className="pic"><Photo title={d.wiki} /></div>
    <h3>{d.name}</h3><p>{d.desc}</p>
    <footer><span><em className={d.veg ? 'dot' : 'dot red'} />{d.cuisine}</span><b>₹{d.price}</b></footer>
  </button>
}

function Auth({ signup, done }) {
  const [err, setErr] = useState('')
  const submit = e => {
    e.preventDefault()
    api(signup ? 'signup' : 'login', Object.fromEntries(new FormData(e.target)))
      .then(r => { localStorage.setItem('token', JSON.stringify(r.token)); done(r.user) }).catch(x => setErr(x.message))
  }
  return <form className="auth" onSubmit={submit}>
    <h2>{signup ? 'Create your account' : 'Welcome back'}</h2>
    {signup && <input name="name" placeholder="Your name" required />}
    <input name="email" type="email" placeholder="Email" required />
    <input name="password" type="password" placeholder="Password" minLength="6" required />
    <p role="alert">{err}</p>
    <button className="btn">{signup ? 'Sign up' : 'Log in'}</button>
    <a href={signup ? '#login' : '#signup'}>{signup ? 'I already have an account' : 'Create an account'}</a>
  </form>
}

let openDish = () => {}
let ratings = {}
let favs = [], toggleFav = () => {}
const DishCard = p => <div className="wrap"><Card {...p} open={openDish} /><button className="fav" aria-label={'Favourite ' + p.d.name} aria-pressed={favs.includes(p.d.name)} onClick={() => toggleFav(p.d.name)}>{favs.includes(p.d.name) ? '♥' : '♡'}</button>{ratings[p.d.name] && <small>★ {ratings[p.d.name].avg.toFixed(1)} ({ratings[p.d.name].n})</small>}</div>

function Grid({ title, items, courses }) {
  const [cuisine, setCuisine] = useState('All'), [course, setCourse] = useState('All'), [find, setFind] = useState(''), [diet, setDiet] = useState('All')
  const [max, setMax] = useState(5000), [min, setMin] = useState(0), [sort, setSort] = useState('')
  const sorters = { popular: (a, b) => (ratings[b.name]?.n || 0) - (ratings[a.name]?.n || 0), price: (a, b) => a.price - b.price, rating: (a, b) => (ratings[b.name]?.avg || 0) - (ratings[a.name]?.avg || 0) }
  const shown = items.filter(d => (diet === 'All' || diets[diet](d)) && (cuisine === 'All' || d.cuisine === cuisine) && (course === 'All' || d.course === course) && (d.name + ' ' + d.cuisine + ' Tastique').toLowerCase().includes(find.toLowerCase()) && d.price <= max && (ratings[d.name]?.avg || 0) >= min)
  if (sort) shown.sort(sorters[sort])
  const chips = (list, val, set) => <div className="chips">{['All', ...list].map(x => <button key={x} className={x === val ? 'on' : ''} onClick={() => set(x)}>{x}</button>)}</div>
  return <section className="page"><h2>{title}</h2>
    <input className="search" placeholder="Search dishes" value={find} onChange={e => setFind(e.target.value)} />
    {chips([...new Set(items.map(d => d.cuisine))], cuisine, setCuisine)}
    {courses !== false && chips(['Drinks', 'Appetisers', 'Entrée', 'Dessert'], course, setCourse)}
    {chips(Object.keys(diets).filter(k => items.some(diets[k])), diet, setDiet)}
    {(diet === 'Vegan' || diet === 'Gluten-free') && <p>Recipes vary. Confirm with our staff before ordering if you have an allergy or strict diet.</p>}
    <div className="chips"><select aria-label="Maximum price" onChange={e => setMax(+e.target.value)}><option value="5000">Any price</option><option value="300">Up to ₹300</option><option value="500">Up to ₹500</option></select>
      <select aria-label="Minimum rating" onChange={e => setMin(+e.target.value)}><option value="0">Any rating</option><option value="3">3★ and up</option><option value="4">4★ and up</option></select>
      <select aria-label="Sort" onChange={e => setSort(e.target.value)}><option value="">Sort: featured</option><option value="popular">Popularity</option><option value="price">Price: low to high</option><option value="rating">Customer rating</option></select></div>
    <div className="grid">{shown.map((d, i) => <DishCard key={d.name} d={d} i={i} />)}</div>
    {!shown.length && <p>No dishes match. Choose “All” or clear the search.</p>}
  </section>
}

export default function App() {
  const photos = usePhotos()
  const [page, setPage] = useState(location.hash.slice(1) || 'home')
  const [dish, setDish] = useState(null)
  const [cart, setCart] = useState(() => load('cart2', []))
  const [user, setUser] = useState(null)
  const [bag, setBag] = useState(false)
  const [reviews, setReviews] = useState([])
  const [liked, setLiked] = useState(() => load('favs', []))
  const refresh = () => api('reviews').then(setReviews).catch(() => {})
  useEffect(() => {
    refresh(); if (load('token', '')) api('me').then(setUser).catch(() => {})
    const lenis = new Lenis(); window.lenis = lenis
    lenis.on('scroll', ScrollTrigger.update)
    const raf = t => lenis.raf(t * 1000); gsap.ticker.add(raf); gsap.ticker.lagSmoothing(0)
    return () => { gsap.ticker.remove(raf); lenis.destroy() }
  }, [])
  ratings = {}
  reviews.forEach(r => { const x = ratings[r.dish] ||= { n: 0, avg: 0 }; x.avg = (x.avg * x.n + r.stars) / ++x.n })
  favs = liked
  toggleFav = n => setLiked(f => f.includes(n) ? f.filter(x => x !== n) : [...f, n])
  const addToCart = d => { setCart(c => c.some(x => x.name === d.name) ? c.map(x => x.name === d.name ? { ...x, qty: Math.min(20, x.qty + 1) } : x) : [...c, { name: d.name, price: d.price, qty: 1 }]); setBag(true) }
  const change = (n, by) => setCart(c => c.map(x => x.name === n ? { ...x, qty: Math.min(20, x.qty + by) } : x).filter(x => x.qty > 0))
  openDish = setDish
  useEffect(() => { const f = () => { setPage(location.hash.slice(1) || 'home'); scrollTo(0, 0) }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, [])
  useEffect(() => { localStorage.setItem('cart2', JSON.stringify(cart)); localStorage.setItem('favs', JSON.stringify(liked)) }, [cart, liked])
  const go = p => { location.hash = p }

  const pages = {
    home: <Home items={all} Card={DishCard} open={setDish} photos={photos} />,
    menu: <Grid title="The menu" items={all} />,
    veg: <Veg Grid={Grid} />,
    nonveg: <Nonveg Grid={Grid} />,
    desserts: <Grid title="Dessert menu" items={all.filter(d => d.course === 'Dessert')} courses={false} />,
    about: <Aboutus Photo={Photo}><Reviews name="Tastique" list={reviews} refresh={refresh} /></Aboutus>,
    favourites: <section className="page"><h2>Your favourites</h2><div className="grid">{all.filter(d => liked.includes(d.name)).map((d, i) => <div key={d.name}><DishCard d={d} i={i} /><button className="btn" onClick={() => addToCart(d)}>Reorder</button></div>)}</div>{!liked.length && <p>Tap the heart on any dish to save it here.</p>}</section>,
    checkout: <Checkout key={user?.name} cart={cart} setCart={setCart} user={user} setUser={setUser} />,
    login: <Auth key="in" done={n => { setUser(n); go('home') }} />,
    signup: <Auth key="up" signup done={n => { setUser(n); go('home') }} />,
  }
  const links = { home: 'Home', menu: 'Menu', veg: 'Veg', nonveg: 'Non-veg', desserts: 'Desserts', about: 'About us', favourites: 'Favourites' }

  return <Photos.Provider value={photos}>
    <header>
      <a className="logo" href="#home">Tastique</a>
      <nav>{Object.entries(links).map(([k, v]) => <a key={k} href={'#' + k} className={page === k ? 'on' : ''}>{v}</a>)}</nav>
      <div className="row">{user ? <button onClick={() => { localStorage.removeItem('token'); setUser(null) }}>Log out {user.name} ({user.points} pts)</button> : <><a href="#login">Log in</a><a href="#signup">Sign up</a></>}
        <button onClick={() => setBag(!bag)}>Cart ({cart.reduce((t, x) => t + x.qty, 0)})</button></div>
    </header>
    <main key={page}>{pages[page] || pages.home}</main>
    {bag && <aside data-lenis-prevent><h3>Your cart</h3>
      {cart.map(x => <p key={x.name}>{x.name}<span><button aria-label="Less" onClick={() => change(x.name, -1)}>−</button> {x.qty} <button aria-label="More" onClick={() => change(x.name, 1)}>+</button> ₹{x.price * x.qty} <button onClick={() => change(x.name, -x.qty)}>Remove</button></span></p>)}
      {cart.length ? <><b>Subtotal ₹{cart.reduce((t, x) => t + x.price * x.qty, 0)}</b><a className="btn" href="#checkout" onClick={() => setBag(false)}>Check out</a></> : <p>Your cart is empty.</p>}
      <button onClick={() => setBag(false)}>Close</button></aside>}
    {dish && <Story key={dish.name} d={dish} close={() => setDish(null)} add={d => { addToCart(d); setDish(null) }}><Reviews name={dish.name} list={reviews} refresh={refresh} /></Story>}
  </Photos.Provider>
}
