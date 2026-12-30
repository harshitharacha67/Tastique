import { useEffect, useRef, useState } from 'react'

export default function Modal({ title, close, children }) {
  const box = useRef()
  useEffect(() => { box.current.showModal() }, [])
  return <dialog ref={box} className="popup" aria-label={title} onClose={close} onClick={e => e.target === box.current && box.current.close()}>
    <div className="popup-body"><h3>{title}</h3>{children}<button className="btn btn-primary" onClick={() => box.current.close()}>Continue</button></div></dialog>
}

// Short messages at the bottom of the screen: toast('Cart cleared.')
export const toast = text => dispatchEvent(new CustomEvent('toast', { detail: text }))
export function Toast() {
  const [text, setText] = useState('')
  useEffect(() => {
    let timer
    const show = e => { setText(e.detail); clearTimeout(timer); timer = setTimeout(() => setText(''), 3500) }
    addEventListener('toast', show)
    return () => { removeEventListener('toast', show); clearTimeout(timer) }
  }, [])
  return <div className="flash" role="status">{text && <p key={text}>{text}</p>}</div>
}
