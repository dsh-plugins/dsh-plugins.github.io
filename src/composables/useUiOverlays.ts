import { ref } from 'vue'
import type { CatalogPlugin } from '../api/plugins'
import { useCatalog } from './useCatalog'

const paletteOpen = ref(false)
const drawerOpen = ref(false)
const activePlugin = ref<CatalogPlugin | null>(null)

export function useUiOverlays() {
  const catalog = useCatalog()

  const openPalette = () => {
    paletteOpen.value = true
  }

  const closePalette = () => {
    paletteOpen.value = false
  }

  const togglePalette = () => {
    paletteOpen.value = !paletteOpen.value
  }

  const openPluginDrawer = (plugin: CatalogPlugin) => {
    activePlugin.value = plugin
    drawerOpen.value = true
  }

  const openPluginById = async (id: string): Promise<boolean> => {
    if (!catalog.plugins.value.length) {
      await catalog.refresh()
    }
    const found = catalog.findById(id)
    if (!found) return false
    openPluginDrawer(found)
    return true
  }

  const closePluginDrawer = () => {
    drawerOpen.value = false
  }

  return {
    paletteOpen,
    openPalette,
    closePalette,
    togglePalette,
    activePlugin,
    drawerOpen,
    openPluginDrawer,
    openPluginById,
    closePluginDrawer,
  }
}
