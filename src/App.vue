<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue'
import { RouterView } from 'vue-router'
import { DshProvider } from '@dsh-plugin/dsh-ui-components-vue'
import { useTheme } from './composables/useTheme'
import { useCatalog } from './composables/useCatalog'
import { useUiOverlays } from './composables/useUiOverlays'
import { useI18n } from './i18n'
import AbyssalCanvas from './components/ui/AbyssalCanvas.vue'
import SiteNav from './components/SiteNav.vue'
import SiteFooter from './components/SiteFooter.vue'
import CommandPalette from './components/CommandPalette.vue'
import PluginDetailDrawer from './components/PluginDetailDrawer.vue'

const { theme } = useTheme()
const { togglePalette } = useUiOverlays()
useI18n()
useCatalog()

function onGlobalKeydown(e: KeyboardEvent) {
  if (e.isComposing || e.altKey || e.shiftKey) return
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    togglePalette()
  }
}

onMounted(() => {
  window.addEventListener('keydown', onGlobalKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onGlobalKeydown)
})
</script>

<template>
  <DshProvider :theme="theme" radius="lg">
    <div class="app-shell">
      <AbyssalCanvas />
      <SiteNav />
      <div class="app-main">
        <RouterView />
      </div>
      <SiteFooter />
      <CommandPalette />
      <PluginDetailDrawer />
    </div>
  </DshProvider>
</template>

<style scoped>
.app-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  position: relative;
}

.app-main {
  flex: 1 0 auto;
  width: 100%;
}
</style>
