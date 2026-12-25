<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { Button, Tooltip, useToast } from '@dsh-plugin/dsh-ui-components-vue'
import { IconCheck, IconCopy } from '@dsh-plugin/dsh-ui-components-vue/icons'
import { useI18n } from '../../i18n'

const props = withDefaults(
  defineProps<{
    text: string
    label?: string
    copiedLabel?: string
    variant?: 'primary' | 'secondary' | 'tertiary' | 'outline' | 'ghost'
    size?: 'sm' | 'md' | 'lg'
    iconOnly?: boolean
    toastMessage?: string
  }>(),
  {
    variant: 'secondary',
    size: 'sm',
    iconOnly: false,
  },
)

const { d } = useI18n()
const toast = useToast()
const copied = ref(false)
let resetTimer: number | undefined

const activeLabel = computed(() => props.label ?? d.value.install.copy)
const activeCopiedLabel = computed(() => props.copiedLabel ?? d.value.install.copied)
const currentLabel = computed(() => (
  copied.value ? activeCopiedLabel.value : activeLabel.value
))

function fallbackCopy(value: string): boolean {
  const area = document.createElement('textarea')
  area.value = value
  area.setAttribute('readonly', '')
  area.style.position = 'fixed'
  area.style.left = '-9999px'
  area.style.opacity = '0'
  document.body.appendChild(area)
  area.select()
  let ok = false
  try {
    ok = document.execCommand('copy')
  } finally {
    document.body.removeChild(area)
  }
  return ok
}

async function copy() {
  const value = props.text
  if (!value) return
  let ok = false
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value)
      ok = true
    } else {
      ok = fallbackCopy(value)
    }
  } catch {
    ok = fallbackCopy(value)
  }
  if (!ok) return

  copied.value = true
  toast.success({
    content: props.toastMessage ?? activeCopiedLabel.value,
    duration: 2000,
  })
  window.clearTimeout(resetTimer)
  resetTimer = window.setTimeout(() => {
    copied.value = false
  }, 2000)
}

onBeforeUnmount(() => {
  window.clearTimeout(resetTimer)
})
</script>

<template>
  <Tooltip v-if="iconOnly" :content="currentLabel" mini>
    <Button
      class="copy-btn"
      :class="{ 'copy-btn--copied': copied }"
      :variant="variant"
      :size="size"
      :icon-only="true"
      :aria-label="currentLabel"
      @click.stop="copy"
    >
      <IconCheck v-if="copied" class="copy-btn__icon copy-btn__icon--ok" />
      <IconCopy v-else class="copy-btn__icon" />
    </Button>
  </Tooltip>

  <Button
    v-else
    class="copy-btn"
    :class="{ 'copy-btn--copied': copied }"
    :variant="variant"
    :size="size"
    :aria-label="currentLabel"
    @click.stop="copy"
  >
    <IconCheck v-if="copied" class="copy-btn__icon copy-btn__icon--ok" />
    <IconCopy v-else class="copy-btn__icon" />
    <span class="copy-btn__label">{{ currentLabel }}</span>
  </Button>
</template>

<style scoped>
.copy-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font-family: var(--font-mono);
  white-space: nowrap;
}

.copy-btn__icon {
  font-size: 14px;
  flex: none;
}

.copy-btn__icon--ok {
  color: var(--site-emerald);
}

.copy-btn--copied {
  border-color: color-mix(in srgb, var(--site-emerald) 44%, var(--site-border));
}

.copy-btn__label {
  line-height: 1;
}
</style>
