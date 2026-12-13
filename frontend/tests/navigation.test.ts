import { describe, expect, it } from 'vitest'
import AppHeader from '~/components/layout/AppHeader.vue'
import ThemeToggle from '~/components/layout/ThemeToggle.vue'
import Home from '~/pages/index.vue'
import Lab from '~/pages/lab.vue'
import { chartOptions, fakeApi, mountAt, text } from './helpers/app'
import { PLAYERS, WORLD } from './helpers/games'

describe('l’accueil', () => {
  const gem = { appid: 2, name: 'Pépite', header_image: '', short_description: 'Belle.', price_eur: 0 }
  const api = {
    '/world-110m.json': WORLD,
    '/stats/top-played/': [{ appid: 730, name: 'Counter-Strike', header_image: '', players: 900, taken_at: '2025-03-01T10:00:00Z' }],
    '/stats/dashboard/': { overview: { total_players: 5000, games_count: 40 }, featured_gem: gem },
    '/games/730/players/': PLAYERS,
    '/stats/giveaways/': [{ id: 1, title: 'Offert', image: '', url: 'https://example.test', end_date: null }],
    '/map/average-price-eur/': { FRA: 14.5, IND: 5.25 }
  }

  it('montre le classement, les offres, les prix et la pépite', async () => {
    fakeApi(api)
    const page = await mountAt(Home)
    expect(text(page)).toMatchSnapshot()
    expect(chartOptions(page)).toHaveLength(2)
  })

  it('dit la panne, ou l’absence de relevé', async () => {
    fakeApi({})
    expect(text(await mountAt(Home))).toContain("Le classement n'arrive pas")

    fakeApi({ '/stats/top-played/': [] })
    expect(text(await mountAt(Home))).toContain('Pas encore de relevé de joueurs.')
  })
})

describe('le menu', () => {
  it('allume l’entrée de la page courante', async () => {
    fakeApi({})
    for (const [route, label] of [['/', 'Ce qui se joue'], ['/games/730', 'Jeux'], ['/deals', 'Prix'], ['/minigame', 'Labo']]) {
      const header = await mountAt(AppHeader, route)
      expect(header.findAll('[aria-current=page]').map((link) => link.text())).toEqual([label])
    }
  })

  it('liste toutes les vues du labo', async () => {
    const lab = await mountAt(Lab, '/lab')
    expect(lab.findAll('section a').map((link) => link.attributes('href'))).toMatchSnapshot()
    expect(lab.findAll('section').map((section) => section.attributes('id'))).toMatchSnapshot()
  })

  it('change de thème et s’en souvient', async () => {
    const toggle = await mountAt(ThemeToggle)
    expect(toggle.text()).toBe('Clair')
    await toggle.trigger('click')
    expect(toggle.text()).toBe('Sombre')
    expect(document.documentElement.dataset.theme).toBe('light')
    expect(Object.values({ ...localStorage })).toContain('light')
    await toggle.trigger('click')
    expect(document.documentElement.dataset.theme).toBe('dark')
  })
})
