import { computed, ref } from 'vue'
import { fetchCatalog, type CatalogPlugin } from '../api/plugins'

export interface CatalogStats {
  totalPlugins: number
  dshPluginCount: number
  prismCount: number
  withIconsCount: number
  latestUpdatedTs: number
}

const plugins = ref<CatalogPlugin[]>([])
const loading = ref(false)
const error = ref('')
let loaded = false
let pending: Promise<CatalogPlugin[]> | null = null

const stats = computed<CatalogStats>(() => {
  let dshPluginCount = 0
  let prismCount = 0
  let withIconsCount = 0
  let latestUpdatedTs = 0

  for (const item of plugins.value) {
    if (item.scope === '@dsh-plugin') dshPluginCount += 1
    if (item.scope === '@dsh-prism') prismCount += 1
    if (item.icon) withIconsCount += 1
    if (item.latestTimestamp > latestUpdatedTs) latestUpdatedTs = item.latestTimestamp
  }

  return {
    totalPlugins: plugins.value.length,
    dshPluginCount,
    prismCount,
    withIconsCount,
    latestUpdatedTs,
  }
})

async function loadCatalog(force = false): Promise<CatalogPlugin[]> {
  if (loaded && !force) return plugins.value
  if (pending && !force) return pending

  loading.value = true
  error.value = ''
  pending = fetchCatalog()
    .then((list) => {
      plugins.value = list
      loaded = true
      return list
    })
    .catch((err: unknown) => {
      error.value = err instanceof Error ? err.message : String(err)
      return plugins.value
    })
    .finally(() => {
      loading.value = false
      pending = null
    })

  return pending
}

function findById(id: string): CatalogPlugin | undefined {
  return plugins.value.find((item) => item.id === id)
}

export function useCatalog() {
  if (!loaded && !pending) {
    void loadCatalog(false)
  }

  const refresh = () => loadCatalog(true)

  return {
    plugins,
    loading,
    error,
    stats,
    refresh,
    findById,
  }
}
