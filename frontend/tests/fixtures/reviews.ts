export const REVIEWS = {
  appid: 1091500,
  name: 'Portal',
  languages: [
    { language: 'english', positive: 80, negative: 20, positive_share: 0.8 },
    { language: 'french', positive: 9, negative: 1, positive_share: 0.9 }
  ],
  weeks: [
    { week_start: '2025-01-06', positive: 8, negative: 2, positive_share: 0.8 },
    { week_start: '2025-01-13', positive: 2, negative: 8, positive_share: 0.2 }
  ],
  bombings: [{ week_start: '2025-01-13', positive_share: 0.2, baseline_share: 0.8, drop: 0.6, reviews: 10 }]
}

export const BOMBINGS = [
  { appid: 400, name: 'Portal', week_start: '2025-01-13', positive_share: 0.2, baseline_share: 0.8, drop: 0.6, reviews: 10 }
]

export const RATINGS = [{ appid: 400, name: 'Portal', steam_score: 98, press_score: 90, rawg_rating: null }]

export const WORDS = {
  language: 'english',
  appid: null,
  name: null,
  positive: { reviews: 120, words: [{ word: 'great', count: 40 }, { word: 'fun', count: 10 }] },
  negative: { reviews: 3, words: [] }
}

export const ACHIEVEMENTS = {
  appid: 400,
  name: 'Portal',
  completion_rate: 42.5,
  biggest_drop: { from_achievement: 'Début', to_achievement: 'Milieu', drop: 30 },
  curve: [
    { rank: 1, name: 'Début', percent: 90, is_ending: false },
    { rank: 2, name: 'Fin', percent: 42.5, is_ending: true }
  ]
}

export const LEAST_FINISHED = [
  { appid: 400, name: 'Portal', header_image: '', completion_rate: 4.5, median_percent: 20, achievements: 15 }
]

export const GEMS = {
  is_sample: true,
  genres: ['Action', 'RPG'],
  years: [2020, 2024],
  gem_criteria: { max_price: 10, min_score: 90, max_owners: 500000 },
  games: [
    { appid: 1, name: 'Pépite', header_image: '', price_eur: 5, positive_percent: 96, owners: 20000, genre: 'Action', year: 2020, is_gem: true },
    { appid: 2, name: 'Géant', header_image: '', price_eur: 0, positive_percent: 70, owners: 9000000, genre: 'RPG', year: null, is_gem: false }
  ]
}
