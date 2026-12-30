import { useContext, useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { photoTex, makeTable } from './home.jsx'
import { Photos } from './images.js'

export default function DishPage({ d, close, add, children }) {
  const photos = useContext(Photos), box = useRef(), canvas = useRef()
  const [s, setS] = useState(0)
  useEffect(() => {
    const el = box.current, st = { p: 0 }, cl = gsap.utils.clamp, mix = gsap.utils.interpolate, PI = Math.PI
    const renderer = new THREE.WebGLRenderer({ canvas: canvas.current, alpha: true, antialias: true, powerPreference: 'high-performance' })
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(42, 1, 1, 60)
    const table = new THREE.Group(); table.position.y = -1.6
    const top = new THREE.Mesh(new THREE.CircleGeometry(8, 160), new THREE.MeshBasicMaterial({ map: makeTable(), transparent: true, premultipliedAlpha: true })); top.rotation.x = -PI / 2
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(3, 2.5, 0.3, 160), new THREE.MeshStandardMaterial({ color: '#f4efe6', roughness: 0.3 })); plate.position.y = 0.15
    const dishTex = photoTex(); if (photos[d.wiki]) dishTex.userData.load(photos[d.wiki])
    const food = new THREE.Mesh(new THREE.CircleGeometry(2.45, 160), new THREE.MeshBasicMaterial({ map: dishTex, transparent: true })); food.rotation.x = -PI / 2; food.position.y = 0.32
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
      <button className="btn btn-light btn-sm x" onClick={close}>Close</button>
      <h2 key={s}>{titles[s]}</h2>
      {s === 0 && <p className="hint">{d.desc} Scroll to explore.</p>}
      {s === 2 && <p className="hint">{d.ing.map(g => g.replace(/ (as food|\(.*\))/, '')).join(' · ')}</p>}
      {s === 3 && <div className="order"><span>₹{d.price}</span><button className="btn btn-primary" onClick={() => add(d)}>Add to cart</button></div>}
    </div></div>
    <div className="page">{children}</div>
  </div>
}
