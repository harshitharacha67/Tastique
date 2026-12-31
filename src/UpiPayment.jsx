import { QRCodeSVG } from 'qrcode.react'
import { toast } from './Modal.jsx'
import { upiLink } from './payment.js'
import { rupees } from './menu.js'

export default function UpiPayment({ id, total, value, onChange }) {
  const link = upiLink(id, total)
  const copy = () => navigator.clipboard.writeText(id).then(() => toast('UPI ID copied.')).catch(() => toast('Copying is blocked. Select the UPI ID instead.'))
  return <div className="upi">
    <p>Pay <b>{rupees(total)}</b> to <b>{id}</b> <button className="btn btn-link btn-sm" type="button" onClick={copy}>Copy</button></p>
    <QRCodeSVG value={link} size={210} marginSize={3} title="UPI payment QR code" />
    <a className="link" href={link}>On your phone? Open a UPI app</a>
    <label className="form-label">UPI reference number (12 digits)<input className="form-control" value={value} onChange={onChange} inputMode="numeric" pattern="\d{12}" title="The 12-digit number shown in your payment app" required /></label>
    <small>Pay first, then enter the number from your payment app. We check every payment by hand.</small></div>
}
