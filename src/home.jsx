import { useContext, useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { all } from './menu.js'
import { Photos } from './images.js'
import { DishCard } from './MenuPage.jsx'
gsap.registerPlugin(ScrollTrigger)

// Round photo on a canvas texture. Call tex.userData.load(url) once the photo link is known.
export function photoTex(label, ink = '#a24c2e', size = label ? 512 : 1024) {
  const k = size / 512, c = document.createElement('canvas'); c.width = size; c.height = (label ? 620 : 512) * k
  const g = c.getContext('2d'), tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8
  g.scale(k, k); g.imageSmoothingQuality = 'high'
  const draw = img => {
    g.clearRect(0, 0, 512, 620); g.save(); g.beginPath(); g.arc(256, 256, 252, 0, 7); g.clip()
    g.fillStyle = '#c9a58a'; g.fillRect(0, 0, 512, 512)
    if (img) { const m = Math.min(img.width, img.height); g.drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, 512, 512) }
    g.restore()
    if (label) { g.font = 'italic 72px Georgia'; g.textAlign = 'center'; g.lineWidth = 10; g.strokeStyle = 'rgba(20,12,8,.85)'; g.strokeText(label, 256, 594, 500); g.fillStyle = ink; g.fillText(label, 256, 594, 500) }
    tex.needsUpdate = true
  }
  draw()
  tex.userData.load = src => { const img = new Image(); img.crossOrigin = 'anonymous'; img.onload = () => draw(img); img.src = src }
  return tex
}

// Discs drawn on a canvas, so their edges stay smooth on every screen
function discTex(paint) {
  const c = document.createElement('canvas'); c.width = c.height = 1024
  const g = c.getContext('2d'); g.translate(512, 512); paint(g)
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8
  return tex
}
const plateTex = () => discTex(g => [['#f4efe6', 508], ['#e6ddcc', 452]].forEach(([color, r]) => { g.fillStyle = color; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill() }))
const shadowTex = () => discTex(g => {
  const s = g.createRadialGradient(0, 0, 330, 0, 0, 510)
  s.addColorStop(0, 'rgba(40,25,10,.32)'); s.addColorStop(0.45, 'rgba(40,25,10,.12)'); s.addColorStop(1, 'rgba(40,25,10,0)')
  g.fillStyle = s; g.fillRect(-512, -512, 1024, 1024)
})

// Linen tabletop with lettering round the edge
export function makeTable() {
  const c = document.createElement('canvas'); c.width = c.height = 2048
  const g = c.getContext('2d'); g.scale(2, 2)
  g.beginPath(); g.arc(512, 512, 510, 0, 7); g.clip()
  g.fillStyle = '#d8ccb6'; g.fillRect(0, 0, 1024, 1024)
  for (let i = 0; i < 3000; i++) {
    const x = Math.random() * 1024, y = Math.random() * 1024, v = i % 2
    g.strokeStyle = v ? 'rgba(120,100,70,.09)' : 'rgba(255,250,240,.12)'
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (v ? 0 : 14), y + (v ? 14 : 0)); g.stroke()
  }
  g.translate(512, 512); g.fillStyle = 'rgba(70,50,30,.45)'; g.font = '32px Georgia'; g.textAlign = 'center'
  const t = 'TASTIQUE · A TABLE FOR EVERYONE · '.repeat(3)
  for (let k = 0; k < t.length; k++) { g.save(); g.rotate(k / t.length * Math.PI * 2); g.translate(0, -440); g.fillText(t[k], 0, 0); g.restore() }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; tex.premultiplyAlpha = true
  return tex
}

const PICKS = ['Margherita Pizza', 'Butter Chicken', 'Tonkotsu Ramen', 'Cheeseburger', 'Chicken Tacos', 'Paella', 'Bibimbap (veg)', 'Crème Brûlée']
const BG = ['#2a120b', '#3a1a0c', '#10161d', '#2b1a10', '#2a1d0b', '#0f1f1c', '#241410', '#2a1c10']

export default function Home({ open }) {
  const photos = useContext(Photos)
  const picks = PICKS.map(n => all.find(i => i.name === n))
  const N = picks.length
  const track = useRef(), stage = useRef(), canvas = useRef(), tex = useRef({}), loaded = useRef({})
  const [i, setI] = useState(0)

  useEffect(() => {
    const el = stage.current, step = Math.PI * 2 / N, PHI = 2.0, RHO = 5.6, st = { f: 0 }
    const renderer = new THREE.WebGLRenderer({ canvas: canvas.current, alpha: true, antialias: true, powerPreference: 'high-performance' })
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 1, 0.1, 100)
    const table = new THREE.Group(), plates = []
    scene.add(table)
    table.add(new THREE.Mesh(new THREE.CircleGeometry(11, 192), new THREE.MeshBasicMaterial({ map: makeTable(), transparent: true, premultipliedAlpha: true })))
    // Everything lies flat on the table, so layers are painted in order instead of by depth (equal depths flicker)
    const flat = (r, map, layer) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map, transparent: true, depthTest: false, depthWrite: false })); m.renderOrder = layer; return m }
    const plateMap = plateTex(), shadowMap = shadowTex()
    const round = (r, key, layer, size) => {
      const t = photoTex(undefined, undefined, size); (tex.current[key] ||= []).push(t)
      return flat(r, t, layer)
    }
    picks.forEach((d, k) => {
      const a = PHI + k * step, ux = Math.cos(a), uy = Math.sin(a), g = new THREE.Group()
      g.position.set(ux * RHO, uy * RHO, 0.02)
      const shadow = flat(2.8, shadowMap, 1); shadow.position.x = 0.12; shadow.position.y = -0.18
      g.add(shadow, flat(2, plateMap, 2), round(1.65, d.wiki, 3))
      d.ing.slice(0, 3).forEach((ing, j) => {
        const m = round(0.5, ing, 4, 256)
        m.position.set(ux * 3.3 - uy * (j - 1) * 1.3, uy * 3.3 + ux * (j - 1) * 1.3, 0); g.add(m)
      })
      plates.push(g); table.add(g)
    })
    let size = {}, mx = 0, my = 0
    const tick = t => {
      // Rest while out of view or behind an open dish
      if (el.parentElement.getBoundingClientRect().bottom <= 0 || document.querySelector('.story')) return
      const w = el.clientWidth, h = el.clientHeight, wide = w > h
      if (size.w !== w || size.h !== h) {
        size = { w, h }; renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(w, h, false)
        cam.aspect = w / h; cam.updateProjectionMatrix()
      }
      cam.position.z = wide ? 14 : 22
      const F = wide ? [3.6, 0.2] : [0, -4.2]
      table.position.set(F[0] - RHO * Math.cos(PHI), F[1] - RHO * Math.sin(PHI), 0)
      table.rotation.set(my * 0.1, mx * 0.1, -st.f * step)
      plates.forEach((g, k) => { const near = 1 - Math.min(1, Math.abs(st.f - k)); g.scale.setScalar(1 + near * 0.12); g.rotation.z = Math.sin(t + k) * 0.04 * near })
      const k0 = Math.min(N - 2, Math.floor(st.f))
      el.style.setProperty('--bg', gsap.utils.interpolate(BG[k0], BG[k0 + 1], st.f - k0))
      renderer.render(scene, cam)
    }
    const move = e => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5 }
    gsap.ticker.add(tick); addEventListener('pointermove', move)
    const trig = ScrollTrigger.create({
      trigger: track.current, start: 'top top', end: 'bottom bottom',
      onUpdate: s => { const to = s.progress * (N - 1); gsap.to(st, { f: to, duration: 0.9, ease: 'power3.out', overwrite: true }); setI(Math.round(to)) },
    })
    return () => { gsap.ticker.remove(tick); removeEventListener('pointermove', move); trig.kill(); renderer.dispose() }
  }, [])

  useEffect(() => {
    Object.entries(tex.current).forEach(([k, list]) => {
      if (photos[k] && !loaded.current[k]) { loaded.current[k] = 1; list.forEach(t => t.userData.load(photos[k])) }
    })
  }, [photos])

  const jump = k => {
    const n = (k + N) % N, y = track.current.offsetTop + n / (N - 1) * (track.current.offsetHeight - innerHeight)
    window.lenis ? window.lenis.scrollTo(y) : scrollTo(0, y)
  }
  const d = picks[i], words = d.name.replace(/ \(.*\)/, '').split(' '), last = words.pop()
  return <>
    <section className="tt" ref={track} style={{ height: N * 100 + 'vh' }}>
      <div className="tstage" ref={stage}>
        <canvas ref={canvas} />
        <div className="tcopy" key={i}>
          <small>{`0${i + 1} / 0${N} — ${d.cuisine}`}</small>
          <h1>{words.join(' ')} <i>{last}</i></h1>
          <p>{d.desc}</p>
          <ul>{d.ing.slice(0, 4).map(x => <li key={x}>{x.replace(/ (as food|\(.*\))/, '')}</li>)}</ul>
          <div className="bar"><b>₹{d.price}</b><button className="btn btn-primary" onClick={() => open(d)}>View the dish →</button></div>
          <div className="bar"><button onClick={() => jump(i - 1)} aria-label="Previous dish">←</button><button onClick={() => jump(i + 1)} aria-label="Next dish">→</button></div>
        </div>
      </div>
    </section>
    <section className="page"><h2>Tonight’s favourites</h2><div className="grid">{picks.slice(0, 4).map((x, k) => <DishCard key={x.name} d={x} i={k} />)}</div></section>
  </>
}
