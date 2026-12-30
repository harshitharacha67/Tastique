import Modal from './Modal.jsx'
import { COUPONS } from './pricing.js'

export default function CouponApplied({ code, saved, close }) {
  return <Modal title={`You saved ₹${saved}`} close={close}><p><b>{code}</b> is applied. {COUPONS[code]}.</p></Modal>
}
