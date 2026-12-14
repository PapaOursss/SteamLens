import { HISTORY, PORTAL } from '../helpers/games'

export const GAME = { ...PORTAL, appid: 1091500 }

export const PRICES = [
  { country: 'FR', date: '2025-01-01', price_eur: '19.99', price: '19.99', currency: 'EUR', discount_percent: 0 },
  { country: 'FR', date: '2025-06-01', price_eur: '9.99', price: '9.99', currency: 'EUR', discount_percent: 50 },
  { country: 'US', date: '2025-06-01', price_eur: '12.50', price: '14.99', currency: 'USD', discount_percent: 0 }
]

export const STORES = {
  appid: 1091500,
  steam_price: 14.99,
  cheapest_price: 9.99,
  cheapest_store: 'GOG',
  steam_is_cheapest: false,
  stores_count: 2,
  deals: [
    { store_id: '7', store_name: 'GOG', store_icon: '', deal_id: 'a', price: 9.99, regular_price: 14.99, cut_percent: 33, is_steam: false, redirect_url: 'https://example.test/a' },
    { store_id: '1', store_name: 'Steam', store_icon: '', deal_id: 'b', price: 14.99, regular_price: 14.99, cut_percent: 0, is_steam: true, redirect_url: 'https://example.test/b' }
  ]
}

export const TOP_DEALS = [
  { title: 'Portal', deal_id: 'a', store_name: 'GOG', store_icon: 'icone.png', sale_price: 2.5, normal_price: 10, cut_percent: 75, steam_rating_percent: 98, steam_appid: 400, thumb: 'vignette.jpg', redirect_url: 'https://example.test/a' },
  { title: 'Sans fiche', deal_id: 'b', store_name: 'Humble', store_icon: '', sale_price: 5, normal_price: 5, cut_percent: 0, steam_rating_percent: 0, steam_appid: null, thumb: '', redirect_url: 'https://example.test/b' }
]

export const PRICE_HISTORY = {
  ...HISTORY,
  appid: 1091500,
  name: 'Portal',
  summary: { lowest_price: 2.5, lowest_date: '2024-07-01', promotions: 12, promotions_per_year: 3.5, average_cut: 60, by_year: [{ year: 2024, promotions: 4 }] }
}

export const PURCHASING_POWER = {
  appid: 1091500,
  name: 'Portal',
  uniform_price_eur: 10,
  has_local_prices: true,
  countries: [
    { iso3: 'FRA', name: 'France', income: 55000, year: 2024, price_eur: 10, hours: 0.4, hours_uniform: 0.4 },
    { iso3: 'IND', name: 'Inde', income: 9000, year: 2024, price_eur: 4, hours: 0.9, hours_uniform: 2.3 },
    { iso3: 'ARG', name: 'Argentine', income: 27000, year: 2024, price_eur: null, hours: null, hours_uniform: 0.8 }
  ]
}

export const REGIONAL_SALES = {
  is_sample: true,
  by_genre: [
    { genre: 'Action', na: 10, eu: 8, jp: 2, other: 3 },
    { genre: 'RPG', na: 4, eu: 3, jp: 6, other: 1 }
  ],
  top_regions: { na_favorite: 'Action', eu_favorite: 'Action', jp_favorite: 'RPG', notes: 'Une note.' }
}

export const SANKEY = {
  is_sample: true,
  nodes: [{ name: 'Action' }, { name: '< 5 €' }, { name: 'Très positifs' }],
  links: [{ source: 'Action', target: '< 5 €', value: 3 }, { source: '< 5 €', target: 'Très positifs', value: 2 }],
  genres: ['Action'],
  price_brackets: ['< 5 €'],
  review_buckets: ['Très positifs']
}

export const AVERAGE_PRICES = { FRA: 14.5, IND: 5.25, USA: 17 }
