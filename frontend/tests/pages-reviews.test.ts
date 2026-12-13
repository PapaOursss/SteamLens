import Achievements from '~/pages/achievements.vue'
import GemFinder from '~/pages/gem-finder.vue'
import ReviewWords from '~/pages/review-words.vue'
import Reviews from '~/pages/reviews.vue'
import * as data from './fixtures/reviews'
import { describePages } from './helpers/pages'

describePages('les pages sur les avis et les succès', [
  {
    name: 'Avis',
    page: Reviews,
    route: '/reviews',
    api: { '/stats/review-bombings/': data.BOMBINGS, '/stats/reviews/1091500/': data.REVIEWS, '/stats/rating-comparison/': data.RATINGS }
  },
  { name: 'Mots des avis', page: ReviewWords, route: '/review-words', api: { '/stats/review-words/': data.WORDS } },
  {
    name: 'Jeux jamais finis',
    page: Achievements,
    route: '/achievements',
    api: { '/stats/least-finished/': data.LEAST_FINISHED, '/stats/achievements/400/': data.ACHIEVEMENTS }
  },
  { name: 'Chercheur de pépites', page: GemFinder, route: '/gem-finder', api: { '/stats/gem-finder/': data.GEMS } }
])
