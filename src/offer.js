// Happy hour: a real daily offer. The server checks these same hours, so change it only here.
export const OFFER = { code: 'HAPPYHOUR', percent: 15, from: 16, to: 19 } // 4 pm to 7 pm, India time

// Seconds until the offer ends (when it is on) or starts (when it is off)
export function offerNow(now = Date.now()) {
  const day = 86400, s = Math.floor(now / 1000 + 5.5 * 3600) % day, on = s >= OFFER.from * 3600 && s < OFFER.to * 3600
  return { on, left: ((on ? OFFER.to : OFFER.from) * 3600 - s + day) % day }
}
