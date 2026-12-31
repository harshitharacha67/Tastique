import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { all, rupees } from './menu.js'
import { lightScene, loadDish } from './photoModel.js'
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

// Soft shade where a dish meets the table
export function contactShadow(r) {
  const c = document.createElement('canvas'); c.width = c.height = 256
  const g = c.getContext('2d'), s = g.createRadialGradient(128, 128, 60, 128, 128, 128)
  s.addColorStop(0, 'rgba(45,28,12,.55)'); s.addColorStop(0.5, 'rgba(45,28,12,.26)'); s.addColorStop(1, 'rgba(45,28,12,0)')
  g.fillStyle = s; g.fillRect(0, 0, 256, 256)
  const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, toneMapped: false }))
  m.renderOrder = 2; return m
}
// The round table, plus a clear layer above it that catches shadows
export function tableTop(r) {
  const g = new THREE.Group(), disc = new THREE.CircleGeometry(r, 192)
  const cloth = new THREE.Mesh(disc, new THREE.MeshBasicMaterial({ map: makeTable(), transparent: true, premultipliedAlpha: true, toneMapped: false }))
  const shade = new THREE.Mesh(disc, new THREE.ShadowMaterial({ opacity: 0.22, color: '#2d1c0c', depthWrite: false })); shade.position.z = 0.01; shade.receiveShadow = true; shade.renderOrder = 1
  g.add(cloth, shade); return g
}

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
  const picks = PICKS.map(n => all.find(i => i.name === n))
  const N = picks.length, track = useRef(), stage = useRef(), canvas = useRef(), spin = useRef()
  const [i, setI] = useState(0)

  useEffect(() => {
    // The table has no first or last dish: f counts turns of one dish, up is clockwise and down is anticlockwise
    const el = stage.current, step = Math.PI * 2 / N, PHI = 2.0, RHO = 5.6, TILT = -0.62
    let scrolled = 0, turned = 0, f = 0
    const target = () => scrolled + turned, wrap = k => ((k % N) + N) % N, show = () => setI(wrap(Math.round(target())))
    const turnTo = t => { turned = t - scrolled; show() }
    spin.current = by => turnTo(Math.round(target()) + by)

    const renderer = new THREE.WebGLRenderer({ canvas: canvas.current, alpha: true, antialias: true, powerPreference: 'high-performance' })
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 1, 1, 60), table = new THREE.Group()
    const sun = lightScene(renderer, scene, { area: 9.5, from: [-4, 10, 11] })
    table.add(tableTop(11)); scene.add(table)
    const plates = picks.map((d, k) => {
      const a = PHI + k * step, g = new THREE.Group()
      g.position.set(Math.cos(a) * RHO, Math.sin(a) * RHO, 0.02); g.rotation.z = k * step; table.add(g); return g
    })
    // Dishes are built one at a time, nearest first, so the page never freezes
    let timer, gone = false, dirty = true
    const queue = picks.map((_, k) => k).sort((a, b) => Math.min(a, N - a) - Math.min(b, N - b))
    const next = async () => {
      const k = queue.shift(); if (k === undefined) return
      const dish = await loadDish(PICKS[k]).catch(() => null); if (gone) return; if (!dish) return next()
      const shadow = contactShadow(3.7); dish.rotation.x = Math.PI / 2; dish.scale.setScalar(0.57); shadow.scale.setScalar(0.57 * dish.userData.size)
      plates[k].add(shadow, dish); gsap.from(plates[k].position, { z: 1.2, duration: 0.8, ease: 'power3.out', onUpdate: () => { dirty = true } })
      timer = setTimeout(next, 80)
    }
    timer = setTimeout(next, 30)

    let size = {}, mx = 0, my = 0, px = 0, py = 0, last = 0
    const spot = new THREE.Vector3(), tilt = new THREE.Euler()
    const tick = t => {
      // Rest while out of view or behind an open dish
      if (el.parentElement.getBoundingClientRect().bottom <= 0 || document.querySelector('.story')) return
      const w = el.clientWidth, h = el.clientHeight, wide = w > h, ease = 1 - Math.exp(-Math.min(0.1, t - last) * 5.5); last = t
      if (size.w !== w || size.h !== h) {
        size = { w, h }; renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(w, h, false)
        cam.aspect = w / h; cam.updateProjectionMatrix(); dirty = true
      }
      const gap = target() - f
      if (Math.abs(gap) > 0.0005 || Math.abs(mx - px) + Math.abs(my - py) > 0.0005) dirty = true
      if (!dirty) return
      dirty = false; f += gap * ease; px += (mx - px) * ease; py += (my - py) * ease
      cam.position.z = wide ? 14 : 23
      const F = wide ? [3.8, -0.2] : [0, -4]
      tilt.set(TILT + py * 0.08, px * 0.1, 0)
      spot.set(Math.cos(PHI) * RHO, Math.sin(PHI) * RHO, 0).applyEuler(tilt)
      table.position.set(F[0] - spot.x, F[1] - spot.y, -spot.z); table.rotation.set(tilt.x, tilt.y, -f * step)
      sun.target.position.set(F[0], F[1], 0); sun.position.set(F[0] - 4, F[1] + 10, 11)
      plates.forEach((g, k) => { const away = Math.abs(wrap(f - k + N / 2) - N / 2); g.visible = away < 2.7; g.scale.setScalar(1 + Math.max(0, 1 - away) * 0.14) })
      const k0 = Math.floor(f)
      el.style.setProperty('--bg', gsap.utils.interpolate(BG[wrap(k0)], BG[wrap(k0 + 1)], f - k0))
      renderer.render(scene, cam)
    }
    const move = e => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5 }
    // Drag or swipe the table either way; it settles on the nearest dish
    const cv = canvas.current; let grab = null
    const down = e => { if (e.button) return; grab = { x: e.clientX, from: target(), v: 0, at: e.clientX }; cv.setPointerCapture(e.pointerId) }
    const drag = e => { if (!grab) return; grab.v = grab.v * 0.6 + (e.clientX - grab.at) * 0.4; grab.at = e.clientX; turnTo(grab.from + (e.clientX - grab.x) / Math.min(330, innerWidth * 0.6)) }
    const drop = () => { if (!grab) return; const flick = Math.max(-0.4, Math.min(0.4, grab.v / 30)); grab = null; turnTo(Math.round(target() + flick)) }
    const drags = { pointerdown: down, pointermove: drag, pointerup: drop, pointercancel: drop }
    Object.entries(drags).forEach(([k, fn]) => cv.addEventListener(k, fn))
    gsap.ticker.add(tick); addEventListener('pointermove', move)
    const trig = ScrollTrigger.create({
      trigger: track.current, start: 'top top', end: 'bottom bottom',
      onUpdate: s => { scrolled = s.progress * (N - 1); show() },
    })
    return () => { gone = true; clearTimeout(timer); gsap.ticker.remove(tick); removeEventListener('pointermove', move); Object.entries(drags).forEach(([k, fn]) => cv.removeEventListener(k, fn)); trig.kill(); renderer.dispose() }
  }, [])

  const d = picks[i], words = d.name.replace(/ \(.*\)/, '').split(' '), last = words.pop()
  return <>
    <section className="tt" ref={track} style={{ height: N * 100 + 'vh' }}>
      <div className="tstage" ref={stage}>
        <canvas ref={canvas} aria-label={`${d.name} on the table`} role="img" />
        <div className="tcopy" key={i}>
          <small>{`0${i + 1} / 0${N} — ${d.cuisine}`}</small>
          <h1>{words.join(' ')} <i>{last}</i></h1>
          <p>{d.desc}</p>
          <ul>{d.ing.slice(0, 4).map(x => <li key={x}>{x.replace(/ (as food|\(.*\))/, '')}</li>)}</ul>
          <div className="bar"><b>{rupees(d.price)}</b><button className="btn btn-primary" onClick={() => open(d)}>View the dish →</button></div>
          <div className="bar"><button onClick={() => spin.current(-1)} aria-label="Previous dish">←</button><button onClick={() => spin.current(1)} aria-label="Next dish">→</button><span>Drag the table to turn it</span></div>
        </div>
      </div>
    </section>
    <section className="page"><h2>Tonight’s favourites</h2><div className="grid">{picks.slice(0, 4).map((x, k) => <DishCard key={x.name} d={x} i={k} />)}</div></section>
  </>
}
