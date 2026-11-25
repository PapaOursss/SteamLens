import type { MaybeRefOrGetter } from 'vue'

const NOT_FOUND = 404

/**
 * Lit une ressource de l'API depuis le navigateur (le serveur Nuxt n'atteint pas toujours le
 * backend, en conteneur par exemple). `isLoading` vaut aussi pour l'attente avant le premier appel.
 * Un 404 (jeu pas encore suivi) n'est pas une panne : `hasError` reste faux, `isMissing` le dit et
 * `data` reste vide, ce qui affiche le message « pas encore de données » de la page.
 */
export function useApiResource<T>(
  endpoint: MaybeRefOrGetter<string>,
  query?: MaybeRefOrGetter<Record<string, string | number | undefined>>
) {
  const config = useRuntimeConfig()
  const url = computed(() => `${config.public.apiBase}${toValue(endpoint)}`)
  const { data, status, error, refresh } = useFetch<T>(url, {
    query: computed(() => (query ? toValue(query) : {})),
    server: false,
    lazy: true,
    dedupe: 'cancel'
  })

  const isMissing = computed(() => error.value?.statusCode === NOT_FOUND)

  return {
    data,
    refresh,
    isLoading: computed(() => status.value === 'idle' || status.value === 'pending'),
    isMissing,
    hasError: computed(() => status.value === 'error' && !isMissing.value)
  }
}
