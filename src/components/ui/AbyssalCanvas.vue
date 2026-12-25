<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useTheme } from '../../composables/useTheme'

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  radius: number
  depth: number
  phase: number
  tint: 'cobalt' | 'cyan'
}

interface WaveBand {
  baseRatio: number
  amp: number
  freq: number
  speed: number
  phase: number
  thickness: number
  tint: 'cobalt' | 'cyan'
  alphaDark: number
  alphaLight: number
}

const WAVE_BANDS: WaveBand[] = [
  {
    baseRatio: 0.22,
    amp: 46,
    freq: 0.0021,
    speed: 0.00028,
    phase: 0.2,
    thickness: 140,
    tint: 'cobalt',
    alphaDark: 0.085,
    alphaLight: 0.065,
  },
  {
    baseRatio: 0.42,
    amp: 58,
    freq: 0.0016,
    speed: -0.00022,
    phase: 1.9,
    thickness: 170,
    tint: 'cyan',
    alphaDark: 0.06,
    alphaLight: 0.05,
  },
  {
    baseRatio: 0.66,
    amp: 42,
    freq: 0.0024,
    speed: 0.00018,
    phase: 3.4,
    thickness: 155,
    tint: 'cobalt',
    alphaDark: 0.07,
    alphaLight: 0.048,
  },
  {
    baseRatio: 0.84,
    amp: 34,
    freq: 0.0029,
    speed: -0.00015,
    phase: 5.1,
    thickness: 120,
    tint: 'cyan',
    alphaDark: 0.048,
    alphaLight: 0.04,
  },
]

const { theme } = useTheme()
const canvasRef = ref<HTMLCanvasElement | null>(null)

let ctx: CanvasRenderingContext2D | null = null
let width = 0
let height = 0
let dpr = 1
let particles: Particle[] = []
let rafId: number | null = null
let reducedMotion = false
let motionQuery: MediaQueryList | null = null

const pointer = {
  x: -9999,
  y: -9999,
  active: false,
}

function seedParticles() {
  const count = width < 720 ? 28 : 48
  particles = Array.from({ length: count }, () => {
    const depth = 0.35 + Math.random() * 0.65
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.14 * depth,
      vy: -(0.06 + Math.random() * 0.18) * depth,
      radius: (1.1 + Math.random() * 1.9) * depth,
      depth,
      phase: Math.random() * Math.PI * 2,
      tint: Math.random() > 0.45 ? 'cyan' : 'cobalt',
    }
  })
}

function resize() {
  const canvas = canvasRef.value
  if (!canvas) return
  width = window.innerWidth
  height = window.innerHeight
  dpr = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = Math.max(1, Math.floor(width * dpr))
  canvas.height = Math.max(1, Math.floor(height * dpr))
  canvas.style.width = `${width}px`
  canvas.style.height = `${height}px`
  ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }
  seedParticles()
  if (reducedMotion) {
    drawFrame(performance.now(), false)
  }
}

function rgbFor(tint: 'cobalt' | 'cyan', isDark: boolean): string {
  if (tint === 'cobalt') {
    return isDark ? '47, 116, 255' : '29, 94, 240'
  }
  return isDark ? '20, 210, 224' : '8, 145, 178'
}

function drawFrame(time: number, animate: boolean) {
  if (!ctx || width <= 0 || height <= 0) return
  const isDark = theme.value === 'dark'

  ctx.fillStyle = isDark ? '#06090f' : '#f4f6fa'
  ctx.fillRect(0, 0, width, height)

  const poolA = ctx.createRadialGradient(
    width * 0.18,
    height * 0.08,
    0,
    width * 0.18,
    height * 0.08,
    Math.max(width, height) * 0.56,
  )
  poolA.addColorStop(0, isDark ? 'rgba(47, 116, 255, 0.13)' : 'rgba(29, 94, 240, 0.085)')
  poolA.addColorStop(1, 'rgba(0, 0, 0, 0)')
  ctx.fillStyle = poolA
  ctx.fillRect(0, 0, width, height)

  const poolB = ctx.createRadialGradient(
    width * 0.84,
    height * 0.22,
    0,
    width * 0.84,
    height * 0.22,
    Math.max(width, height) * 0.48,
  )
  poolB.addColorStop(0, isDark ? 'rgba(20, 210, 224, 0.09)' : 'rgba(8, 145, 178, 0.068)')
  poolB.addColorStop(1, 'rgba(0, 0, 0, 0)')
  ctx.fillStyle = poolB
  ctx.fillRect(0, 0, width, height)

  const step = width < 720 ? 48 : 36
  for (const band of WAVE_BANDS) {
    const baseY = height * band.baseRatio
    const color = rgbFor(band.tint, isDark)
    const alpha = isDark ? band.alphaDark : band.alphaLight
    const t = time * band.speed + band.phase

    ctx.beginPath()
    for (let x = -step; x <= width + step; x += step) {
      let y =
        baseY +
        Math.sin(x * band.freq + t) * band.amp +
        Math.cos(x * band.freq * 0.58 - t * 1.15) * (band.amp * 0.46)
      if (pointer.active) {
        const dx = x - pointer.x
        const dy = y - pointer.y
        const d2 = dx * dx + dy * dy
        if (d2 < 67600) {
          const pull = (1 - Math.sqrt(d2) / 260) * 18
          y += dy >= 0 ? pull : -pull
        }
      }
      if (x === -step) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }

    const grad = ctx.createLinearGradient(0, baseY - band.thickness, 0, baseY + band.thickness)
    grad.addColorStop(0, `rgba(${color}, 0)`)
    grad.addColorStop(0.5, `rgba(${color}, ${alpha})`)
    grad.addColorStop(1, `rgba(${color}, 0)`)
    ctx.strokeStyle = grad
    ctx.lineWidth = band.thickness
    ctx.lineCap = 'round'
    ctx.stroke()

    ctx.strokeStyle = `rgba(${color}, ${alpha * (isDark ? 1.5 : 1.15)})`
    ctx.lineWidth = 1.1
    ctx.stroke()
  }

  for (const p of particles) {
    if (animate) {
      p.x += p.vx
      p.y += p.vy
      if (pointer.active) {
        const dx = p.x - pointer.x
        const dy = p.y - pointer.y
        const dist = Math.hypot(dx, dy)
        if (dist > 0.5 && dist < 160) {
          const force = (1 - dist / 160) * 0.28 * p.depth
          p.x += (dx / dist) * force
          p.y += (dy / dist) * force
        }
      }
      if (p.y < -12) {
        p.y = height + 12
        p.x = Math.random() * width
      }
      if (p.x < -12) p.x = width + 12
      if (p.x > width + 12) p.x = -12
    }

    const shimmer = 0.55 + 0.45 * Math.sin(time * 0.0014 + p.phase)
    const color = rgbFor(p.tint, isDark)
    const alpha = (isDark ? 0.36 : 0.22) * p.depth * shimmer
    ctx.beginPath()
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2)
    ctx.fillStyle = `rgba(${color}, ${alpha})`
    ctx.fill()
  }
}

function stopLoop() {
  if (rafId !== null) {
    cancelAnimationFrame(rafId)
    rafId = null
  }
}

function loop(time: number) {
  if (reducedMotion || document.hidden) {
    stopLoop()
    return
  }
  drawFrame(time, true)
  rafId = requestAnimationFrame(loop)
}

function startLoop() {
  stopLoop()
  if (reducedMotion) {
    drawFrame(performance.now(), false)
    return
  }
  if (!document.hidden) {
    rafId = requestAnimationFrame(loop)
  }
}

function onVisibilityChange() {
  if (document.hidden) {
    stopLoop()
  } else {
    startLoop()
  }
}

function onReducedMotionChange() {
  reducedMotion = Boolean(motionQuery?.matches)
  startLoop()
}

function onPointerMove(e: PointerEvent) {
  pointer.x = e.clientX
  pointer.y = e.clientY
  pointer.active = true
}

function onPointerLeave() {
  pointer.active = false
}

watch(theme, () => {
  if (reducedMotion) {
    drawFrame(performance.now(), false)
  }
})

onMounted(() => {
  motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  reducedMotion = motionQuery.matches
  resize()
  startLoop()
  motionQuery.addEventListener('change', onReducedMotionChange)
  document.addEventListener('visibilitychange', onVisibilityChange)
  window.addEventListener('resize', resize, { passive: true })
  window.addEventListener('pointermove', onPointerMove, { passive: true })
  window.addEventListener('pointerleave', onPointerLeave, { passive: true })
})

onBeforeUnmount(() => {
  stopLoop()
  motionQuery?.removeEventListener('change', onReducedMotionChange)
  document.removeEventListener('visibilitychange', onVisibilityChange)
  window.removeEventListener('resize', resize)
  window.removeEventListener('pointermove', onPointerMove)
  window.removeEventListener('pointerleave', onPointerLeave)
})
</script>

<template>
  <canvas ref="canvasRef" class="abyssal-canvas" aria-hidden="true" />
</template>

<style scoped>
.abyssal-canvas {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: -1;
  pointer-events: none;
  display: block;
}
</style>
