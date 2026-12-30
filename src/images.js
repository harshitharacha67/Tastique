import { createContext, useEffect, useState } from 'react'
import { all } from './menu.js'

export const Photos = createContext({})

// Backup: search Wikimedia Commons when Wikipedia has no photo for a title
const searchOnly = ['Pepperoni pizza']
async function searchPhoto(title) {
  const q = new URLSearchParams({ action: 'query', generator: 'search', gsrnamespace: 6, gsrlimit: 1, gsrsearch: 'filetype:bitmap ' + title.replace(/ as food| \(.*\)/g, ''), prop: 'imageinfo', iiprop: 'url', iiurlwidth: 960, format: 'json', origin: '*' })
  const data = await (await fetch('https://commons.wikimedia.org/w/api.php?' + q)).json()
  return Object.values(data.query?.pages || {})[0]?.imageinfo?.[0]?.thumburl
}

export function usePhotos() {
  const [map, setMap] = useState({})
  useEffect(() => {
    const titles = [...new Set([...all.flatMap(d => [d.wiki, ...d.ing]), 'Chef', 'Spice', 'Wood-fired oven'])]
    fetch('/photos.json').then(r => r.json()).catch(() => ({})).then(saved => {
    setMap(saved)
    const wanted = titles.filter(t => !saved[t])
    for (let i = 0; i < wanted.length; i += 40) {
      const part = wanted.slice(i, i + 40)
      const q = new URLSearchParams({ action: 'query', prop: 'pageimages', piprop: 'thumbnail', pithumbsize: 960, pilimit: 50, redirects: 1, format: 'json', origin: '*', titles: part.join('|') })
      fetch('https://en.wikipedia.org/w/api.php?' + q).then(r => r.json()).then(async ({ query }) => {
        const step = Object.fromEntries([...(query.normalized || []), ...(query.redirects || [])].map(x => [x.from, x.to]))
        const img = Object.fromEntries(Object.values(query.pages).map(p => [p.title, p.thumbnail?.source]))
        const found = part.map(t => { let k = t; for (let n = 0; n < 3 && step[k]; n++) k = step[k]; return [t, searchOnly.includes(t) ? undefined : img[k]] })
        setMap(m => ({ ...m, ...Object.fromEntries(found) }))
        for (const [t, src] of found) {
          if (src) continue
          const backup = await searchPhoto(t).catch(() => {})
          if (backup) setMap(m => ({ ...m, [t]: backup }))
        }
      }).catch(() => {})
    }
    })
  }, [])
  return map
}
