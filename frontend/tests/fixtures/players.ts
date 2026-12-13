export const TWITCH = {
  is_sample: true,
  taken_at: '2025-03-01T10:00:00Z',
  top: [
    { rank: 1, name: 'Portal', appid: 400, box_art_url: '', viewers: 12000, streams: 300 },
    { rank: 2, name: 'Just Chatting', appid: null, box_art_url: '', viewers: 900, streams: 40 }
  ],
  languages: [{ language: 'fr', share: 12.5 }, { language: 'other', share: 3 }]
}

export const RACE = {
  is_sample: true,
  months: ['2024-01', '2024-02'],
  timeline: {
    '2024-01': [{ appid: 730, name: 'Counter-Strike', players: 900 }, { appid: 570, name: 'Dota 2', players: 700 }],
    '2024-02': [{ appid: 570, name: 'Dota 2', players: 950 }, { appid: 730, name: 'Counter-Strike', players: 800 }]
  }
}

export const HYPE = {
  watched_more: [{ appid: 1, name: 'Vu', header_image: '', viewers: 5000, players: 100, hype_ratio: 50 }],
  played_in_silence: [{ appid: 2, name: 'Joué', header_image: '', viewers: 10, players: 4000, hype_ratio: 0.0025 }]
}

const lastImport = { started_at: null, finished_at: '2025-03-01T10:00:00Z', rows: 1234, succeeded: true }

export const SOURCES = {
  pipeline: { steps: [{ step: 1, name: 'Collecte', description: 'On lit.' }] },
  sources: [
    { key: 'twitch', name: 'Twitch', logo: '', role: 'Spectateurs.', license: 'Libre', limits: 'Peu.', last_import: { ...lastImport, succeeded: false } },
    { key: 'steam', name: 'Steam', logo: '', role: 'Jeux.', license: 'Libre', limits: 'Aucune.', last_import: lastImport },
    { key: 'igdb', name: 'IGDB', logo: '', role: 'Genres.', license: 'Libre', limits: 'Aucune.', last_import: { ...lastImport, succeeded: null, finished_at: null } }
  ],
  methodology_notes: ['Une limite.']
}

export const PLAYTIME = {
  by_genre: [
    { genre: 'Action', median_hours: 12, sample_size: 4 },
    { genre: 'RPG', median_hours: 40.5, sample_size: 2 },
    { genre: 'Vide', median_hours: 0, sample_size: 0 }
  ],
  best_value: [{ appid: 400, name: 'Portal', header_image: '', median_hours: 8, price_eur: 4, cost_per_hour: 0.5 }]
}

export const SURVEY = {
  category: 'language',
  months: ['2025-01-01', '2025-02-01'],
  series: [{ item: 'Français', values: [2.5, 2.7] }],
  highlights: [{ item: 'Windows', label: 'Windows 11', values: [50, null] }]
}

export const PROTON = {
  tiers: [{ tier: 'platinum', total: 3 }],
  by_genre: [{ genre: 'Action', counts: { platinum: 3, gold: 2, silver: 1, bronze: 0, borked: 1 } }]
}

export const TRENDS = { timeline: ['2025-01-01', '2025-02-01'], series: { '2025-01-01': { FR: 50 }, '2025-02-01': { FR: 80 } } }

export const CALENDAR = {
  is_sample: true,
  weekday_month: [[3, 0, 12]],
  daily_contributions: [['2025-03-06', 4]],
  selected_year: 2025,
  available_years: [2024, 2025],
  days: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
  months: ['Jan', 'Fév']
}

export const WRAPPED = {
  year: 2025,
  game_of_the_year: { appid: 400, name: 'Portal', header_image: '', peak_players: 120000 },
  trending_genre: { name: 'RPG', growth_percent: 12, flagship_game: 'Portal' },
  biggest_discount: { name: 'Autre', discount_percent: 90, final_price_eur: 1.99 },
  biggest_flop: { name: 'Raté', reason: 'Une raison.' },
  most_expensive_country: { country: 'Suisse', premium_percent: 18.5, reason: 'Le franc.' }
}
