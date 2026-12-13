import { describe, expect, it, vi } from 'vitest'
import GameSearch from '~/components/game/GameSearch.vue'
import GameSheet from '~/pages/games/[appid].vue'
import GameList from '~/pages/games/index.vue'
import { chartOptions, fakeApi, mountAt, settle, text } from './helpers/app'
import { DNA, HISTORY, PLAYERS, PORTAL, WORLD } from './helpers/games'

const SEARCH_DELAY_MS = 350

async function type(search: Awaited<ReturnType<typeof mountAt>>, value: string) {
  await search.find('input').trigger('focus')
  await search.find('input').setValue(value)
  await new Promise((resolve) => setTimeout(resolve, SEARCH_DELAY_MS))
  await settle()
}

describe('chercher un jeu', () => {
  it('propose les jeux trouvés et rend celui choisi au clavier', async () => {
    const calls = fakeApi({ '/games/': { results: [PORTAL, { appid: 620, name: 'Portal 2', header_image: '' }] } })
    const search = await mountAt(GameSearch)
    await type(search, 'por')

    expect(calls).toEqual([{ path: '/games/', query: { search: 'por', page_size: 8 } }])
    expect(search.findAll('[role=option]').map((option) => option.text())).toHaveLength(2)

    await search.find('input').trigger('keydown', { key: 'ArrowDown' })
    await search.find('input').trigger('keydown', { key: 'ArrowDown' })
    await search.find('input').trigger('keydown', { key: 'Enter' })
    expect(search.emitted('select')?.[0]).toEqual([{ appid: 620, name: 'Portal 2', header_image: '' }])
    expect(search.find('input').element.value).toBe('')
  })

  it('ne cherche rien sous deux lettres, et dit quand rien ne répond', async () => {
    const calls = fakeApi({})
    const search = await mountAt(GameSearch)
    await type(search, 'p')
    expect(calls).toEqual([])

    await type(search, 'po')
    expect(text(search)).toContain("La recherche ne répond pas pour l'instant.")
  })

  it('dit qu’aucun jeu ne porte ce nom', async () => {
    fakeApi({ '/games/': { results: [] } })
    const search = await mountAt(GameSearch)
    await type(search, 'zzz')
    expect(text(search)).toContain('Aucun jeu à ce nom.')
  })
})

describe('la liste des jeux', () => {
  it('demande la page, le genre et le nom de l’adresse', async () => {
    const calls = fakeApi({
      '/games/': { count: 100, results: [{ ...PORTAL, is_free: true }] },
      '/stats/genres/': [{ name: 'Action' }]
    })
    const list = await mountAt(GameList, '/games?genre=Action&search=por&page=2')

    expect(calls.find((call) => call.path === '/games/')?.query).toEqual({
      search: 'por', genre: 'Action', page: 2, page_size: 48
    })
    expect(text(list)).toContain('100 jeux de SteamLens')
    expect(text(list)).toContain('Page 2 sur 3')
    expect(text(list)).toContain('PortalGratuit')
    expect(list.findAll('[aria-label="Filtrer par genre"] a').map((link) => link.text())).toEqual(['Tous', 'Action'])
  })

  it('dit quand aucun jeu ne correspond, ou quand l’API ne répond pas', async () => {
    fakeApi({ '/games/': { count: 0, results: [] } })
    expect(text(await mountAt(GameList, '/games'))).toContain('Aucun jeu ne correspond.')

    fakeApi({})
    expect(text(await mountAt(GameList, '/games'))).toContain("Le catalogue n'arrive pas")
  })
})

describe('la fiche d’un jeu', () => {
  const sheet = {
    '/world-110m.json': WORLD,
    '/games/400/': PORTAL,
    '/games/400/players/': PLAYERS,
    '/games/400/dna/': DNA,
    '/games/400/similar/': [{ appid: 620, name: 'Portal 2', header_image: '', score: 0.874, shared_tags: ['Puzzle', 'Coop'] }],
    '/games/400/prices/': [
      { country: 'FR', date: '2025-01-01', price_eur: '19.99', discount_percent: 0 },
      { country: 'FR', date: '2025-06-01', price_eur: '9.99', discount_percent: 50 },
      { country: 'US', date: '2025-06-01', price_eur: null, discount_percent: 0 }
    ],
    '/stats/price-history/400/': HISTORY
  }

  it('montre le jeu, ses chiffres et ses voisins', async () => {
    fakeApi(sheet)
    const page = await mountAt(GameSheet, '/games/400')
    await vi.waitFor(() => expect(chartOptions(page)).toHaveLength(4))
    const content = text(page)

    expect(content).toContain('Action · Réflexion — par Valve')
    expect(content).toContain('9,99 €')
    expect(content).toContain('En promo : −50 %')
    expect(content).toContain('98,5 %')
    expect(content).toContain('10 octobre 2007')
    expect(content).toContain('Joueurs connectés depuis 2024')
    expect(content).toContain('98 % d\'avis positifs')
    expect(content).toContain('Gratuit')
    expect(content).toContain('Pas de donnée')
    expect(content).toContain('87 % proches · Puzzle, Coop')
    expect(chartOptions(page).map((option) => option.series)).toMatchSnapshot()
  })

  it('cache les prix d’un jeu gratuit', async () => {
    fakeApi({ ...sheet, '/games/400/': { ...PORTAL, is_free: true } })
    const content = text(await mountAt(GameSheet, '/games/400'))
    expect(content).not.toContain('Le prix et ses promos')
    expect(content).not.toContain('Le prix dans le monde')
  })

  it('dit quand le jeu est introuvable', async () => {
    fakeApi({})
    expect(text(await mountAt(GameSheet, '/games/400'))).toContain("Ce jeu n'arrive pas")
  })
})
