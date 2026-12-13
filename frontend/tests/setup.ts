import { vi } from 'vitest'

// Nuxt importe sa fonction de requête : c'est elle qu'on remplace, aucun test ne sort sur le réseau.
vi.mock('#build/fetch', async () => {
  const { fakeFetch } = await import('./helpers/fetch')
  vi.stubGlobal('$fetch', fakeFetch)
  return { $fetch: fakeFetch }
})
