import { enableAutoUnmount } from '@vue/test-utils'
import { afterEach, vi } from 'vitest'

// Une page restée montée continuerait d'appeler l'API du test suivant.
enableAutoUnmount(afterEach)

// Nuxt importe sa fonction de requête : c'est elle qu'on remplace, aucun test ne sort sur le réseau.
vi.mock('#build/fetch', async () => {
  const { fakeFetch } = await import('./helpers/fetch')
  vi.stubGlobal('$fetch', fakeFetch)
  return { $fetch: fakeFetch }
})
