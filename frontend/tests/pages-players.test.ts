import Hardware from '~/pages/hardware.vue'
import Hype from '~/pages/hype.vue'
import PlayerRace from '~/pages/player-race.vue'
import Playtime from '~/pages/playtime.vue'
import Releases from '~/pages/releases.vue'
import Sources from '~/pages/sources.vue'
import SteamDeck from '~/pages/steam-deck.vue'
import Trends from '~/pages/trends.vue'
import Twitch from '~/pages/twitch.vue'
import Wrapped from '~/pages/wrapped.vue'
import * as data from './fixtures/players'
import { describePages } from './helpers/pages'

describePages('les pages sur les joueurs et les sorties', [
  { name: 'Twitch', page: Twitch, route: '/twitch', api: { '/stats/twitch/': data.TWITCH, '/stats/twitch-history/': data.RACE } },
  { name: 'Tendances', page: Hype, route: '/hype', api: { '/stats/hype/': data.HYPE, '/sources/': data.SOURCES } },
  { name: 'Course des jeux', page: PlayerRace, route: '/player-race', api: { '/stats/monthly-player-race/': data.RACE } },
  { name: 'Durée de vie', page: Playtime, route: '/playtime', api: { '/stats/playtime/': data.PLAYTIME } },
  { name: 'Matériel', page: Hardware, route: '/hardware', api: { '/stats/hardware-survey/': data.SURVEY } },
  { name: 'Steam Deck', page: SteamDeck, route: '/steam-deck', api: { '/stats/proton/': data.PROTON } },
  { name: 'Google Trends', page: Trends, route: '/trends', api: { '/stats/trends/?appid=1091500': data.TRENDS } },
  {
    name: 'Sorties',
    page: Releases,
    route: '/releases',
    api: { '/stats/release-calendar/': data.CALENDAR, '/stats/release-calendar/?year=2025': data.CALENDAR }
  },
  { name: 'Sources', page: Sources, route: '/sources', api: { '/sources/': data.SOURCES } },
  { name: 'Wrapped', page: Wrapped, route: '/wrapped', api: { '/stats/wrapped/': data.WRAPPED } }
])
