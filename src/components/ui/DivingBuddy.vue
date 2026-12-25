<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useId } from 'vue'
import { useI18n } from '../../i18n'

type MoodKey = 'focus' | 'curious' | 'happy' | 'hyper' | 'zen' | 'alert'

interface MoodSpec {
  key: MoodKey
  labelZh: string
  labelEn: string
  gradStart: string
  gradEnd: string
  antenna: string
  dot: string
  mouth: string
  leftEye: string
  rightEye: string
  eyeShape: 'round' | 'arc' | 'line' | 'diamond'
  eyeScaleY: number
}

const MOODS: MoodSpec[] = [
  {
    key: 'focus',
    labelZh: '专注',
    labelEn: 'Focus',
    gradStart: '#2f74ff',
    gradEnd: '#0b47b8',
    antenna: '#14d2e0',
    dot: '#14d2e0',
    mouth: 'M24 44.5c3 2 13 2 16 0',
    leftEye: '24',
    rightEye: '40',
    eyeShape: 'round',
    eyeScaleY: 1,
  },
  {
    key: 'curious',
    labelZh: '好奇',
    labelEn: 'Curious',
    gradStart: '#14d2e0',
    gradEnd: '#0e7490',
    antenna: '#10b981',
    dot: '#10b981',
    mouth: 'M29.5 44.5a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0 -5.2 0',
    leftEye: '24',
    rightEye: '40',
    eyeShape: 'round',
    eyeScaleY: 1.15,
  },
  {
    key: 'happy',
    labelZh: '愉悦',
    labelEn: 'Happy',
    gradStart: '#10b981',
    gradEnd: '#047857',
    antenna: '#6ee7b7',
    dot: '#10b981',
    mouth: 'M22 43.5c3.5 4.2 16.5 4.2 20 0',
    leftEye: '24',
    rightEye: '40',
    eyeShape: 'arc',
    eyeScaleY: 1,
  },
  {
    key: 'hyper',
    labelZh: '高能',
    labelEn: 'Hyper',
    gradStart: '#f59e0b',
    gradEnd: '#b45309',
    antenna: '#fde68a',
    dot: '#f59e0b',
    mouth: 'M22 43c3.5 4.6 16.5 4.6 20 0z',
    leftEye: '24',
    rightEye: '40',
    eyeShape: 'diamond',
    eyeScaleY: 1,
  },
  {
    key: 'zen',
    labelZh: '禅定',
    labelEn: 'Zen',
    gradStart: '#0891b2',
    gradEnd: '#164e63',
    antenna: '#5eead4',
    dot: '#0891b2',
    mouth: 'M26 44.5h12',
    leftEye: '24',
    rightEye: '40',
    eyeShape: 'line',
    eyeScaleY: 1,
  },
  {
    key: 'alert',
    labelZh: '警觉',
    labelEn: 'Alert',
    gradStart: '#f97316',
    gradEnd: '#c2410c',
    antenna: '#fef08a',
    dot: '#f97316',
    mouth: 'M25 45h14',
    leftEye: '24',
    rightEye: '40',
    eyeShape: 'round',
    eyeScaleY: 1.2,
  },
]

const props = withDefaults(
  defineProps<{
    size?: number | string
    interactive?: boolean
    showMoodLabel?: boolean
  }>(),
  {
    size: 32,
    interactive: true,
    showMoodLabel: false,
  },
)

const emit = defineEmits<{
  (e: 'mood-change', mood: string): void
}>()

const { lang } = useI18n()
const rawId = useId()
const gradId = `buddy-head-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`

const svgRef = ref<SVGSVGElement | null>(null)
const moodIndex = ref(0)
const popping = ref(false)
const pupilX = ref(0)
const pupilY = ref(0)

const currentMood = computed(() => MOODS[moodIndex.value] ?? MOODS[0]!)
const moodLabel = computed(() => (
  lang.value === 'zh' ? currentMood.value.labelZh : currentMood.value.labelEn
))
const numericSize = computed(() => (
  typeof props.size === 'number' ? `${props.size}px` : props.size
))

let targetX = 0
let targetY = 0
let rafId: number | null = null
let popTimer: number | undefined
let reducedMotion = false
let motionQuery: MediaQueryList | null = null

function updateReducedMotion() {
  reducedMotion = Boolean(motionQuery?.matches)
  if (reducedMotion) {
    targetX = 0
    targetY = 0
    pupilX.value = 0
    pupilY.value = 0
    if (rafId !== null) {
      cancelAnimationFrame(rafId)
      rafId = null
    }
  }
}

function tickPupil() {
  const dx = targetX - pupilX.value
  const dy = targetY - pupilY.value
  pupilX.value += dx * 0.18
  pupilY.value += dy * 0.18
  if (Math.abs(dx) > 0.02 || Math.abs(dy) > 0.02) {
    rafId = requestAnimationFrame(tickPupil)
  } else {
    pupilX.value = targetX
    pupilY.value = targetY
    rafId = null
  }
}

function onPointerMove(e: PointerEvent) {
  if (reducedMotion || document.hidden) return
  const el = svgRef.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  if (rect.width === 0 || rect.height === 0) return
  const cx = rect.left + rect.width / 2
  const cy = rect.top + rect.height / 2
  const vx = e.clientX - cx
  const vy = e.clientY - cy
  const dist = Math.hypot(vx, vy)
  const maxShift = 2.6
  const ratio = Math.min(dist / 220, 1)
  if (dist > 0.5) {
    targetX = (vx / dist) * maxShift * ratio
    targetY = (vy / dist) * maxShift * ratio
  } else {
    targetX = 0
    targetY = 0
  }
  if (rafId === null) {
    rafId = requestAnimationFrame(tickPupil)
  }
}

function cycleMood() {
  if (!props.interactive) return
  moodIndex.value = (moodIndex.value + 1) % MOODS.length
  emit('mood-change', currentMood.value.key)
  if (!reducedMotion) {
    popping.value = false
    requestAnimationFrame(() => {
      popping.value = true
      window.clearTimeout(popTimer)
      popTimer = window.setTimeout(() => {
        popping.value = false
      }, 420)
    })
  }
}

onMounted(() => {
  motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  updateReducedMotion()
  motionQuery.addEventListener('change', updateReducedMotion)
  window.addEventListener('pointermove', onPointerMove, { passive: true })
})

onBeforeUnmount(() => {
  motionQuery?.removeEventListener('change', updateReducedMotion)
  window.removeEventListener('pointermove', onPointerMove)
  if (rafId !== null) {
    cancelAnimationFrame(rafId)
    rafId = null
  }
  window.clearTimeout(popTimer)
})
</script>

<template>
  <component
    :is="interactive ? 'button' : 'span'"
    :type="interactive ? 'button' : undefined"
    class="buddy-wrap"
    :class="{ 'buddy-wrap--interactive': interactive }"
    :aria-label="interactive ? `DivingBuddy: ${moodLabel}` : undefined"
    :aria-hidden="!interactive ? 'true' : undefined"
    @click="cycleMood"
  >
    <svg
      ref="svgRef"
      :style="{ width: numericSize, height: numericSize }"
      viewBox="0 0 64 64"
      fill="none"
      class="buddy-svg"
      :class="{ 'buddy-svg--pop': popping }"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          :id="gradId"
          x1="8"
          y1="16"
          x2="56"
          y2="56"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" :stop-color="currentMood.gradStart" />
          <stop offset="1" :stop-color="currentMood.gradEnd" />
        </linearGradient>
      </defs>
      <g class="buddy-body">
        <line
          x1="32"
          y1="11"
          x2="32"
          y2="20"
          :stroke="currentMood.gradStart"
          stroke-width="3"
          stroke-linecap="round"
        />
        <circle class="buddy-antenna" cx="32" cy="8.5" r="3.4" :fill="currentMood.antenna" />
        <rect x="10" y="20" width="44" height="34" rx="12" :fill="`url(#${gradId})`" />
        <rect
          x="10.75"
          y="20.75"
          width="42.5"
          height="32.5"
          rx="11.25"
          stroke="rgba(255,255,255,0.22)"
          stroke-width="1.5"
        />
        <g class="buddy-eyes">
          <template v-if="currentMood.eyeShape === 'round'">
            <ellipse
              cx="24"
              cy="34"
              rx="4.8"
              :ry="4.5 * currentMood.eyeScaleY"
              fill="#f8fafc"
            />
            <ellipse
              cx="40"
              cy="34"
              rx="4.8"
              :ry="4.5 * currentMood.eyeScaleY"
              fill="#f8fafc"
            />
            <circle
              :cx="24 + pupilX"
              :cy="34 + pupilY"
              r="2.1"
              fill="#0b1322"
            />
            <circle
              :cx="40 + pupilX"
              :cy="34 + pupilY"
              r="2.1"
              fill="#0b1322"
            />
          </template>
          <template v-else-if="currentMood.eyeShape === 'arc'">
            <path
              d="M19.5 35.5c1.6-3.2 7.4-3.2 9 0"
              stroke="#f8fafc"
              stroke-width="2.8"
              stroke-linecap="round"
              fill="none"
            />
            <path
              d="M35.5 35.5c1.6-3.2 7.4-3.2 9 0"
              stroke="#f8fafc"
              stroke-width="2.8"
              stroke-linecap="round"
              fill="none"
            />
          </template>
          <template v-else-if="currentMood.eyeShape === 'diamond'">
            <path d="M24 29.2l4.4 4.8-4.4 4.8-4.4-4.8z" fill="#f8fafc" />
            <path d="M40 29.2l4.4 4.8-4.4 4.8-4.4-4.8z" fill="#f8fafc" />
            <circle :cx="24 + pupilX * 0.5" :cy="34 + pupilY * 0.5" r="1.6" fill="#0b1322" />
            <circle :cx="40 + pupilX * 0.5" :cy="34 + pupilY * 0.5" r="1.6" fill="#0b1322" />
          </template>
          <template v-else>
            <path
              d="M19.5 34.5h9"
              stroke="#f8fafc"
              stroke-width="2.8"
              stroke-linecap="round"
            />
            <path
              d="M35.5 34.5h9"
              stroke="#f8fafc"
              stroke-width="2.8"
              stroke-linecap="round"
            />
          </template>
        </g>
        <path
          :d="currentMood.mouth"
          stroke="#f8fafc"
          stroke-width="2.5"
          stroke-linecap="round"
          stroke-linejoin="round"
          :fill="currentMood.key === 'hyper' ? 'rgba(248,250,252,0.85)' : 'none'"
        />
        <circle cx="18.5" cy="41.5" r="1.6" fill="#f8fafc" opacity="0.45" />
        <circle cx="45.5" cy="41.5" r="1.6" fill="#f8fafc" opacity="0.45" />
      </g>
    </svg>

    <span v-if="showMoodLabel" class="buddy-mood">
      <span class="buddy-mood__dot" :style="{ backgroundColor: currentMood.dot }" />
      <span>{{ moodLabel }}</span>
    </span>
  </component>
</template>

<style scoped>
.buddy-wrap {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  vertical-align: middle;
}

.buddy-wrap--interactive {
  cursor: pointer;
  border-radius: var(--r-md);
  transition: transform var(--dur-fast) var(--ease-out);
}

.buddy-wrap--interactive:hover .buddy-svg {
  transform: scale(1.06);
}

.buddy-wrap--interactive:active .buddy-svg {
  transform: scale(0.94);
}

.buddy-svg {
  display: block;
  flex: none;
  transition: transform var(--dur-fast) var(--ease-out);
}

.buddy-svg--pop {
  animation: buddy-pop 0.42s cubic-bezier(0.22, 1.4, 0.36, 1);
}

.buddy-body {
  transform-origin: 32px 52px;
  animation: buddy-bob 2.2s ease-in-out infinite;
}

.buddy-eyes {
  transform-box: fill-box;
  transform-origin: center;
  animation: buddy-blink 4.4s infinite;
}

.buddy-antenna {
  animation: buddy-pulse 2.6s ease-in-out infinite;
}

.buddy-mood {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 2px 10px;
  border-radius: var(--r-full);
  border: 1px solid var(--site-border);
  background: var(--surface-secondary);
  color: var(--site-ink-2);
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 600;
  line-height: 1.5;
  white-space: nowrap;
}

.buddy-mood__dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  flex: none;
}

@keyframes buddy-bob {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-2px); }
}

@keyframes buddy-blink {
  0%, 90%, 100% { transform: scaleY(1); }
  93%, 96% { transform: scaleY(0.1); }
}

@keyframes buddy-pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.38; }
}

@keyframes buddy-pop {
  0% { transform: scale(1, 1); }
  28% { transform: scale(1.14, 0.86); }
  58% { transform: scale(0.94, 1.08); }
  100% { transform: scale(1, 1); }
}

@media (prefers-reduced-motion: reduce) {
  .buddy-body,
  .buddy-eyes,
  .buddy-antenna,
  .buddy-svg--pop {
    animation: none;
  }

  .buddy-wrap--interactive:hover .buddy-svg,
  .buddy-wrap--interactive:active .buddy-svg {
    transform: none;
  }
}
</style>
