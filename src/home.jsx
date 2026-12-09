import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
gsap.registerPlugin(ScrollTrigger)

// Round photo on a canvas texture. Call tex.userData.load(url) once the photo link is known.
export function photoTex(label, ink = '#a24c2e') {
  const c = document.createElement('canvas'); c.width = 512; c.height = label ? 620 : 512
  const g = c.getContext('2d'), tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  const draw = img => {
    g.clearRect(0, 0, 512, c.height); g.save(); g.beginPath(); g.arc(256, 256, 252, 0, 7); g.clip()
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

// Linen tabletop with lettering round the edge
export function makeTable() {
  const c = document.createElement('canvas'); c.width = c.height = 1024
  const g = c.getContext('2d')
  g.fillStyle = '#d8ccb6'; g.fillRect(0, 0, 1024, 1024)
  for (let i = 0; i < 3000; i++) {
    const x = Math.random() * 1024, y = Math.random() * 1024, v = i % 2
    g.strokeStyle = v ? 'rgba(120,100,70,.09)' : 'rgba(255,250,240,.12)'
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (v ? 0 : 14), y + (v ? 14 : 0)); g.stroke()
  }
  g.translate(512, 512); g.fillStyle = 'rgba(70,50,30,.45)'; g.font = '32px Georgia'; g.textAlign = 'center'
  const t = 'TASTIQUE · A TABLE FOR EVERYONE · '.repeat(3)
  for (let k = 0; k < t.length; k++) { g.save(); g.rotate(k / t.length * Math.PI * 2); g.translate(0, -440); g.fillText(t[k], 0, 0); g.restore() }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4
  return tex
}

const PICKS = ['Margherita Pizza', 'Butter Chicken', 'Tonkotsu Ramen', 'Cheeseburger', 'Chicken Tacos', 'Paella', 'Bibimbap (veg)', 'Crème Brûlée']
const BG = ['#2a120b', '#3a1a0c', '#10161d', '#2b1a10', '#2a1d0b', '#0f1f1c', '#241410', '#2a1c10']

export default function Home({ items, Card, open, photos }) {
  const picks = PICKS.map(n => items.find(i => i.name === n))
  const N = picks.length
  const track = useRef(), stage = useRef(), canvas = useRef(), tex = useRef({}), loaded = useRef({})
  const [i, setI] = useState(0)

  useEffect(() => {
    const el = stage.current, step = Math.PI * 2 / N, PHI = 2.0, RHO = 5.6, st = { f: 0 }
    const renderer = new THREE.WebGLRenderer({ canvas: canvas.current, alpha: true, antialias: true })
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 1, 0.1, 100)
    const table = new THREE.Group(), plates = []
    scene.add(table)
    table.add(new THREE.Mesh(new THREE.CircleGeometry(11, 96), new THREE.MeshBasicMaterial({ map: makeTable() })))
    const disc = (r, color, z, opacity = 1) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 64), new THREE.MeshBasicMaterial({ color, transparent: true, opacity })); m.position.z = z; return m }
    const round = (r, key, z) => {
      const t = photoTex(); (tex.current[key] ||= []).push(t)
      const m = new THREE.Mesh(new THREE.CircleGeometry(r, 64), new THREE.MeshBasicMaterial({ map: t, transparent: true })); m.position.z = z; return m
    }
    picks.forEach((d, k) => {
      const a = PHI + k * step, ux = Math.cos(a), uy = Math.sin(a), g = new THREE.Group()
      g.position.set(ux * RHO, uy * RHO, 0.02)
      const shadow = disc(2.6, '#000', 0.01, 0.18); shadow.position.x = 0.12; shadow.position.y = -0.18
      g.add(shadow, disc(2.15, '#f4efe6', 0.02), disc(1.8, '#e6ddcc', 0.03), round(1.65, d.wiki, 0.04))
      d.ing.slice(0, 3).forEach((ing, j) => {
        const m = round(0.5, ing, 0.05)
        m.position.set(ux * 3.3 - uy * (j - 1) * 1.3, uy * 3.3 + ux * (j - 1) * 1.3, 0.05); g.add(m)
      })
      plates.push(g); table.add(g)
    })
    let size = {}, mx = 0, my = 0
    const tick = t => {
      const w = el.clientWidth, h = el.clientHeight, wide = w > h
      if (size.w !== w || size.h !== h) {
        size = { w, h }; renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(w, h, false)
        cam.aspect = w / h; cam.updateProjectionMatrix()
      }
      cam.position.z = wide ? 14 : 22
      const F = wide ? [3.6, 0.2] : [0, -2.4]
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
          <div className="row"><b>₹{d.price}</b><button className="btn" onClick={() => open(d)}>View the dish →</button></div>
          <div className="row"><button onClick={() => jump(i - 1)} aria-label="Previous dish">←</button><button onClick={() => jump(i + 1)} aria-label="Next dish">→</button></div>
        </div>
      </div>
    </section>
    <section className="page"><h2>Tonight’s favourites</h2><div className="grid">{picks.slice(0, 4).map((x, k) => <Card key={x.name} d={x} i={k} />)}</div></section>
  </>
}
