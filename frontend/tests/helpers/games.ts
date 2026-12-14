export const PORTAL = {
  appid: 400,
  name: 'Portal',
  header_image: '',
  is_free: false,
  short_description: 'Un jeu de portails.',
  developers: ['Valve'],
  genres: ['Action', 'Réflexion'],
  positive_share: 98.5,
  metacritic_score: 90,
  release_date: '2007-10-10'
}

export const DNA = [
  { key: 'rating', score: 90, raw: 98.4 },
  { key: 'price', score: 10, raw: 0 },
  { key: 'lifespan', score: null, raw: null }
]

export const PLAYERS = [
  { taken_at: '2024-01-02T00:00:00Z', players: 100 },
  { taken_at: '2024-01-03T00:00:00Z', players: 200 },
  { taken_at: '2025-02-01T00:00:00Z', players: 40 }
]

export const HISTORY = {
  currency: 'EUR',
  changes: [{ changed_at: '2024-01-01T00:00:00Z', price: 9.75, regular: 9.75 }]
}

export const WORLD = {
  type: 'FeatureCollection',
  features: [
    { type: 'Feature', properties: { iso3: 'FRA' }, geometry: { type: 'Polygon', coordinates: [[[0, 0], [1, 0], [1, 1], [0, 0]]] } }
  ]
}
