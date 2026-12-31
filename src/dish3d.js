// Real 3D dishes, modelled in code. makeDish(name) gives a Three.js group sitting on y = 0, about 3 units in radius.
import * as THREE from 'three'
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

const { sin, cos, abs, min, max, hypot, atan2, sqrt, exp, PI } = Math
const TAU = PI * 2
export const clamp = (x, a = 0, b = 1) => min(b, max(a, x))
export const step = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }

// ---- Repeatable randomness: every visit shows the same dish ----
let seed = 1
export const reseed = n => { seed = n }
export const rnd = (a = 0, b = 1) => { seed = seed * 16807 % 2147483647; return a + (b - a) * seed / 2147483647 }
const table = new Uint8Array(1024), value = new Float32Array(1024)
for (let i = 0, x = 7; i < 256; i++) { x = x * 16807 % 2147483647; table[i] = i; value[i] = value[i + 256] = value[i + 512] = value[i + 768] = x / 2147483647 }
for (let i = 255, x = 99; i > 0; i--) { x = x * 16807 % 2147483647; const j = x % (i + 1), t = table[i]; table[i] = table[j]; table[j] = t }
for (let i = 256; i < 1024; i++) table[i] = table[i & 255]
export function noise(x, y, z = 0) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), a = x - X, b = y - Y, c = z - Z
  const u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b), i = X & 255, j = Y & 255
  const p = table[i] + j, q = table[i + 1] + j
  const layer = k => { const A = value[table[table[p] + k]], B = value[table[table[q] + k]], D = value[table[table[p + 1] + k]], E = value[table[table[q + 1] + k]], m = A + (B - A) * u; return m + (D + (E - D) * u - m) * v }
  const low = layer(Z & 255); return c ? low + (layer((Z + 1) & 255) - low) * c * c * (3 - 2 * c) : low
}
export const fbm = (x, y, z = 0, o = 4) => { const flat = Number.isInteger(z); let s = 0, a = 0.5, n = 0; for (let i = 0; i < o; i++) { s += a * noise(x, y, z); n += a; a /= 2; x = x * 2.03 + 9.1; y = y * 2.03 + 3.7; z = flat ? z + 31 : z * 2.03 } return s / n }

// ---- Colour ----
const rgb = {}
export const C = h => rgb[h] ||= [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))
export const mix = (a, b, t) => { if (typeof a === 'string') a = C(a); if (typeof b === 'string') b = C(b); t = clamp(t); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t] }
const tint = new THREE.Color()
const linear = c => { if (typeof c === 'string') c = C(c); return tint.setRGB(c[0] / 255, c[1] / 255, c[2] / 255, THREE.SRGBColorSpace) }

// ---- Building blocks ----
export const mat = o => new THREE.MeshPhysicalMaterial({ roughness: 0.5, ...o })
export function solid(geo, material) { const m = new THREE.Mesh(geo, material); m.castShadow = m.receiveShadow = true; return m }

// Moves and colours each point of a shape: move(p) edits the point, color(p) gives its colour
export function sculpt(geo, move, color, o = {}) {
  geo.deleteAttribute('normal'); geo.deleteAttribute('uv')
  geo = mergeVertices(geo, 1e-4)
  const pos = geo.attributes.position, p = new THREE.Vector3(), col = new Float32Array(pos.count * 3)
  for (let i = 0; i < pos.count; i++) {
    p.fromBufferAttribute(pos, i); const from = p.clone(); move?.(p); pos.setXYZ(i, p.x, p.y, p.z)
    linear(color(p, from)).toArray(col, i * 3)
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals()
  return solid(geo, mat({ vertexColors: true, ...o }))
}
export const ball = (detail = 14) => new THREE.IcosahedronGeometry(1, detail)
// A lump of food
export function lump([sx, sy, sz], color, o = {}) {
  const { rough = 0.22, freq = 1.6, detail = 14, id = rnd(0, 99), ...m } = o
  return sculpt(ball(detail), p => { const k = 1 + (fbm(p.x * freq + id, p.y * freq, p.z * freq + id) - 0.5) * rough * 2; p.multiplyScalar(k); p.set(p.x * sx, p.y * sy, p.z * sz) }, color, m)
}
// A round, flat-ish shape such as a patty
export const puck = (r, h, round = 0.45) => p => { const q = hypot(p.x, p.z) || 1e-6, a = Math.pow(q, round) * r / q; p.set(p.x * a, Math.sign(p.y) * Math.pow(abs(p.y), round) * h, p.z * a) }

// A round top surface with painted colour, shine and fine bumps. paint(x, z) gives [colour, roughness, bump]
export function surface(r, { height = () => 0, paint, edge = () => 1, warp, size = 640, rings = 56, spokes = 180, bump = 1.5, ...o }) {
  const canvas = () => { const c = document.createElement('canvas'); c.width = c.height = size; return c }
  const a = canvas(), b = canvas(), ga = a.getContext('2d'), gb = b.getContext('2d'), A = ga.createImageData(size, size), B = gb.createImageData(size, size), R = r * 1.06
  for (let y = 0, k = 0; y < size; y++) for (let x = 0; x < size; x++, k += 4) {
    const [c, rough = 0.5, bmp = 0.5] = paint((x / size - 0.5) * 2 * R, (y / size - 0.5) * 2 * R), q = typeof c === 'string' ? C(c) : c
    A.data[k] = q[0]; A.data[k + 1] = q[1]; A.data[k + 2] = q[2]; B.data[k] = clamp(bmp) * 255; B.data[k + 1] = clamp(rough) * 255; A.data[k + 3] = B.data[k + 3] = 255
  }
  ga.putImageData(A, 0, 0); gb.putImageData(B, 0, 0)
  const map = new THREE.CanvasTexture(a), detail = new THREE.CanvasTexture(b)
  map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = detail.anisotropy = 8
  const pos = [], uv = [], idx = [], put = (x, z) => { let p = new THREE.Vector3(x, height(x, z), z); uv.push(x / R / 2 + 0.5, 0.5 - z / R / 2); if (warp) warp(p); pos.push(p.x, p.y, p.z) }
  put(0, 0)
  for (let j = 1; j <= rings; j++) for (let i = 0; i < spokes; i++) { const t = i / spokes * TAU, q = j / rings * r * edge(t); put(cos(t) * q, sin(t) * q) }
  const at = (j, i) => j ? 1 + (j - 1) * spokes + i % spokes : 0
  for (let j = 0; j < rings; j++) for (let i = 0; i < spokes; i++) { if (j) idx.push(at(j, i), at(j, i + 1), at(j + 1, i)); idx.push(at(j, i + 1), at(j + 1, i + 1), at(j + 1, i)) }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals()
  return solid(geo, mat({ map, roughnessMap: detail, bumpMap: detail, bumpScale: bump, roughness: 1, ...o }))
}

// Many small copies. place(o, i) positions each one and may return a colour
export function scatter(geo, material, n, place) {
  const m = new THREE.InstancedMesh(geo, material, n), o = new THREE.Object3D()
  for (let i = 0; i < n; i++) { o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.setScalar(1); const c = place(o, i); o.updateMatrix(); m.setMatrixAt(i, o.matrix); if (c) m.setColorAt(i, linear(c)) }
  m.castShadow = m.receiveShadow = true; m.computeBoundingSphere(); return m
}
export const tube = (pts, r, seg = 30, sides = 7) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), seg, r, sides)
export const at = (m, x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => { m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.scale.multiplyScalar(s); return m }

// Pottery turned from an outline, listed from the middle of the base, up the outside, over the rim and down the inside
export function turned(pts, color, o = {}, move) {
  const { n = 90, spokes = 128, ...m } = o
  const geo = new THREE.LatheGeometry(new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, 'centripetal').getPoints(n).map(p => new THREE.Vector2(max(0, p.x), p.y)), spokes)
  return sculpt(geo, move, color, { side: THREE.DoubleSide, ...m })
}
const porcelain = { roughness: 0.22, clearcoat: 0.6, clearcoatRoughness: 0.12 }
export const plate = (color = '#f3efe7', o = {}) => turned([[0, 0.02], [1.8, 0.02], [1.95, 0], [2.1, 0.06], [2.8, 0.3], [2.98, 0.4], [3, 0.44], [2.96, 0.46], [2.75, 0.4], [2.15, 0.17], [1.9, 0.12], [0, 0.11]], () => color, { ...porcelain, ...o })
export function bowl(r, h, outside, inside, o = {}) {
  const g = new THREE.Group(), shine = { ...porcelain, ...o }
  g.add(
    turned([[0, 0.03], [r * 0.45, 0.03], [r * 0.48, 0], [r * 0.52, 0.1], [r * 0.72, h * 0.22], [r * 0.93, h * 0.62], [r * 0.99, h * 0.95], [r * 0.985, h * 0.99], [r * 0.97, h]], p => typeof outside === 'function' ? outside(p) : outside, shine),
    turned([[r * 0.97, h], [r * 0.95, h * 0.98], [r * 0.9, h * 0.64], [r * 0.68, h * 0.3], [0, h * 0.16]].reverse(), () => inside, shine))
  return g
}

export function leaf(len, width, color = '#3d7a26', { cup = 0.25, droop = 0.25, wave = 0, seg = 16, vein = '#8fb560', jag = 0 } = {}) {
  return sculpt(new THREE.PlaneGeometry(2, 1, 10, seg), p => {
    const u = p.x, t = p.y + 0.5, w = width / 2 * Math.pow(max(0, sin(PI * Math.pow(clamp(t), 0.8))), 0.62) * (1 + jag * sin(t * 40))
    p.set(u * w + 1e-3 * u, cup * width * (u * u - 0.4) * sin(PI * t) + droop * len * (sin(PI * t) * 0.6 - t * t * 0.5) + wave * sin(t * 16 + u * 2) * abs(u) * width, t * len)
  }, (p, f) => { const u = abs(f.x), t = f.y + 0.5, side = abs(((t * 6 - u * 1.4) % 1 + 1) % 1 - 0.5) * 2; return mix(mix(color, '#1d4712', 0.35 * noise(p.x * 9 / width, p.z * 9 / len)), vein, u < 0.1 ? 0.75 : step(0.85, 1, side) * 0.35) }, { side: THREE.DoubleSide, roughness: 0.48, sheen: 0.3 })
}
export function sprig(n, len, width, color, o) { const g = new THREE.Group(); for (let i = 0; i < n; i++) { const l = leaf(len * rnd(0.8, 1.1), width, color, o); l.rotation.set(-0.35, i / n * TAU + rnd(-0.2, 0.2), 0, 'YXZ'); g.add(l) } return g }
// Flat three-lobed herb leaves (coriander, parsley)
const herbGeo = () => { const s = new THREE.Shape(), n = 60; for (let i = 0; i <= n; i++) { const t = i / n * TAU, r = 0.62 + 0.3 * cos(t * 3) + 0.09 * cos(t * 15); s[i ? 'lineTo' : 'moveTo'](cos(t) * r, sin(t) * r) } const g = new THREE.ShapeGeometry(s); g.rotateX(-PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, 0.22 * cos(hypot(p.getX(i), p.getZ(i)) * 2) + 0.12 * p.getX(i)); g.computeVertexNormals(); return g }
export const herbs = (n, size, spot) => scatter(herbGeo(), mat({ color: '#fff', side: THREE.DoubleSide, roughness: 0.55 }), n, (o, i) => { const [x, y, z] = spot(i); o.position.set(x, y, z); o.rotation.set(rnd(-0.5, 0.5), rnd(0, TAU), rnd(-0.5, 0.5)); o.scale.setScalar(size * rnd(0.7, 1.2)); return mix('#2f6b1c', '#5d9a35', rnd()) })
export const inDisc = r => { const a = rnd(0, TAU), q = sqrt(rnd()) * r; return [cos(a) * q, sin(a) * q] }

export function citrus(r, rind, flesh) {
  const g = new THREE.Group(), c = document.createElement('canvas'); c.width = c.height = 256
  const x = c.getContext('2d'); x.translate(128, 128)
  for (const [col, q] of [[rind, 127], ['#f7f3d8', 118]]) { x.fillStyle = col; x.beginPath(); x.arc(0, 0, q, 0, 7); x.fill() }
  for (let i = 0; i < 9; i++) { x.save(); x.rotate(i / 9 * TAU); const s = x.createRadialGradient(0, 0, 10, 0, 0, 110); s.addColorStop(0, '#fffbd9'); s.addColorStop(0.5, flesh); s.addColorStop(1, flesh); x.fillStyle = s; x.beginPath(); x.moveTo(12, 0); x.arc(0, 0, 107, -0.29, 0.29); x.closePath(); x.lineJoin = 'round'; x.fill(); x.restore() }
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace
  const cut = mat({ map, roughness: 0.18, clearcoat: 0.8, side: THREE.DoubleSide }), span = PI / 3
  g.add(solid(new THREE.SphereGeometry(r, 24, 24, 0, span), mat({ color: rind, roughness: 0.42 })))
  for (const a of [0, span]) { const f = solid(new THREE.CircleGeometry(r * 0.995, 32, PI / 2, PI), cut); f.rotation.y = a; g.add(f) }
  return g
}

// ---- Light: a soft room reflection plus one warm lamp that casts shadows ----
export function lightScene(renderer, scene, { area = 9, from = [-5, 11, 4] } = {}) {
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.06
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.42; pm.dispose()
  const sun = new THREE.DirectionalLight('#fff5e8', 2.25); sun.position.set(...from); sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.06
  Object.assign(sun.shadow.camera, { left: -area, right: area, top: area, bottom: -area, near: 1, far: 40 })
  scene.add(sun, sun.target); return sun
}
export { mergeGeometries, TAU }
