export interface SpotlightOptions {
  tilt?: boolean
  maxTilt?: number
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function onSpotlightMove(e: MouseEvent, options?: SpotlightOptions): void {
  if (prefersReducedMotion()) return
  const el = e.currentTarget
  if (!(el instanceof HTMLElement)) return

  const rect = el.getBoundingClientRect()
  if (rect.width <= 0 || rect.height <= 0) return

  const x = e.clientX - rect.left
  const y = e.clientY - rect.top
  el.style.setProperty('--mx', `${x.toFixed(1)}px`)
  el.style.setProperty('--my', `${y.toFixed(1)}px`)

  if (options?.tilt) {
    const maxTilt = options.maxTilt ?? 5
    const nx = (x / rect.width) * 2 - 1
    const ny = (y / rect.height) * 2 - 1
    const rx = (-ny * maxTilt).toFixed(2)
    const ry = (nx * maxTilt).toFixed(2)
    el.style.setProperty('--rx', `${rx}deg`)
    el.style.setProperty('--ry', `${ry}deg`)
  }
}

export function onSpotlightLeave(e: MouseEvent): void {
  const el = e.currentTarget
  if (!(el instanceof HTMLElement)) return
  el.style.setProperty('--rx', '0deg')
  el.style.setProperty('--ry', '0deg')
  el.style.removeProperty('--mx')
  el.style.removeProperty('--my')
}
