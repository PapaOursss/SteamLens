import GameMap from '~/pages/game-map.vue'
import GenreMap from '~/pages/genre-map.vue'
import Genres from '~/pages/genres.vue'
import ProfileMap from '~/pages/profile-map.vue'
import Studios from '~/pages/studios.vue'
import TagNetwork from '~/pages/tag-network.vue'
import * as data from './fixtures/catalog'
import { describePages } from './helpers/pages'

describePages('les pages sur le catalogue et le monde', [
  {
    name: 'Genres',
    page: Genres,
    route: '/genres',
    api: { '/stats/treemap/': data.TREEMAP, '/stats/streamgraph/': data.STREAMGRAPH, '/stats/sunburst-igdb/': data.SUNBURST }
  },
  { name: 'Genres par pays', page: GenreMap, route: '/genre-map', api: { '/stats/genres-by-country/': data.TASTES } },
  { name: 'Réseau des tags', page: TagNetwork, route: '/tag-network', api: { '/stats/tag-network/': data.TAG_NETWORK } },
  { name: 'Carte des jeux', page: GameMap, route: '/game-map?appid=400', api: { '/stats/game-map/': data.GAME_MAP } },
  { name: 'Studios', page: Studios, route: '/studios', api: { '/stats/studio-countries/': data.STUDIOS } },
  {
    name: 'Pays des profils',
    page: ProfileMap,
    route: '/profile-map',
    api: { '/stats/profile-countries/': data.PROFILES, '/map/profile-countries/': { FRA: 100 } }
  }
])
