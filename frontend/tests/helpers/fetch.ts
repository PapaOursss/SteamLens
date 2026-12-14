const API_BASE = 'http://localhost:8000/api'

export type Answer = unknown | ((query: Record<string, unknown>) => unknown)

export interface ApiCall {
  path: string
  query: Record<string, unknown>
}

const server: { routes: Record<string, Answer>; calls: ApiCall[] } = { routes: {}, calls: [] }

export async function fakeFetch(url: string, options: { query?: Record<string, unknown> } = {}) {
  const path = url.replace(API_BASE, '')
  const query = JSON.parse(JSON.stringify(options.query ?? {}))
  server.calls.push({ path, query })
  if (!(path in server.routes)) throw new Error(`404 ${path}`)
  const answer = server.routes[path]
  return typeof answer === 'function' ? (answer as (q: unknown) => unknown)(query) : answer
}

/** Fausse API : une adresse absente répond par une erreur, comme un serveur éteint. */
export function fakeApi(routes: Record<string, Answer>): ApiCall[] {
  server.routes = routes
  server.calls = []
  return server.calls
}
