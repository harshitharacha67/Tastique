import { useEffect, useState } from 'react'
import { OFFER, offerNow } from './offer.js'

export default function OfferTimer() {
  const [{ on, left }, set] = useState(() => offerNow())
  useEffect(() => { const t = setInterval(() => set(offerNow()), 1000); return () => clearInterval(t) }, [])
  const two = n => String(Math.floor(n)).padStart(2, '0'), time = `${two(left / 3600)}:${two(left / 60 % 60)}:${two(left % 60)}`
  return <p className="offer">{on ? <>Happy hour is on. {OFFER.percent}% off with <b>{OFFER.code}</b>. Ends in</> : <>Happy hour, {OFFER.percent}% off, starts in</>} <time>{time}</time></p>
}
