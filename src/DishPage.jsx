import { useContext, useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { hasModel, lightScene, loadDish } from './photoModel.js'
import { contactShadow, photoTex, tableTop } from './home.jsx'
import { Photos } from './images.js'
import { rupees } from './menu.js'

export default function DishPage({ d, close, add, children }) {
  const photos = useContext(Photos), box = useRef(), canvas = useRef()
  const [s, setS] = useState(0)
  useEffect(() => {
    const el = box.current, st = { p: 0 }, cl = gsap.utils.clamp, mix = gsap.utils.interpolate, PI = Math.PI
    const renderer = new THREE.WebGLRenderer({ canvas: canvas.current, alpha: true, antialias: true, powerPreference: 'high-performance' })
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(42, 1, 1, 60)
    const table = new THREE.Group(); table.position.y = -1.6
    const top = tableTop(8), shadow = contactShadow(3.7); shadow.position.z = 0.02; top.add(shadow); top.rotation.x = -PI / 2; table.add(top)
    lightScene(renderer, scene, { area: 6 })
    // Dishes without a 3D model yet show their photo on a plate
    const model = hasModel(d.name) && new THREE.Group(); let gone = false
    if (model) loadDish(d.name).then(m => { if (!gone) { model.add(m); model.userData.size = m.userData.size } }).catch(() => {})
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(3, 2.5, 0.3, 160), new THREE.MeshStandardMaterial({ color: '#f4efe6', roughness: 0.3 })); plate.position.y = 0.15
    const dishTex = photoTex(); if (photos[d.name]) dishTex.userData.load(photos[d.name])
    const food = new THREE.Mesh(new THREE.CircleGeometry(2.45, 160), new THREE.MeshBasicMaterial({ map: dishTex, transparent: true, toneMapped: false })); food.rotation.x = -PI / 2; food.position.y = 0.32
    table.add(...model ? [model] : [plate, food])
    const parts = d.ing.map(g => {
      const t = photoTex(g.replace(/ (as food|\(.*\))/, ''), '#f2eee3'); if (photos[g]) t.userData.load(photos[g])
      return new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false }))
    })
    parts.forEach(m => { m.renderOrder = 3 }); scene.add(table, ...parts)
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
      const fit = w < h ? 0.8 : 1 // smaller on phones, so the ingredients show
      if (model) { model.scale.setScalar(1.15 * fit); shadow.scale.setScalar(1.15 * fit * (model.userData.size ?? 1)); table.rotation.y = p * PI * 2; model.rotation.y = Math.sin(p * PI * 2) * 0.9 + mx * 0.5 - table.rotation.y; model.position.y = 0.7 * spread * (1 - land); shadow.material.opacity = 1 - 0.45 * spread * (1 - land) }
      food.position.y = 0.32 + 3.4 * spread * (1 - land); food.material.opacity = 1 - 0.8 * spread * (1 - land)
      // Ingredients circle the dish, then settle around it with the front left clear
      const tall = w < h, rx = tall ? 3.2 : 5.3, rz = tall ? 5 : 4.2, big = (tall ? 1.25 : 1.6) * spread + 0.01
      parts.forEach((m, i) => {
        const a = (i + 0.5) / parts.length * PI * 2 + PI / 2 + p * 4 * PI * (1 - land) + 4 * PI * land
        m.position.set(Math.cos(a) * rx, mix(0.5 + (i % 2) * 0.4 + Math.min(0, Math.sin(a)) * 1.1 + Math.sin(time * 2 + i) * 0.12, -0.5 + Math.max(0, -Math.sin(a)) * 0.9, land), Math.sin(a) * rz)
        m.scale.set(big, big * 1.21, 1)
      })
      renderer.render(scene, cam)
    }
    gsap.ticker.add(tick); addEventListener('pointermove', move)
    const esc = e => e.key === 'Escape' && close()
    addEventListener('keydown', esc)
    return () => {
      gone = true; gsap.ticker.remove(tick); tween.scrollTrigger.kill(); tween.kill(); lenis.destroy(); renderer.dispose()
      removeEventListener('pointermove', move); removeEventListener('keydown', esc)
    }
  }, [d, photos])
  const titles = [d.name, 'The ingredient ballet.', 'A little bit of everything.', 'Your table is waiting.']
  return <div className="story" ref={box} data-lenis-prevent role="dialog" aria-label={d.name}>
    <div className="track"><div className={'stage s' + s}>
      <canvas ref={canvas} />
      <button className="btn btn-light btn-sm x" onClick={close}>Close</button>
      <h2 key={s}>{titles[s]}</h2>
      {s === 0 && <p className="hint">{d.desc} Scroll to explore.</p>}
      {s === 2 && <p className="hint">{d.ing.map(g => g.replace(/ (as food|\(.*\))/, '')).join(' · ')}</p>}
      {s === 3 && <div className="order"><span>{rupees(d.price)}</span><button className="btn btn-primary" onClick={() => add(d)}>Add to cart</button></div>}
    </div></div>
    <div className="page">{children}</div>
  </div>
}
