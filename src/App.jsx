import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import Aboutus from './Aboutus.jsx'
import Credits from './Credits.jsx'
import { api } from './api.js'
import { useAuth } from './AuthContext.jsx'
import AuthPage, { ConfirmEmail } from './AuthPage.jsx'
import Cart, { CartPanel } from './Cart.jsx'
import { addToCart } from './CartSlice.js'
import Contact from './Contact.jsx'
import Desserts from './Desserts.jsx'
import DishPage from './DishPage.jsx'
import Drinks from './Drinks.jsx'
import Home from './home.jsx'
import { all } from './menu.js'
import MenuPage, { DishCard, Menu } from './MenuPage.jsx'
import { toast, Toast } from './Modal.jsx'
import Nonveg from './Nonveg.jsx'
import Orders from './Orders.jsx'
import Reviews from './Reviews.jsx'
import Staff from './Staff.jsx'
import { load, save } from './storage.js'
import Track from './Track.jsx'
import Veg from './Veg.jsx'

gsap.registerPlugin(ScrollTrigger)

export default function App() {
  const [route, setRoute] = useState(location.hash.slice(1) || 'home')
  const [page, arg] = route.split('/')
  const [dish, setDish] = useState(null)
  const cart = useSelector(s => s.cart), dispatch = useDispatch()
  const { user, logout: leave } = useAuth()
  const [config, setConfig] = useState({ upi: '', online: false })
  const [bag, setBag] = useState(false), [nav, setNav] = useState(false)
  const [reviews, setReviews] = useState([])
  const [liked, setLiked] = useState(() => load('favs', []))
  const refresh = () => api('reviews').then(setReviews).catch(() => {})
  useEffect(() => {
    refresh(); api('config').then(setConfig).catch(() => {})
    const lenis = new Lenis(); window.lenis = lenis
    lenis.on('scroll', ScrollTrigger.update)
    const raf = t => lenis.raf(t * 1000); gsap.ticker.add(raf); gsap.ticker.lagSmoothing(0)
    return () => { gsap.ticker.remove(raf); lenis.destroy() }
  }, [])
  const ratings = {}
  reviews.forEach(r => { const x = ratings[r.dish] ||= { n: 0, avg: 0 }; x.avg = (x.avg * x.n + r.stars) / ++x.n })
  const toggleFav = n => setLiked(f => f.includes(n) ? f.filter(x => x !== n) : [...f, n])
  const add = d => {
    const full = cart.find(x => x.name === d.name)?.qty >= 20
    dispatch(addToCart(d)); setBag(true); toast(full ? '20 is the most you can order of one dish.' : `${d.name} added to your cart.`)
  }
  const logout = () => { leave(); toast('You are logged out.'); go('home') }
  const entered = u => { go(u.needsCode ? 'confirm' : cart.length ? 'checkout' : 'home') }
  useEffect(() => { const f = () => { setRoute(location.hash.slice(1) || 'home'); setNav(false); scrollTo(0, 0) }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, [])
  useEffect(() => save('favs', liked), [liked])
  const go = p => { location.hash = p }

  const pages = {
    home: <Home open={setDish} />,
    menu: <MenuPage title="The menu" items={all} />,
    veg: <Veg />,
    nonveg: <Nonveg />,
    desserts: <Desserts />,
    drinks: <Drinks />,
    contact: <Contact key={user?.email} />,
    orders: <Orders />,
    track: <Track id={arg} />,
    confirm: <ConfirmEmail />,
    staff: <Staff />,
    about: <Aboutus><Reviews name="Tastique" list={reviews} refresh={refresh} /></Aboutus>,
    credits: <Credits />,
    favourites: <section className="page"><h2>Your favourites</h2><div className="grid">{all.filter(d => liked.includes(d.name)).map((d, i) => <div key={d.name}><DishCard d={d} i={i} /><button className="btn btn-primary" onClick={() => add(d)}>Reorder</button></div>)}</div>{!liked.length && <p>Tap the heart on any dish to save it here.</p>}</section>,
    checkout: <Cart key={user?.email} config={config} />,
    login: <AuthPage key="in" done={entered} />,
    signup: <AuthPage key="up" signup done={entered} />,
  }
  const links = { home: 'Home', menu: 'Menu', veg: 'Veg', nonveg: 'Non-veg', desserts: 'Desserts', drinks: 'Drinks', favourites: 'Favourites', about: 'About us', contact: 'Contact us' }

  return <Menu.Provider value={{ open: setDish, ratings, favs: liked, toggleFav }}>
    <header className="site navbar navbar-expand-xl sticky-top">
      <a className="logo navbar-brand" href="#home">Tastique</a>
      <button className="btn btn-outline-dark rounded-pill order-xl-last ms-auto ms-xl-3" onClick={() => setBag(!bag)}>Cart ({cart.reduce((t, x) => t + x.qty, 0)})</button>
      <button className="navbar-toggler" aria-label="Menu" aria-expanded={nav} aria-controls="site-nav" onClick={() => setNav(!nav)}><span className="navbar-toggler-icon" /></button>
      <div id="site-nav" className={'collapse navbar-collapse' + (nav ? ' show' : '')}>
        <nav className="navbar-nav mx-auto">{Object.entries(links).map(([k, v]) => <a key={k} href={'#' + k} className={'nav-link' + (page === k ? ' active' : '')} aria-current={page === k ? 'page' : undefined}>{v}</a>)}</nav>
        <div className="navbar-nav align-items-xl-center">{user ? <><span className="navbar-text">{user.name.split(' ')[0]} ({user.points} pts)</span><a className="nav-link" href="#orders">My orders</a><button className="nav-link text-start" onClick={logout}>Log out</button></> : <><a className="nav-link" href="#login">Log in</a><a className="nav-link" href="#signup">Sign up</a></>}</div>
      </div>
    </header>
    {user?.needsCode && page !== 'confirm' && <p className="notice">Please confirm your email. <a className="link" href="#confirm">Enter the code</a></p>}
    <main key={route}>{pages[page] || pages.home}</main>
    {bag && <CartPanel close={() => setBag(false)} />}
    <footer className="foot"><b className="logo">Tastique</b><small>A table for everyone</small><nav><a href="#menu">Menu</a><a href="#track">Track order</a><a href="#about">About us</a><a href="#contact">Contact us</a><a href="#credits">Photo credits</a></nav></footer>
    <Toast />
    {dish && <DishPage key={dish.name} d={dish} close={() => setDish(null)} add={d => { add(d); setDish(null) }}><Reviews name={dish.name} list={reviews} refresh={refresh} /></DishPage>}
  </Menu.Provider>
}
