import Deals from '~/pages/deals.vue'
import PriceHistory from '~/pages/price-history.vue'
import Pricing from '~/pages/pricing.vue'
import PurchasingPower from '~/pages/purchasing-power.vue'
import RegionalSales from '~/pages/regional-sales.vue'
import Sankey from '~/pages/sankey-pricing.vue'
import World from '~/pages/world.vue'
import * as data from './fixtures/prices'
import { PLAYERS } from './helpers/games'
import { describePages } from './helpers/pages'

describePages('les pages sur les prix', [
  { name: 'Bonnes affaires', page: Deals, route: '/deals', api: { '/stats/deals/': data.TOP_DEALS } },
  {
    name: 'Historique des prix',
    page: PriceHistory,
    route: '/price-history',
    api: { '/stats/sales-calendar/': { years: [2024], cells: [[2024, 26, 12]] }, '/stats/price-history/1091500/': data.PRICE_HISTORY }
  },
  {
    name: 'Prix d’un jeu',
    page: Pricing,
    route: '/pricing',
    api: {
      '/games/1091500/': data.GAME,
      '/games/1091500/prices/': data.PRICES,
      '/games/1091500/players/': PLAYERS,
      '/stats/deals/1091500/': data.STORES
    }
  },
  { name: 'Pouvoir d’achat', page: PurchasingPower, route: '/purchasing-power', api: { '/stats/purchasing-power/?appid=1091500': data.PURCHASING_POWER } },
  { name: 'Ventes régionales', page: RegionalSales, route: '/regional-sales', api: { '/stats/regional-sales/': data.REGIONAL_SALES } },
  { name: 'Genre, prix et accueil', page: Sankey, route: '/sankey-pricing', api: { '/stats/sankey-pricing/': data.SANKEY } },
  { name: 'Monde', page: World, route: '/world', api: { '/map/average-price-eur/': data.AVERAGE_PRICES } }
])
