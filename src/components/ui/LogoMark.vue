<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    size?: number | string
  }>(),
  { size: 32 },
)

const dimension = computed(() => (
  typeof props.size === 'number' ? `${props.size}px` : props.size
))
</script>

<template>
  <span
    class="logo-mark-frame"
    :style="{ width: dimension, height: dimension }"
    aria-hidden="true"
  >
    <img
      class="logo-mark-img"
      src="/logo-avatar.png"
      alt="dsh-plugins"
    />
  </span>
</template>

<style scoped>
.logo-mark-frame {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  border-radius: 26%;
  overflow: hidden;
  border: 1px solid color-mix(in srgb, var(--site-cyan) 32%, var(--site-border));
  background: var(--surface-secondary);
  box-shadow:
    0 1px 0 0 rgb(255 255 255 / 0.14) inset,
    0 4px 14px -6px rgb(47 116 255 / 0.35);
}

.logo-mark-img {
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
}
</style>
