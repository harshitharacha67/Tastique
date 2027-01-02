// Solid 3D dishes skinned with a photo of the real thing. The photo is projected onto the model from the angle it was
// taken at, so every surface you see is real food. Sides the camera missed are mirrored from the ones it saw.
import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import shapes from './dishes/shapes.json'

const ease = t => t * t * (3 - 2 * t), clamp = (v, a, b) => Math.min(b, Math.max(a, v))

// Reads the photo evenly round a curved side, so nothing smears where the surface turns away from the camera
const around = a => { const h = Math.acos(Math.cos(a)); return 0.45 * Math.cos(h) + 0.55 * (1 - 2 * h / Math.PI) }

// A grid of points becomes a surface. at(u, v) gives [x, y, z, and the x, y, z to read the photo at]
function sheet(nu, nv, at, uvOf) {
  const pos = [], uv = [], idx = []
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = at(i / nu, j / nv); pos.push(p[0], p[1], p[2]); uv.push(...uvOf(...(p[3] || p))) }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; idx.push(a, c, b, b, c, d) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals()
  return g
}

// s: shape numbers, map: the photo, heights(u, v): 0 to 1. The model stands on y = 0 and is 2 units wide.
export function photoModel(s, map, heights) {
  const group = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ map, side: THREE.DoubleSide, toneMapped: false })
  const add = g => group.add(new THREE.Mesh(g, mat)), TAU = Math.PI * 2
  if (s.kind === 'side') { // Taken from the side: burgers, glasses, cakes. Each row of the outline becomes a rounded slice
    const rows = s.edge.map((e, i) => e && { l: e[0], r: e[1], v: i / (s.edge.length - 1) * s.high }).filter(Boolean), k = 1 / s.r, base = rows.at(-1).v, widest = Math.max(...rows.map(e => e.r - e.l)) / 2 * k
    const row = t => { const f = t * (rows.length - 1), a = rows[Math.floor(f)], b = rows[Math.ceil(f)], m = f % 1; return { l: a.l + (b.l - a.l) * m, r: a.r + (b.r - a.r) * m, v: a.v + (b.v - a.v) * m } }
    const uvOf = (x, y) => [s.cx + x / k, 1 - (base - y / k) / s.high]
    add(sheet(96, 90, (u, t) => {
      const w = row(t), c = ((w.l + w.r) / 2 - s.cx) * k, read0 = (w.r - w.l) / 2 * k, half = t > 0.6 ? Math.max(read0, widest * (s.stand ?? 0)) : read0, a = u * TAU, x = c + Math.cos(a) * half * 0.985, y = (base - w.v) * k
      const front = Math.abs(Math.sin(a)), read = [c + around(a) * read0 * 0.96, y, 0], push = (heights(...uvOf(...read)) - 0.5) * 0.14 * front
      return [x, y, Math.sign(Math.sin(a)) * (Math.pow(front, 0.9) * half * (s.deep ?? 0.95) + push), read]
    }, uvOf))
    const cap = t => { const w = row(t), c = ((w.l + w.r) / 2 - s.cx) * k, real = (w.r - w.l) / 2 * k, half = t ? Math.max(real, widest * (s.stand ?? 0)) : real, y = (base - w.v) * k; return sheet(48, 1, (u, v) => [c + Math.cos(u * TAU) * half * v * 0.985, y, Math.sin(u * TAU) * half * v * (s.deep ?? 0.95)], uvOf) }
    add(cap(0)); add(cap(1))
    // Keep tall glasses in proportion with the plates
    const fit = Math.min(1, 1.15 / ((base - rows[0].v) * k)); group.scale.setScalar(fit)
    return group
  }
  if (s.kind === 'pile') { // Loose food, such as fries: its own outline, raised in the middle, on a china plate
    const sin = s.angle ?? 0.72, cos = Math.sqrt(1 - sin * sin), k = 1 / s.r, rows = s.edge.map((e, i) => e && [...e, i / (s.edge.length - 1) * s.high]).filter(Boolean)
    const mx = (Math.min(...rows.map(e => e[0])) + Math.max(...rows.map(e => e[1]))) / 2, my = (rows[0][2] + rows.at(-1)[2]) / 2
    const inside = (x, z) => { const v = my + z * sin / k, n = rows.findIndex(e => e[2] >= v); return n > 0 && x / k + mx > rows[n][0] && x / k + mx < rows[n][1] }
    const reach = Array.from({ length: 180 }, (_, i) => { const a = i / 180 * TAU; let r = 0; while (r < 2.2 && inside(Math.cos(a) * r, Math.sin(a) * r)) r += 0.01; return Math.max(0.03, r - 0.015) })
    // Trim long corners to a rounder heap, then smooth the outline
    const cap = [...reach].sort((a, b) => a - b)[18] * (s.snug ?? 9), trim = reach.map(e => Math.min(e, cap)), edge = trim.map((_, i) => [-2, -1, 0, 1, 2].reduce((t, n) => t + trim[(i + n + 180) % 180], 0) / 5)
    const far = Math.max(...edge), fit = 0.8 / far, food = new THREE.Group(), high = s.rise ?? 0.2
    const uvOf = (x, y, z) => [mx + x / k, 1 - (my + z * sin / k) / s.high]
    food.add(new THREE.Mesh(sheet(180, 90, (u, v) => {
      const a = u * TAU, r = edge[Math.round(u * 180) % 180] * v, x = Math.cos(a) * r, z = Math.sin(a) * r, up = 1 - ease(clamp((v - 0.72) / 0.28, 0, 1)), t = (high + (heights(...uvOf(x, 0, z)) - 0.3) * 2 * (s.lift ?? 0.14)) * up
      return [x, Math.max(0, t * sin) + 0.004, z + t * cos * 0.8, [x, 0, z]]
    }, uvOf), mat))
    food.scale.setScalar(fit); food.position.y = 0.055
    const china = [[0, 0.03], [0.6, 0.03], [0.7, 0.05], [0.96, 0.13], [1, 0.135], [1, 0.12], [0.72, 0.02], [0.6, 0], [0, 0]].map(q => new THREE.Vector2(...q))
    group.add(new THREE.Mesh(new THREE.LatheGeometry(china, 160), new THREE.MeshPhysicalMaterial({ color: '#f3eee4', roughness: 0.25, clearcoat: 0.6, clearcoatRoughness: 0.2, side: THREE.DoubleSide })), food)
    return group
  }
  const sin = s.tilt, cos = Math.sqrt(1 - sin * sin), wall = (s.bottom - s.cy) / s.r - s.foot * sin
  const tall = s.flat ?? clamp(wall / cos, s.least ?? 0.1, s.most ?? 1.1), dip = s.dip ?? Math.min(0.16, tall * 0.4), lip = s.lip ?? 0.94, lift = s.lift ?? 0.12
  const uvOf = (x, y, z) => [s.cx + s.r * x * 0.99, 1 - (s.cy - s.r * (y * cos - z * sin * 0.99)) / s.high]
  const bowl = !s.flat && wall > 0.12, food = s.food ?? (bowl ? 0.9 : 1), depth = r => -dip * (1 - ease(clamp((r - 0.84) / 0.16, 0, 1)))
  // Food: a disc sunk below the rim. Each point then slides along the camera's line of sight by its real height
  add(sheet(180, 100, (u, v) => {
    const a = u * TAU, x = Math.cos(a) * lip * v * food, z = Math.sin(a) * lip * v * food, y = depth(v * food)
    const t = (heights(...uvOf(x, y, z)) - 0.42) * 2 * lift * (1 - ease(clamp((v - 0.8) / 0.2, 0, 1)))
    return [x, Math.max(y + t * sin, Math.min(y, -tall * 0.4)), z + t * cos, [x, y, z]]
  }, uvOf))
  // The inside wall of a bowl. The near side faces away from the camera, so it copies the far side
  if (bowl) add(sheet(180, 12, (u, v) => { const a = u * TAU, r = food + (1 - food) * v, x = Math.cos(a) * r * lip, z = Math.sin(a) * r * lip, y = depth(r); return [x, y, z, [x, y, -Math.abs(z)]] }, uvOf))
  // Rim, then the outside wall down to the foot. The back wall wears the front's photo
  add(sheet(180, 8, (u, v) => { const a = u * TAU, r = lip + (1 - lip) * v, y = Math.sin(v * Math.PI) * (1 - lip) * 0.35; return [Math.cos(a) * r, y, Math.sin(a) * r] }, uvOf))
  add(sheet(180, 40, (u, v) => {
    const a = u * TAU, r = 1 - (1 - s.foot) * Math.pow(v, s.curve ?? 2), y = -tall * v, w = around(a) * 0.8, read = r * 0.97
    // With no wall in the photo, stretch the rim's own colour down instead
    return [Math.cos(a) * r, y, Math.sin(a) * r, bowl ? [w * read, y * 0.97, Math.sqrt(1 - w * w) * read] : [w * 0.975, 0, Math.sqrt(1 - w * w) * 0.975]]
  }, uvOf))
  group.children.forEach(m => m.position.y = tall)
  return group
}

const photos = import.meta.glob('./dishes/*.jpg', { eager: true, query: '?url', import: 'default' }), made = {}
const picture = src => new THREE.ImageLoader().loadAsync(src)
export const hasModel = name => name in shapes
// Builds a dish once, then hands out copies. It stands on y = 0 and is about 6 units wide
export async function loadDish(name) {
  const s = shapes[name], file = './dishes/' + s.file
  made[name] ||= Promise.all([picture(photos[file + '.jpg']), picture(photos[file + '-h.jpg'])]).then(([skin, h]) => {
    const c = document.createElement('canvas'), w = c.width = h.width, t = c.height = h.height, g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(h, 0, 0)
    const px = g.getImageData(0, 0, w, t).data, at = (x, y) => px[(y * w + x) * 4] / 255
    const heights = (u, v) => {
      const x = clamp(u * w, 0, w - 1.01), y = clamp((1 - v) * t, 0, t - 1.01), a = Math.floor(x), b = Math.floor(y), i = x - a, j = y - b
      return (at(a, b) * (1 - i) + at(a + 1, b) * i) * (1 - j) + (at(a, b + 1) * (1 - i) + at(a + 1, b + 1) * i) * j
    }
    const map = new THREE.Texture(skin); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; map.needsUpdate = true
    const dish = photoModel(s, map, heights); dish.scale.multiplyScalar(3 * (s.size ?? 1)); dish.traverse(m => { m.castShadow = m.isMesh; m.receiveShadow = !!m.material?.isMeshPhysicalMaterial })
    const stand = new THREE.Group().add(dish); stand.userData.size = dish.scale.x / 3 * (0.4 + 0.6 * (s.kind === 'side' ? s.stand ?? 0.8 : s.foot)); return stand
  }).catch(e => { delete made[name]; throw e })
  return (await made[name]).clone()
}

// Soft room light with a sun that casts shadows
export function lightScene(renderer, scene, { area = 9, from = [-5, 11, 4] } = {}) {
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.06
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.42; pm.dispose()
  const sun = new THREE.DirectionalLight('#fff5e8', 2.25); sun.position.set(...from); sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.06
  Object.assign(sun.shadow.camera, { left: -area, right: area, top: area, bottom: -area, near: 1, far: 40 })
  scene.add(sun, sun.target); return sun
}
