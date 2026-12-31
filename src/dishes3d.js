// The dishes themselves, each built from the pieces in dish3d.js
import * as THREE from 'three'
import { TAU, at, ball, bowl, citrus, fbm, herbs, inDisc, leaf, lump, mat, mergeGeometries, mix, noise, plate, puck, reseed, rnd, scatter, sculpt, solid, sprig, step, surface, tube, turned } from './dish3d.js'

const { sin, cos, abs, min, max, hypot, atan2, sqrt, exp, PI } = Math
const group = (...parts) => { const g = new THREE.Group(); if (parts.length) g.add(...parts); return g }
const white = o => mat({ color: '#fff', ...o })

function cremeBrulee() {
  const R = 2.12, bite = [1.0, 0.95]
  const hole = (x, z) => hypot(x - bite[0], (z - bite[1]) * 1.15) - 0.72 - (fbm(x * 2.4, z * 2.4, 4) - 0.5) * 0.7
  const flute = p => { const q = hypot(p.x, p.z), a = atan2(p.z, p.x), k = 1 + 0.02 * abs(cos(a * 16)) * step(0.1, 0.35, p.y) * step(2.1, 2.2, q); p.x *= k; p.z *= k }
  const dish = turned([[0, 0.04], [2.0, 0.04], [2.08, 0], [2.2, 0.08], [2.36, 0.8], [2.42, 0.98], [2.38, 1.04], [2.28, 1.02], [2.2, 0.9], [2.1, 0.3], [0, 0.2]], () => '#f7f4ee', { roughness: 0.18, clearcoat: 0.8, clearcoatRoughness: 0.08, spokes: 256 }, flute)
  const top = surface(2.24, {
    size: 800, rings: 90, spokes: 220, bump: 2.2, clearcoat: 0.7, clearcoatRoughness: 0.12,
    height: (x, z) => { const q = hypot(x, z), h = hole(x, z); return 0.86 + 0.02 * (fbm(x * 3, z * 3) - 0.5) + 0.04 * step(1.95, R + 0.1, q) - (1 - step(-0.12, 0.02, h)) * (0.24 + 0.14 * fbm(x * 4, z * 4, 2)) },
    paint: (x, z) => {
      const h = hole(x, z), q = hypot(x, z), f = fbm(x * 9, z * 9, 7)
      if (h < -0.05) return [mix('#fbe3a0', '#efc566', fbm(x * 5, z * 5, 3) * 1.1 - 0.1 + 0.5 * step(-0.25, -0.05, h)), 0.42, f]
      if (h < 0.03) return ['#7a3d10', 0.3, 0.7]
      const n = fbm(x * 1.5, z * 1.5, 1), m = fbm(x * 5, z * 5, 9), spot = step(0.52, 0.72, n * 0.55 + m * 0.5 + 0.07 * step(1.5, 2.1, q))
      let c = mix('#e8a840', '#b4611c', step(0.3, 0.65, m)); c = mix(c, '#4a1c08', spot * 0.95)
      const crack = abs(noise(x * 1.6 + 5, z * 1.6 + 2) - 0.5) + (h > 0.8 ? 1 : 0)
      if (crack < 0.012) c = mix(c, '#3a1505', 0.7)
      return [c, 0.16 + 0.22 * f, 0.35 * m + 0.65 * f - (crack < 0.012 ? 0.4 : 0)]
    },
  })
  const crumbs = scatter(ball(1), white({ roughness: 0.2, clearcoat: 0.8 }), 12, o => { const a = rnd(0, TAU), q = rnd(0.62, 0.85); o.position.set(bite[0] + cos(a) * q, 0.9, bite[1] + sin(a) * q); o.rotation.set(rnd(0, 6), rnd(0, 6), 0); o.scale.set(rnd(0.05, 0.12), 0.03, rnd(0.04, 0.09)); return mix('#d98a2a', '#6b2f0d', rnd()) })
  const mint = at(sprig(5, 0.72, 0.42, '#4c9a34', { cup: 0.3, jag: 0.06, droop: 0.35 }), -0.45, 0.93, -0.35, 0, 0.4)
  const berry = (x, z, s) => { const g = scatter(new THREE.SphereGeometry(1, 12, 10), white({ roughness: 0.32, clearcoat: 0.35 }), 46, (o, i) => { const y = 1 - (i + 0.5) / 46 * 1.75, r = sqrt(1 - y * y), a = i * 2.4; o.position.set(cos(a) * r * 0.24, y * 0.27, sin(a) * r * 0.24); o.scale.setScalar(0.068); return mix('#c3173a', '#8e0c26', rnd()) }); return at(g, x, 1.1, z, 0.3, 0, 0.4, s) }
  return group(plate(), at(group(dish, top, crumbs, mint, berry(-0.95, -0.85, 1), berry(-1.2, -0.28, 0.92)), 0, 0.1, 0))
}

function pizza() {
  const R = 2.68, spots = Array.from({ length: 13 }, (_, i) => i < 4 ? [cos(i * 1.57 + 0.5) * 0.75, sin(i * 1.57 + 0.5) * 0.75, rnd(0.42, 0.58)] : [cos(i * 0.7 + 0.2) * rnd(1.55, 1.85), sin(i * 0.7 + 0.2) * rnd(1.55, 1.85), rnd(0.36, 0.52)])
  const cheese = (x, z) => { let m = 0; for (const [a, b, r] of spots) m = max(m, 1 - hypot(x - a, z - b) / r); return m + (fbm(x * 2.6, z * 2.6, 5) - 0.5) * 0.75 }
  const rim = (x, z) => { const t = hypot(x, z) / R, a = atan2(z, x); return exp(-Math.pow((t - 0.9) / (0.082 + 0.014 * noise(cos(a) * 3, sin(a) * 3, 8)), 2)) }
  const puff = (x, z) => { const a = atan2(z, x); return 0.62 + 0.75 * fbm(cos(a) * 3.4, sin(a) * 3.4, 2, 3) }
  const top = surface(R, {
    size: 960, rings: 110, spokes: 260, bump: 2.6,
    edge: t => 0.985 + 0.045 * (fbm(cos(t) * 2, sin(t) * 2, 6) - 0.5) * 2,
    height: (x, z) => { const t = hypot(x, z) / R; return 0.16 + rim(x, z) * 0.33 * puff(x, z) + step(0, 0.35, cheese(x, z)) * (t < 0.84 ? 0.075 : 0) + 0.03 * (fbm(x * 4, z * 4, 1) - 0.5) - step(0.93, 1.04, t) * 0.3 },
    paint: (x, z) => {
      const t = hypot(x, z) / R, n = fbm(x * 2, z * 2, 3), f = fbm(x * 11, z * 11, 4), edge = step(0.8, 0.845, t + (n - 0.5) * 0.09)
      let c = mix('#c4290f', '#8f1405', n * 1.5 - 0.35), rough = 0.3 + f * 0.2, b = f
      c = mix(c, '#e2601c', step(0.6, 0.75, fbm(x * 5, z * 5, 12)) * 0.6)
      const m = step(0.02, 0.2, cheese(x, z)) * (1 - edge)
      if (m) { c = mix(c, mix('#fdf6e2', '#f3d698', step(0.35, 0.7, n) * 0.8), m); c = mix(c, '#b8651f', step(0.66, 0.78, fbm(x * 4, z * 4, 20)) * m * 0.8); rough = 0.28; b = 0.5 + 0.3 * f }
      if (edge) {
        let d = mix('#e9bd7c', '#c5813a', step(0.35, 0.7, fbm(x * 3, z * 3, 30))); d = mix(d, '#8e4a1a', step(0.94, 1, t) * 0.6)
        d = mix(d, '#26130a', step(0.6, 0.72, fbm(x * 3.4, z * 3.4, 41)) * 0.92); c = mix(c, d, edge); rough = 0.62 + 0.2 * f
      }
      return [c, rough, b]
    },
  })
  const basil = [[0.1, 0.1, 0.2], [-1.15, 0.6, 2.2], [0.95, -1.15, 4.1], [1.35, 0.95, 1.2], [-0.6, -1.35, 5.3], [-0.3, 1.5, 3.2]].map(([x, z, a], i) => at(leaf(0.98 - (i % 3) * 0.14, 0.72, '#347a22', { cup: 0.2, droop: 0.2, wave: 0.012, seg: 26, vein: '#7fae50' }), x - sin(a) * 0.4, 0.3, z - cos(a) * 0.4, 0, a))
  return group(plate('#e9e4d9'), at(top, 0, 0.16, 0), at(group(...basil), 0, 0.17, 0))
}

function butterChicken() {
  const Y = 1.02, swirl = (x, z) => { const q = hypot(x, z), a = atan2(z, x) / TAU, k = ((q * 1.25 - a + (fbm(x * 1.4, z * 1.4, 3) - 0.5) * 0.35) % 1 + 1) % 1; return (1 - step(0.06, 0.13, abs(k - 0.5))) * step(0.15, 0.4, q) * (1 - step(1.75, 2.05, q)) }
  const pieces = [[-0.9, -0.75, 0.62], [0.55, -1.0, 0.6], [1.25, 0.1, 0.58], [0.45, 0.95, 0.64], [-0.75, 0.85, 0.55], [-1.5, 0.15, 0.48], [0.02, -0.08, 0.56], [-0.15, -1.7, 0.42], [1.35, 1.1, 0.42]]
  const gravy = surface(2.36, {
    size: 800, bump: 1.4, clearcoat: 0.55, clearcoatRoughness: 0.18,
    height: (x, z) => { let h = Y + 0.05 * (fbm(x * 2, z * 2, 3) - 0.5) + 0.02 * swirl(x, z); for (const [a, b, r] of pieces) h += 0.1 * exp(-Math.pow(hypot(x - a, z - b) / r / 0.95, 4)); return h + 0.05 * step(2.15, 2.36, hypot(x, z)) },
    paint: (x, z) => { const n = fbm(x * 2, z * 2, 1), f = fbm(x * 12, z * 12, 2); let c = mix('#e8781f', '#c44c10', n * 1.5 - 0.25); c = mix(c, '#f3902f', step(0.6, 0.74, fbm(x * 6, z * 6, 9)) * 0.6); c = mix(c, '#8a2706', step(0.66, 0.74, f) * 0.6); const s = swirl(x, z); return [mix(c, '#fff3dc', s * 0.92), 0.26 + 0.12 * f, 0.4 * n + 0.6 * f * (1 - s)] },
  })
  const meat = pieces.map(([x, z, r], i) => at(lump([r, r * 0.62, r * 0.8], p => { const n = fbm(p.x * 3 + i, p.y * 3, p.z * 3), up = step(0.05, 0.4, p.y); return mix(mix('#b94c18', '#dd7a30', n * 1.4 - 0.2), '#4e1a08', step(0.56, 0.7, fbm(p.x * 5 + i, p.y * 5, p.z * 5)) * up * 0.85) }, { rough: 0.42, freq: 2, detail: 22, roughness: 0.34, clearcoat: 0.5, clearcoatRoughness: 0.25 }), x, Y + 0.12, z, rnd(-0.2, 0.2), rnd(0, TAU), rnd(-0.2, 0.2)))
  const green = herbs(16, 0.17, () => { const [x, z] = inDisc(1.6); let y = Y + 0.12; for (const [a, b, r] of pieces) if (hypot(x - a, z - b) < r * 0.7) y = Y + 0.17 + r * 0.6; return [x, y, z] })
  const pot = bowl(2.62, 1.42, p => mix('#c98050', '#a65b31', noise(p.x * 7, p.y * 7, p.z * 7)), '#d9b48a', { metalness: 0.9, roughness: 0.3, clearcoat: 0 })
  return group(plate(), at(group(pot, gravy, ...meat, green), 0, 0.1, 0))
}

function ramen() {
  const Y = 1.28, R = 2.62
  const broth = surface(R, {
    size: 768, bump: 0.7, clearcoat: 1, clearcoatRoughness: 0.05,
    height: (x, z) => Y + 0.012 * (fbm(x * 2, z * 2) - 0.5) + 0.05 * step(R - 0.15, R, hypot(x, z)),
    paint: (x, z) => {
      let c = mix('#ecd09a', '#d6a762', fbm(x * 1.5, z * 1.5, 2) * 1.4 - 0.2), b = 0.5
      for (const k of [2.2, 4.5]) { const X = Math.floor(x * k), Z = Math.floor(z * k), n = noise(X + 0.01, Z + 0.01, k); if (n > 0.45) { const d = hypot(x * k - X - 0.5, z * k - Z - 0.5) / (0.18 + 0.25 * n); if (d < 1) { c = mix(c, '#d18a26', 0.28 + 0.4 * step(0.75, 0.95, d)); b += 0.25 * (1 - d) } } }
      return [c, 0.2, b]
    },
  })
  const strands = Array.from({ length: 80 }, (_, i) => {
    const a = 0.5 + rnd(-0.35, 0.35), off = rnd(-1.5, 1.5), half = sqrt(max(0.4, 2.35 * 2.35 - off * off)), ph = rnd(0, 6), pts = []
    for (let k = 0; k <= 9; k++) { const t = k / 9 * 2 - 1, u = t * half, v = off + 0.16 * sin(u * 2.4 + ph) + 0.1 * sin(u * 5 + ph), y = Y - 0.05 + 0.24 * (1 - t * t) * (0.4 + 0.6 * exp(-off * off)) * rnd(0.6, 1.1) + (i % 5) * 0.012; pts.push([cos(a) * u - sin(a) * v, y, sin(a) * u + cos(a) * v]) }
    return tube(pts, 0.042, 60, 6)
  })
  const noodles = solid(mergeGeometries(strands), mat({ color: '#f0d083', roughness: 0.32, clearcoat: 0.45, clearcoatRoughness: 0.3 }))
  const chashu = (x, z, ry, tilt, id) => at(surface(0.98, {
    size: 512, rings: 40, spokes: 100, bump: 1.6, clearcoat: 0.35, clearcoatRoughness: 0.3, edge: t => 1 + 0.07 * sin(t * 2 + id) + 0.05 * (noise(cos(t) * 3 + id, sin(t) * 3) - 0.5),
    height: (x, z) => { const q = hypot(x, z); return 0.16 - 0.2 * step(0.86, 1.02, q) + 0.03 * (fbm(x * 4, z * 4, id) - 0.5) },
    paint: (x, z) => { const q = hypot(x, z), a = atan2(z, x) / TAU, k = ((q * 2.1 - a + (fbm(x * 2.2, z * 2.2, id) - 0.5) * 0.7) % 1 + 1) % 1, f = fbm(x * 9, z * 9, id), fat = 1 - step(0.13, 0.24, abs(k - 0.5)); let c = mix(mix('#c98a6a', '#a9634a', f * 1.5 - 0.2), '#f6e4cf', fat * 0.92); c = mix(c, '#6d3216', step(0.8, 0.93, q)); c = mix(c, '#5a2710', step(0.62, 0.74, fbm(x * 3, z * 3, id + 4)) * 0.6); return [c, 0.34 + 0.15 * f, 0.5 * f + 0.3 * fat] },
  }), x, Y + 0.16, z, tilt, ry, -tilt * 0.6)
  const egg = (x, z, ry) => at(sculpt(ball(30), p => { const s = 1 + 0.12 * p.x; p.set(p.x * 0.72, p.y > 0 ? 0.02 * p.y + 0.035 * exp(-Math.pow(hypot(p.x * 0.72 + 0.02, p.z * 0.55) / 0.3, 6)) : p.y * 0.5, p.z * 0.55 * s) }, (p, f) => {
    if (f.y <= 0.02) return '#cf9a63'
    const q = hypot(p.x + 0.02, p.z) + (noise(p.x * 6, p.z * 6) - 0.5) * 0.03; return q < 0.31 ? mix('#f9a11d', '#e0660c', step(0.05, 0.3, q) * 0.8) : mix('#fffaf0', '#d8a873', step(0.9, 0.99, hypot(f.x, f.z)))
  }, { roughness: 0.22, clearcoat: 0.8, clearcoatRoughness: 0.12 }), x, Y + 0.3, z, 0.1, ry, 0.08)
  const nori = (x, z, ry, tilt) => at(sculpt(new THREE.BoxGeometry(1.25, 1.55, 0.025, 14, 16, 1), p => { p.z += 0.09 * cos(p.x * 2.2) + 0.03 * noise(p.x * 3, p.y * 3) }, p => mix('#16241a', '#2d3f26', fbm(p.x * 8, p.y * 8, 3) * 1.4 - 0.2), { roughness: 0.42, sheen: 0.5 }), x, Y + 0.62, z, tilt, ry, 0)
  const rings = scatter(new THREE.TorusGeometry(0.085, 0.026, 7, 18), white({ roughness: 0.4, clearcoat: 0.3 }), 60, o => { const [a, b] = inDisc(0.62); o.position.set(0.12 + a, Y + 0.3 - 0.14 * hypot(a, b) + rnd(0, 0.08), 0.1 + b); o.rotation.set(PI / 2 + rnd(-0.5, 0.5), rnd(-0.5, 0.5), 0); o.scale.setScalar(rnd(0.75, 1.25)); return mix('#4f9130', '#b9d68a', rnd()) })
  const bamboo = scatter(new THREE.BoxGeometry(1, 0.1, 0.19), white({ roughness: 0.4, clearcoat: 0.3 }), 7, (o, i) => { o.position.set(-1.45 + rnd(-0.05, 0.05), Y + 0.12 + (i % 3) * 0.08, 0.75 + i * 0.13); o.rotation.set(0, 0.5 + rnd(-0.2, 0.2), rnd(-0.08, 0.08)); return mix('#d9a964', '#b57f3b', rnd()) })
  const sesame = scatter(ball(2), white({ roughness: 0.5 }), 50, o => { const [x, z] = inDisc(1.6); o.position.set(x, Y + 0.24, z); o.scale.set(0.045, 0.018, 0.026); o.rotation.y = rnd(0, 6); return mix('#fbeccb', '#dcb878', rnd()) })
  const pot = bowl(2.92, 1.75, p => mix('#24303f', '#141b26', fbm(p.x * 3, p.y * 3, p.z * 3)), '#efe6d3', { roughness: 0.28 })
  return group(pot, broth, noodles, nori(-1.0, -1.72, 0.45, -0.28), nori(-0.05, -1.98, 0.05, -0.22), chashu(1.15, -0.85, 0.4, 0.16, 1), chashu(1.6, 0.25, 1.9, 0.1, 5), egg(0.75, 1.45, 0.4), egg(-0.6, 1.6, -0.35), rings, bamboo, sesame)
}

function burger() {
  const stack = group()
  const bread = (p, f) => { const n = fbm(p.x * 2.5, p.y * 2.5, p.z * 2.5), low = step(0.3, 0.02, f.y); return mix(mix('#b8651f', '#e0a050', step(0.95, 0.15, f.y) * 0.9 + (n - 0.5) * 0.5), '#f1d9a4', low) }
  const base = sculpt(ball(26), p => { puck(1.78, 0.24, 0.5)(p); p.multiplyScalar(1 + 0.02 * (fbm(p.x * 2, p.y * 2, p.z * 2) - 0.5)) }, p => mix('#f0d49b', '#c27a30', step(0.16, -0.05, p.y) + (hypot(p.x, p.z) > 1.7 ? 0.3 : 0)), { roughness: 0.6 })
  const frill = surface(2.06, { size: 512, rings: 40, spokes: 300, bump: 1.6, side: THREE.DoubleSide, sheen: 0.4,
    edge: t => 1 + 0.09 * sin(t * 5 + 1) + 0.05 * sin(t * 13), height: (x, z) => { const q = hypot(x, z), a = atan2(z, x), k = step(1.35, 2.1, q); return k * (0.15 * sin(a * 11 + q * 3) + 0.08 * sin(a * 23 + 2) - 0.16) },
    paint: (x, z) => { const q = hypot(x, z), a = atan2(z, x), v = 1 - step(0.0, 0.06, abs(((a * 7 + q * 0.5) % 1 + 1) % 1 - 0.5)), f = fbm(x * 5, z * 5, 2); return [mix(mix('#c6dc82', '#4f9a2c', step(1.2, 2.05, q) * 0.8 + f * 0.3), '#dcebaa', v * 0.45), 0.4, f] } })
  const tomato = (x, z) => at(sculpt(ball(18), puck(0.86, 0.085, 0.4), (p) => { const q = hypot(p.x, p.z), a = atan2(p.z, p.x); return q > 0.74 ? '#c01f12' : mix('#e2452c', '#f08a5c', step(0.3, 0.9, abs(sin(a * 3))) * step(0.12, 0.3, q) * 0.6) }, { roughness: 0.2, clearcoat: 0.6 }), x, 0.72, z, rnd(-0.05, 0.05), rnd(0, 6))
  const patty = sculpt(ball(44), p => { const d = p.clone(); puck(1.82, 0.27, 0.5)(p); const k = 1 + 0.1 * (fbm(d.x * 5, d.y * 5, d.z * 5) - 0.5) + 0.07 * (fbm(d.x * 15, d.y * 15, d.z * 15, 3) - 0.5); p.x *= k; p.z *= k; p.y *= 1 + 0.5 * (fbm(d.x * 9, d.y * 9, d.z * 9) - 0.5) }, p => mix('#6e3a1f', '#2c1409', fbm(p.x * 5, p.y * 5, p.z * 5, 4) * 1.7 - 0.35), { roughness: 0.45, clearcoat: 0.35, clearcoatRoughness: 0.4 })
  const slice = (turn, y) => at(sculpt(new THREE.BoxGeometry(3.4, 0.07, 3.4, 56, 1, 56), p => { const q = hypot(p.x, p.z), over = max(0, q - 1.72), k = q ? (min(q, 1.72) + over * 0.38) / q : 1; p.x *= k; p.z *= k; p.y -= over * 0.92 + 0.004 }, p => mix('#f7ab1e', '#ef8f0c', noise(p.x * 2, p.z * 2) * 0.6), { roughness: 0.3, clearcoat: 0.45, clearcoatRoughness: 0.25 }), 0, y, 0, 0, turn)
  const lid = sculpt(ball(50), p => { const y = p.y; puck(1.88, 1, 0.72)(p); p.y = y > 0 ? 1.12 * Math.pow(y, 0.85) : y * 0.12; p.multiplyScalar(1 + 0.014 * (fbm(p.x * 2, p.y * 2, p.z * 2) - 0.5)) }, bread, { roughness: 0.36, clearcoat: 0.45, clearcoatRoughness: 0.3 })
  const n = 150, seeds = scatter(ball(3), white({ roughness: 0.45 }), n, (o, i) => { const y = 1 - (i + 0.5) / n * 0.72, a = i * 2.39996 + rnd(-0.25, 0.25), q = Math.pow(sqrt(1 - y * y), 0.72) * 1.88; o.position.set(cos(a) * q, 1.12 * Math.pow(y, 0.85) + 0.012, sin(a) * q); o.lookAt(o.position.x * 2, o.position.y * 3, o.position.z * 2); o.rotateZ(rnd(0, 6)); o.scale.set(0.034, 0.062, 0.02); return mix('#fff2d4', '#e6c88e', rnd()) })
  const pickles = [0.6, 2.5, 4.4, 5.6].map(a => at(sculpt(ball(12), puck(0.42, 0.05, 0.4), p => mix('#a9b54a', '#5f7a1f', step(0.3, 0.42, hypot(p.x, p.z))), { roughness: 0.25, clearcoat: 0.6 }), cos(a) * 1.35, 1.42, sin(a) * 1.35, 0.08, a))
  stack.add(at(base, 0, 0.24, 0), at(frill, 0, 0.62, 0), ...[0.4, 2.5, 4.6].map(a => tomato(cos(a) * 0.93, sin(a) * 0.93)), at(patty, 0, 1.02, 0), slice(0.35, 1.31), ...pickles, at(group(lid, seeds), 0, 1.52, 0, 0.03, 0, -0.03))
  const chips = scatter(new THREE.BoxGeometry(0.19, 0.19, 1, 1, 1, 1), white({ roughness: 0.55 }), 34, (o, i) => { const l = i / 34; o.position.set(1.75 + rnd(-0.42, 0.42) * (1.2 - l), 0.24 + l * 0.75, rnd(-1.15, 1.15) * (1.2 - l * 0.6)); o.rotation.set(rnd(-0.22, 0.22), rnd(-0.9, 0.9), rnd(0, 1.5)); o.scale.z = rnd(0.95, 1.5); return mix('#f3c45c', '#d3902c', rnd()) })
  return group(plate(), at(stack, -0.78, 0.12, 0, 0, 0, 0, 0.98), chips)
}

function tacos() {
  const R = 1.55, bend = 0.4, q = bend * PI / 2, g = group(plate('#dfe3de', { roughness: 0.3 }))
  for (const [k, z0] of [-1.32, 0, 1.32].entries()) {
    const shell = surface(R, {
      size: 512, rings: 40, spokes: 140, bump: 1.6, side: THREE.DoubleSide, roughness: 1, edge: t => 1 + 0.03 * sin(t * 7 + k) + 0.03 * (noise(cos(t) * 4, sin(t) * 4, k) - 0.5),
      warp: p => { const s = p.z, a = abs(s), e = s < 0 ? -1 : 1, wob = 0.05 * sin(p.x * 3 + e + k); if (a < q) { p.z = bend * sin(s / bend); p.y = bend * (1 - cos(s / bend)) } else { p.z = e * (bend + (a - q) * 0.16 + wob * step(q, R, a)); p.y = bend + (a - q) * 0.98 } p.y -= 0.02 },
      paint: (x, z) => { const n = fbm(x * 2.4, z * 2.4, k), f = fbm(x * 14, z * 14, k); let c = mix('#f3d58d', '#dca94f', n * 1.4 - 0.2); c = mix(c, '#8f4d17', step(0.6, 0.72, fbm(x * 3.6, z * 3.6, k + 20)) * 0.8); return [c, 0.7, 0.4 * n + 0.6 * f] },
    })
    const top = x => sqrt(max(0, R * R - x * x)) - 0.42, t = group(shell)
    const fill = group()
    for (let i = 0; i < 13; i++) { const x = (i / 12 * 2 - 1) * 1.2; fill.add(at(lump([rnd(0.2, 0.27), 0.17, 0.2], p => { const n = fbm(p.x * 5 + i, p.y * 5, p.z * 5); return mix(mix('#d98a3f', '#a8501a', n * 1.6 - 0.3), '#4a1d0a', step(0.58, 0.7, n)) }, { rough: 0.45, detail: 8, roughness: 0.42, clearcoat: 0.3 }), x, max(0.25, top(x) * 0.82), rnd(-0.14, 0.14), rnd(0, 3), rnd(0, 6), 0)) }
    const ribbon = new THREE.PlaneGeometry(0.075, 0.6, 1, 8); { const p = ribbon.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.09 * sin(p.getY(i) * 9)); ribbon.computeVertexNormals() }
    const over = (o, lift, spread = 0.2) => { const x = rnd(-1.18, 1.18); o.position.set(x, max(0.3, top(x)) + lift + rnd(-0.05, 0.05), rnd(-spread, spread)); o.rotation.set(rnd(0, 6), rnd(0, 6), rnd(0, 6)) }
    fill.add(
      scatter(ribbon, white({ side: THREE.DoubleSide, roughness: 0.45 }), 60, o => { over(o, 0.02, 0.26); o.rotation.x = PI / 2 + rnd(-0.4, 0.4); o.rotation.y = rnd(-0.4, 0.4); return mix('#d8e8a0', '#5a9c33', rnd()) }),
      scatter(new THREE.BoxGeometry(0.15, 0.13, 0.15), white({ roughness: 0.2, clearcoat: 0.6 }), 24, o => { over(o, 0.1); return mix('#e23a20', '#b8200f', rnd()) }),
      scatter(new THREE.TorusGeometry(0.13, 0.018, 6, 14, 2.6), white({ roughness: 0.3, clearcoat: 0.4 }), 14, o => { over(o, 0.12); return mix('#e6b9d0', '#a23a72', rnd()) }),
      herbs(12, 0.13, () => { const x = rnd(-1.1, 1.1); return [x, max(0.3, top(x)) + 0.18, rnd(-0.18, 0.18)] }))
    const drizzle = tube(Array.from({ length: 22 }, (_, i) => { const x = (i / 21 * 2 - 1) * 1.1; return [x, max(0.3, top(x)) + 0.17, 0.17 * (i % 2 ? 1 : -1)] }), 0.032, 130, 7)
    t.add(fill, solid(drizzle, mat({ color: '#fdf8ec', roughness: 0.25, clearcoat: 0.6 })))
    g.add(at(t, k === 1 ? 0.15 : -0.12, 0.2, z0, 0, 0.05 - k * 0.05, 0))
  }
  for (const t of g.children.slice(1)) { t.scale.setScalar(1.14); t.position.x -= 0.22; t.position.z *= 1.08 }
  g.add(at(citrus(0.52, '#4f8f22', '#c8dc6c'), 2.1, 0.42, -1.05, -0.4, 0.6, 0.2), at(citrus(0.52, '#4f8f22', '#c8dc6c'), 2.12, 0.42, 1.0, -0.4, 2.2, 0.2))
  return g
}

function prawn() {
  const L = 1.35 * PI, seg = 70, sides = 14, pos = [], col = [], idx = [], c = new THREE.Color()
  for (let i = 0; i <= seg; i++) {
    const t = i / seg, a = t * L, bump = abs(sin(t * PI * 6.5)), r = (0.215 - 0.135 * t) * (0.9 + 0.12 * bump) * (i === 0 ? 0.35 : i === 1 ? 0.75 : 1), x = cos(a) * 0.44, z = sin(a) * 0.44
    for (let j = 0; j < sides; j++) {
      const b = j / sides * TAU, w = r * cos(b); pos.push(x + cos(a) * w, sin(b) * r * 1.1, z + sin(a) * w)
      const k = mix(mix('#fbc9a4', '#ee6f35', (1 - bump) * 0.9 + 0.35 * step(-0.2, 1, cos(b))), '#d9481c', step(0.86, 1, t)); c.setRGB(k[0] / 255, k[1] / 255, k[2] / 255, THREE.SRGBColorSpace); col.push(c.r, c.g, c.b)
      if (i < seg) { const p = i * sides + j, n = i * sides + (j + 1) % sides; idx.push(p, p + sides, n, n, p + sides, n + sides) }
    }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals()
  const g = group(solid(geo, mat({ vertexColors: true, roughness: 0.28, clearcoat: 0.6, clearcoatRoughness: 0.2, side: THREE.DoubleSide })))
  for (const s of [-0.45, 0, 0.45]) g.add(at(leaf(0.36, 0.17, '#e2521d', { vein: '#f59a66', cup: 0.2, droop: 0.05, seg: 8 }), cos(L) * 0.44, 0, sin(L) * 0.44, 0, -L + s, 0))
  return g
}
function mussel() {
  const half = side => sculpt(new THREE.SphereGeometry(1, 28, 14, 0, TAU, 0, PI / 2), p => { const w = 1 - 0.38 * p.x; p.set(p.x * 0.52, p.y * 0.2, p.z * 0.29 * w) }, side ? p => mix('#8f97a8', '#dfe3ea', noise(p.x * 8, p.z * 8) * 0.8 + 0.1) : p => mix('#14161f', '#33405e', abs(sin(hypot(p.x + 0.5, p.z) * 26)) * 0.35 + 0.3 * noise(p.x * 5, p.z * 5)), { side: side ? THREE.BackSide : THREE.DoubleSide, roughness: 0.2, clearcoat: 0.9, clearcoatRoughness: 0.12 })
  const shell = () => { const inner = half(true); inner.scale.setScalar(0.96); return group(half(false), inner) }
  const meat = lump([0.36, 0.11, 0.18], p => mix('#f3a545', '#d8701c', noise(p.x * 6, p.y * 6, p.z * 6)), { detail: 8, roughness: 0.25, clearcoat: 0.7 })
  return group(at(shell(), 0, 0, 0, PI, 0, 0), at(shell(), 0, 0.2, -0.27, -0.95, 0, 0), at(meat, 0, 0.0, 0.03))
}

function paella() {
  const R = 2.72, Y = 0.44
  const steel = { metalness: 0.85, roughness: 0.38, clearcoat: 0 }
  const pan = turned([[0, 0.02], [2.35, 0.02], [2.5, 0.06], [2.82, 0.52], [2.94, 0.6], [2.95, 0.64], [2.88, 0.63], [2.76, 0.52], [2.46, 0.12], [0, 0.08]], p => mix('#3a3a3c', '#242426', fbm(p.x * 3, p.y * 9, p.z * 3)), steel)
  const handles = [0, PI].map(a => { const h = solid(tube([[2.8, 0.5, -0.55], [3.12, 0.62, -0.5], [3.3, 0.68, 0], [3.12, 0.62, 0.5], [2.8, 0.5, 0.55]], 0.06, 30, 10), mat({ color: '#a8322a', metalness: 0.3, roughness: 0.4 })); h.rotation.y = a; return h })
  const height = (x, z) => Y + 0.14 * (fbm(x * 1.6, z * 1.6, 4) - 0.35) - 0.08 * step(2.2, R, hypot(x, z))
  const rice = surface(R, { size: 768, bump: 3, height, paint: (x, z) => { const n = fbm(x * 3, z * 3, 2), f = fbm(x * 13, z * 13, 3); return [mix(mix('#efb431', '#c97d12', n * 1.4 - 0.2), '#7c3f0c', step(0.6, 0.76, f) * 0.6), 0.5, f] } })
  const grains = scatter(new THREE.CapsuleGeometry(0.036, 0.1, 2, 5), white({ roughness: 0.4, clearcoat: 0.25 }), 3300, o => { const [x, z] = inDisc(2.62); o.position.set(x, height(x, z) + rnd(0, 0.055), z); o.rotation.set(PI / 2 + rnd(-0.6, 0.6), 0, rnd(0, 6)); return mix('#f3b93a', '#cc7f12', rnd()) })
  const prawnShape = prawn(), prawns = Array.from({ length: 6 }, (_, i) => { const a = i / 6 * TAU + 0.25, r = 1.25 + 0.1 * (i % 2); return at(prawnShape.clone(), cos(a) * r, Y + 0.28, sin(a) * r, rnd(-0.12, 0.12), -a + rnd(-0.3, 0.3) + 2, rnd(-0.12, 0.12), 1.16) })
  const shape = mussel(), mussels = Array.from({ length: 8 }, (_, i) => { const a = i / 8 * TAU + 0.6; return at(shape.clone(), cos(a) * 2.13, Y + 0.24, sin(a) * 2.13, 0.12, -a + PI / 2 + rnd(-0.4, 0.4), 0, 1.02) }); mussels.push(at(shape.clone(), 0.08, Y + 0.27, 0.05, 0.1, 0.6, 0, 1.1))
  const peas = scatter(new THREE.SphereGeometry(0.085, 12, 9), white({ roughness: 0.32, clearcoat: 0.4 }), 60, o => { const [x, z] = inDisc(2.45); o.position.set(x, height(x, z) + 0.08, z); return mix('#7fae35', '#4c8420', rnd()) })
  const peppers = solid(mergeGeometries(Array.from({ length: 13 }, (_, i) => { const a = i / 13 * TAU + 0.1, r = i % 2 ? 0.72 : 1.78, d = a + 1.2, g = tube([[-0.42, 0, 0], [-0.15, 0.06, 0.09], [0.15, 0.06, 0.09], [0.42, 0, 0]], 0.062, 18, 7); g.scale(1, 0.75, 1.5); g.rotateY(-d); g.translate(cos(a) * r, height(cos(a) * r, sin(a) * r) + 0.1, sin(a) * r); return g })), mat({ color: '#d02a14', roughness: 0.24, clearcoat: 0.6 }))
  const lemons = [0.95, 3.05, 5.2].map(a => at(citrus(0.5, '#f0c419', '#f8e27a'), cos(a) * 1.92, Y + 0.24, sin(a) * 1.92, -0.35, -a + 0.8, 0.1))
  const green = herbs(26, 0.13, () => { const [x, z] = inDisc(2.2); return [x, height(x, z) + 0.14, z] })
  return group(pan, ...handles, rice, grains, ...prawns, ...mussels, peas, peppers, ...lemons, green)
}

function bibimbap() {
  const Y = 1.2, R = 2.5, g = group(bowl(2.85, 1.62, p => mix('#38342f', '#1d1b19', fbm(p.x * 6, p.y * 6, p.z * 6)), '#2a2724', { roughness: 0.62, clearcoat: 0.12 }))
  const mound = (x, z) => Y + 0.3 * (1 - Math.pow(hypot(x, z) / R, 2))
  g.add(surface(R, { height: (x, z) => mound(x, z) - 0.06, size: 512, bump: 3, paint: (x, z) => { const f = fbm(x * 12, z * 12, 2); return [mix('#fffdf6', '#d9d0bd', f), 0.45, f] } }),
    scatter(new THREE.CapsuleGeometry(0.038, 0.085, 2, 5), white({ roughness: 0.4, clearcoat: 0.25 }), 1900, o => { const [x, z] = inDisc(2.45); o.position.set(x, mound(x, z) - 0.02 + rnd(0, 0.05), z); o.rotation.set(PI / 2 + rnd(-0.6, 0.6), 0, rnd(0, 6)); return mix('#ffffff', '#ece4d2', rnd()) }))
  const spot = (k, r0 = 0.62, r1 = 2.18) => { const a = k / 6 * TAU + rnd(-0.44, 0.44), r = sqrt(rnd(r0 * r0, r1 * r1)); return [cos(a) * r, sin(a) * r, a, 0.16 * (1 - abs(((a / TAU * 6 - k) * 2)))] }
  const shreds = (k, n, geo, from, to, o2 = {}, lie = 0.3) => scatter(geo, white({ roughness: 0.38, clearcoat: 0.35, ...o2 }), n, o => { const [x, z, a, up] = spot(k); o.position.set(x, mound(x, z) + 0.03 + up + rnd(0, 0.13), z); o.rotation.set(rnd(-0.18, 0.18), -a + rnd(-lie, lie), rnd(-0.18, 0.18)); return mix(from, to, rnd()) })
  const curl = (r, l, w) => tube([[-l / 2, 0, 0], [-l / 6, 0.05, w], [l / 6, 0.03, -w * 0.6], [l / 2, 0, w]], r, 16, 6)
  g.add(
    shreds(0, 130, new THREE.BoxGeometry(0.72, 0.065, 0.065), '#f58a1f', '#dc5c0c'),
    shreds(1, 95, curl(0.05, 0.75, 0.13), '#2f6a26', '#183f16', { roughness: 0.3 }, 1.2),
    shreds(2, 85, curl(0.036, 0.8, 0.1), '#fbf6df', '#e9e0b4', { clearcoat: 0.6 }, 0.7),
    scatter(new THREE.SphereGeometry(0.075, 10, 8), white({ roughness: 0.35 }), 40, o => { const [x, z, , up] = spot(2); o.position.set(x, mound(x, z) + 0.1 + up, z); o.scale.set(1.3, 0.8, 0.8); o.rotation.y = rnd(0, 6); return mix('#f5dc6c', '#e2bb3a', rnd()) }),
    shreds(4, 90, curl(0.05, 0.62, 0.12), '#a9713d', '#5d3517', {}, 1))
  // Cucumber and courgette, sliced in half-moons and fanned out
  for (const [k, skin, flesh] of [[3, '#3c7a28', '#dcebb0'], [5, '#8b1f55', '#e9c3da']]) for (let i = 0; i < 15; i++) {
    const row = i % 3, a = k / 6 * TAU + (Math.floor(i / 3) - 2) * 0.17, r = 0.95 + row * 0.5, x = cos(a) * r, z = sin(a) * r
    g.add(at(sculpt(ball(9), p => { puck(0.36, 0.035, 0.35)(p) }, p => { const q = hypot(p.x, p.z); return q > 0.3 ? skin : mix(flesh, '#ffffff', 0.5 * step(0.16, 0, q) + 0.2 * noise(p.x * 20, p.z * 20)) }, { roughness: 0.25, clearcoat: 0.6 }), x, mound(x, z) + 0.12 + 0.02 * (i % 5), z, 0.35, -a + PI / 2, 0.1))
  }
  const sauce = sculpt(ball(30), p => { const q = hypot(p.x, p.z), a = atan2(p.z, p.x), s = 1 + 0.05 * sin(a * 3 + q * 9); p.set(p.x * 0.58 * s, p.y > 0 ? p.y * 0.3 + 0.05 * sin(q * 15 - a) * (1 - q) : p.y * 0.08, p.z * 0.58 * s) }, p => mix('#a8140a', '#d3290f', noise(p.x * 5, p.y * 5, p.z * 5)), { roughness: 0.2, clearcoat: 0.9, clearcoatRoughness: 0.1 })
  g.add(at(sauce, 0, Y + 0.34, 0), scatter(ball(2), white({ roughness: 0.5 }), 90, o => { const [x, z] = inDisc(rnd() < 0.4 ? 0.5 : 2); o.position.set(x, hypot(x, z) < 0.55 ? Y + 0.36 + 0.29 * sqrt(max(0, 1 - Math.pow(hypot(x, z) / 0.58, 2))) : mound(x, z) + 0.24, z); o.scale.set(0.05, 0.02, 0.03); o.rotation.y = rnd(0, 6); return mix('#fff3d6', '#e4c285', rnd()) }))
  return g
}

const recipes = { 'Crème Brûlée': cremeBrulee, 'Margherita Pizza': pizza, 'Butter Chicken': butterChicken, 'Tonkotsu Ramen': ramen, Cheeseburger: burger, 'Chicken Tacos': tacos, Paella: paella, 'Bibimbap (veg)': bibimbap }
const made = {}
export const has3d = name => name in recipes
// Each dish is modelled once, then copied
export function makeDish(name) {
  if (!made[name]) { reseed(name.length * 7919 + 17); made[name] = recipes[name]() }
  return made[name].clone()
}
