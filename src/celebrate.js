import confetti from 'canvas-confetti'

// Confetti over the whole screen. Call it after a popup opens, so it falls in front of the popup.
export default function celebrate() {
  document.querySelector('canvas.confetti')?.remove() // one celebration at a time
  const canvas = document.createElement('canvas')
  canvas.className = 'confetti'; canvas.popover = 'manual'
  document.body.append(canvas); canvas.showPopover?.()
  const burst = confetti.create(canvas, { resize: true })
  const go = o => burst({ colors: ['#a24c2e', '#e0a085', '#f2eee3', '#2f7d32'], disableForReducedMotion: true, ...o })
  const first = go({ particleCount: 180, spread: 110, startVelocity: 45, origin: { y: 0.65 } })
  setTimeout(() => Promise.all([first, go({ particleCount: 100, spread: 140, startVelocity: 35, origin: { y: 0.55 } })]).then(() => canvas.remove()), 350)
}
