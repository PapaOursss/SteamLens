export const TREEMAP = {
  name: 'Genres',
  children: [
    { id: 'action', name: 'Action', games: 100, owners: 5000, score: 75, children: [{ id: 'action-fps', name: 'FPS', games: 40, owners: 2000, score: 0, votes: 3 }] }
  ]
}

export const STREAMGRAPH = {
  years: [2024, 2025],
  genres: ['Action', 'RPG'],
  series: [[10, 20], [5, 6]],
  events: [{ year: 2024, title: 'Steam Deck OLED', description: 'Une description.' }]
}

export const SUNBURST = {
  name: 'IGDB',
  children: [{ name: 'Action', games: 3, owners: 30, children: [{ name: 'Horreur', games: 1, owners: 10, value: 1 }] }]
}

export const TAG_NETWORK = {
  nodes: [
    { id: 1, name: 'FPS', games: 30, community: 0 },
    { id: 2, name: 'Coop', games: 10, community: 1 }
  ],
  edges: [{ source: 1, target: 2, weight: 5 }]
}

export const GAME_MAP = {
  families: ['Action', 'RPG'],
  points: [
    { appid: 400, name: 'Portal', x: 1, y: 2, family: 'Action', owners: 1000000 },
    { appid: 2, name: 'Autre', x: -1, y: 0, family: 'RPG', owners: null }
  ]
}

export const TASTES = {
  genres: ['Action', 'RPG'],
  countries: [
    { iso3: 'FRA', name: 'France', dominant: 'Action', reviews: 1200, languages: ['french'], genres: [{ genre: 'Action', share: 0.4, index: 1.256 }] },
    { iso3: 'JPN', name: 'Japon', dominant: 'RPG', reviews: 300, languages: ['japanese'], genres: [{ genre: 'RPG', share: 0.5, index: 2 }] }
  ]
}

export const STUDIOS = {
  is_sample: true,
  countries: [
    { iso3: 'USA', name: 'États-Unis', studios: 12, games: 40, favorite_genre: 'Action', favorite_index: 1.4, top_genres: [], top_studios: [{ name: 'Valve', games: 9 }] },
    { iso3: 'FRA', name: 'France', studios: 1, games: 2, favorite_genre: null, favorite_index: null, top_genres: [], top_studios: [] }
  ]
}

export const PROFILES = {
  sample: { date: '2025-03-01', games: 20, profiles: 1500, without_country: 900, without_country_share: 0.6, unmapped_country: 3 },
  countries: [{ iso3: 'FRA', name: 'France', profiles: 100, share: 0.167 }],
  by_genre: [{ genre: 'Action', profiles: 80, top_country: 'France', top_country_share: 0.25 }]
}
