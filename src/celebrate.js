import confetti from 'canvas-confetti'

export default function celebrate() {
  const go = o => confetti({ colors: ['#a24c2e', '#e0a085', '#f2eee3', '#2f7d32'], zIndex: 1090, disableForReducedMotion: true, ...o })
  go({ particleCount: 180, spread: 110, startVelocity: 45, origin: { y: 0.65 } })
  setTimeout(() => go({ particleCount: 100, spread: 140, startVelocity: 35, origin: { y: 0.55 } }), 350)
}
