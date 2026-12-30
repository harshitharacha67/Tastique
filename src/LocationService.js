// Phone GPS to a street address, looked up on OpenStreetMap
export async function findAddress() {
  if (!navigator.geolocation) throw Error('This browser cannot share your location. Type your address instead.')
  const { coords } = await new Promise((ok, no) => navigator.geolocation.getCurrentPosition(ok, e => no(Error(e.code === 1 ? 'Location is blocked. Allow it in your browser, or type your address.' : 'We could not find your location. Type your address instead.')), { enableHighAccuracy: true, timeout: 15000 }))
  const pin = { lat: +coords.latitude.toFixed(6), lon: +coords.longitude.toFixed(6) }
  const data = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${pin.lat}&lon=${pin.lon}`).then(r => r.json()).catch(() => ({}))
  return { pin, address: data.display_name?.slice(0, 300) }
}
