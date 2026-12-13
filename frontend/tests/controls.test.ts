import { describe, expect, it } from 'vitest'
import GemFinder from '~/pages/gem-finder.vue'
import GenreMap from '~/pages/genre-map.vue'
import Hardware from '~/pages/hardware.vue'
import PlayerRace from '~/pages/player-race.vue'
import PurchasingPower from '~/pages/purchasing-power.vue'
import Releases from '~/pages/releases.vue'
import ReviewWords from '~/pages/review-words.vue'
import Trends from '~/pages/trends.vue'
import { chartOptions, fakeApi, mountAt, settle, text } from './helpers/app'
import { TASTES } from './fixtures/catalog'
import { CALENDAR, RACE, SURVEY, TRENDS } from './fixtures/players'
import { PURCHASING_POWER } from './fixtures/prices'
import { GEMS, WORDS } from './fixtures/reviews'
import { WORLD } from './helpers/games'

type Page = Awaited<ReturnType<typeof mountAt>>

async function press(page: Page, label: string) {
  await page.findAll('button').find((button) => button.text() === label)!.trigger('click')
  await settle()
}

describe('les réglages des pages', () => {
  it('filtre les pépites par genre, année et critère', async () => {
    fakeApi({ '/stats/gem-finder/': GEMS })
    const page = await mountAt(GemFinder)
    const points = () => JSON.stringify(chartOptions(page)[0].series)

    await page.findAll('select')[0]!.setValue('RPG')
    expect(points()).toContain('Géant')
    expect(points()).not.toContain('Pépite"')
    await page.find('input[type=checkbox]').setValue(true)
    expect(text(page)).toContain('Aucun jeu ne correspond aux filtres')
    await page.findAll('select')[0]!.setValue('')
    await page.findAll('select')[1]!.setValue('2020')
    await settle()
    expect(points()).toContain('Pépite')
  })

  it('montre le pays choisi sur la carte des genres', async () => {
    fakeApi({ '/world-110m.json': WORLD, '/stats/genres-by-country/': TASTES })
    const page = await mountAt(GenreMap)
    await page.find('select').setValue('JPN')
    expect(text(page)).toContain('Environ 300 avis rattachés. Langues : Japonais.')
  })

  it('bascule sur le prix américain partout', async () => {
    fakeApi({ '/world-110m.json': WORLD, '/stats/purchasing-power/?appid=1091500': PURCHASING_POWER })
    const page = await mountAt(PurchasingPower)
    await press(page, 'Prix américain partout')
    expect(chartOptions(page)[0].series[0].data).toEqual([
      { name: 'FRA', value: 0.4 }, { name: 'IND', value: 2.3 }, { name: 'ARG', value: 0.8 }
    ])
  })

  it('demande l’année et la catégorie choisies', async () => {
    const calls = fakeApi({
      '/stats/hardware-survey/': SURVEY,
      '/stats/release-calendar/': CALENDAR,
      '/stats/release-calendar/?year=2025': CALENDAR,
      '/stats/release-calendar/?year=2024': CALENDAR
    })
    await press(await mountAt(Hardware), 'Mémoire')
    await press(await mountAt(Releases), '2024')
    expect(calls.map((call) => `${call.path} ${JSON.stringify(call.query)}`)).toContain('/stats/hardware-survey/ {"category":"ram"}')
    expect(calls.map((call) => call.path)).toContain('/stats/release-calendar/?year=2024')
  })

  it('demande la langue et le jeu des mots d’avis', async () => {
    const calls = fakeApi({ '/stats/review-words/': WORDS })
    const page = await mountAt(ReviewWords, '/review-words?appid=400')
    await press(page, 'Français')
    expect(calls.map((call) => call.query)).toEqual([{ language: 'english', appid: 400 }, { language: 'french', appid: 400 }])
  })

  it('avance la course au curseur et passe à la vue des rangs', async () => {
    fakeApi({ '/stats/monthly-player-race/': RACE })
    const page = await mountAt(PlayerRace)
    await page.find('input[type=range]').setValue(1)
    expect(text(page)).toContain('février 2024')
    await press(page, 'Lecture animée')
    expect(text(page)).toContain('Pause')
    await press(page, 'Pause')
    await press(page, 'Rangs')
    expect(chartOptions(page)[0]).toMatchSnapshot()
  })

  it('cherche les tendances par genre', async () => {
    const calls = fakeApi({
      '/world-110m.json': WORLD,
      '/stats/trends/?appid=1091500': TRENDS,
      '/stats/trends/?genre=Survival': TRENDS
    })
    await press(await mountAt(Trends), 'Genre')
    expect(calls.map((call) => call.path)).toContain('/stats/trends/?genre=Survival')
  })
})
