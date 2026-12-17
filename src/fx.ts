/** Pointer-position confetti: tiny DOM particles animated by CSS, removed after the animation. */
let last = { x: innerWidth / 2, y: innerHeight / 3 }
if (typeof window !== 'undefined') addEventListener('pointerdown', (e) => { last = { x: e.clientX, y: e.clientY } }, { capture: true })
const COLORS = ['#6cbf4b', '#f5c542', '#4fd6e0', '#e0574b', '#ffffff']
export function burst(n = 14, at = last) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i')
    const a = Math.random() * Math.PI * 2, d = 40 + Math.random() * 70
    p.className = 'confetti'
    p.style.cssText = `left:${at.x}px;top:${at.y}px;background:${COLORS[i % COLORS.length]};--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d - 30}px`
    document.body.appendChild(p)
    p.addEventListener('animationend', () => p.remove())
  }
}
