// Finds a photo for every dish, saves public/photos.json and builds public/photo-check.html
import fs from 'node:fs'
import { buildSync } from 'esbuild'
buildSync({ stdin: { contents: "export {vegItems} from './src/Veg.jsx'; export {nonVegItems} from './src/Nonveg.jsx'", resolveDir: '.' }, bundle: true, format: 'esm', jsx: 'automatic', packages: 'external', outfile: 'scripts/.catalog.mjs' })
const { vegItems, nonVegItems } = await import('./.catalog.mjs')
const overrides = JSON.parse(fs.readFileSync('public/photo-overrides.json'))
const wait = ms => new Promise(r => setTimeout(r, ms))

async function get(host, params, tries = 4) {
  await wait(250)
  const url = `https://${host}/w/api.php?` + new URLSearchParams({ action: 'query', format: 'json', ...params })
  const r = await fetch(url, { headers: { 'User-Agent': 'TastiquePhotoCheck/1.0 (student project)' } })
  if (r.status === 429 && tries) { await wait(5000); return get(host, params, tries - 1) }
  if (!r.ok) throw Error('Wikimedia returned ' + r.status + '. Wait a minute and run again.')
  return Object.values((await r.json()).query?.pages || {})[0]
}
const article = async t => (await get('en.wikipedia.org', { titles: t, redirects: 1, prop: 'pageimages', piprop: 'thumbnail', pithumbsize: 960 }))?.thumbnail?.source
const commons = async t => (await get('commons.wikimedia.org', { generator: 'search', gsrnamespace: 6, gsrlimit: 1, gsrsearch: 'filetype:bitmap ' + t, prop: 'imageinfo', iiprop: 'url', iiurlwidth: 960 }))?.imageinfo?.[0]?.thumburl

const photos = {}, missing = [], cards = []
for (const d of [...vegItems, ...nonVegItems]) {
  const plain = d.name.replace(/ \(.*\)/, '')
  const src = overrides[d.name] || (d.wiki !== 'Pepperoni pizza' && await article(d.wiki)) || await commons(plain) || await commons(d.wiki.replace(/ \(.*\)/, ''))
  if (src) photos[d.wiki] = src
  else missing.push(d.name)
  cards.push(`<figure>${src ? `<img src="${src}" loading="lazy">` : '<b>MISSING</b>'}<figcaption>${d.name}</figcaption></figure>`)
  process.stdout.write(`\rChecked ${cards.length} dishes`)
}
fs.writeFileSync('public/photos.json', JSON.stringify(photos, null, 1))
fs.writeFileSync('public/photo-check.html', `<meta charset="utf-8"><style>body{display:grid;grid-template-columns:repeat(auto-fill,200px);gap:12px;font-family:sans-serif}figure{margin:0}img{width:200px;height:200px;object-fit:cover}</style>${cards.join('')}`)
console.log(`\nMissing: ${missing.length ? missing.join(', ') : 'none'}`)
