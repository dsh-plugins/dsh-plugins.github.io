<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

withDefaults(
  defineProps<{
    delay?: number
  }>(),
  { delay: 0 },
)

const el = ref<HTMLElement | null>(null)
let observer: IntersectionObserver | null = null

function shouldRevealImmediately(): boolean {
  if (typeof window === 'undefined') return true
  if (new URLSearchParams(window.location.search).has('preview')) return true
  const hashQueryIndex = window.location.hash.indexOf('?')
  if (hashQueryIndex >= 0) {
    const hashParams = new URLSearchParams(window.location.hash.slice(hashQueryIndex))
    if (hashParams.has('preview')) return true
  }
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return true
  return typeof IntersectionObserver === 'undefined'
}

onMounted(() => {
  const node = el.value
  if (!node) return
  if (shouldRevealImmediately()) {
    node.classList.add('is-visible')
    return
  }
  observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          observer?.disconnect()
          observer = null
        }
      }
    },
    { threshold: 0.1, rootMargin: '0px 0px -6% 0px' },
  )
  observer.observe(node)
})

onBeforeUnmount(() => {
  observer?.disconnect()
  observer = null
})
</script>

<template>
  <div ref="el" class="reveal" :style="{ '--reveal-delay': `${delay}ms` }">
    <slot />
  </div>
</template>
