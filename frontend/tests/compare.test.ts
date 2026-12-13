import { describe, expect, it, vi } from 'vitest'
import Comparer from '~/pages/comparer.vue'
import { chartOptions, fakeApi, mountAt, settle, text } from './helpers/app'
import { DNA, HISTORY, PLAYERS, PORTAL } from './helpers/games'

function apiFor(...ids: number[]) {
  return Object.fromEntries(
    ids.flatMap((id) => [
      [`/games/${id}/`, { ...PORTAL, appid: id, name: `Jeu ${id}` }],
      [`/games/${id}/dna/`, DNA],
      [`/games/${id}/players/`, PLAYERS],
      [`/stats/price-history/${id}/`, HISTORY]
    ])
  )
}

describe('comparer des jeux', () => {
  it('superpose les jeux de l’adresse, quatre au plus', async () => {
    fakeApi(apiFor(1, 2, 3, 4, 5))
    const page = await mountAt(Comparer, '/comparer?ids=1,2,2,abc,3,4,5')
    await vi.waitFor(() => expect(chartOptions(page)).toHaveLength(3))

    expect(page.findAll('[aria-label^="Retirer"]').map((button) => button.attributes('aria-label'))).toEqual([
      'Retirer Jeu 1', 'Retirer Jeu 2', 'Retirer Jeu 3', 'Retirer Jeu 4'
    ])
    expect(page.find('#recherche-comparer').exists()).toBe(false)
    expect(chartOptions(page).map((option) => option.series)).toMatchSnapshot()
  })

  it('retire un jeu et le retire aussi de l’adresse', async () => {
    fakeApi(apiFor(1, 2, 3))
    const page = await mountAt(Comparer, '/comparer?ids=1,2,3')
    await page.find('[aria-label="Retirer Jeu 2"]').trigger('click')
    await settle()

    expect(useRouter().currentRoute.value.query.ids).toBe('1,3')
    expect(page.find('[aria-label="Retirer Jeu 2"]').exists()).toBe(false)
  })

  it('demande au moins deux jeux et signale les introuvables', async () => {
    fakeApi(apiFor(1))
    const content = text(await mountAt(Comparer, '/comparer?ids=1,9'))
    expect(content).toContain('Choisissez au moins deux jeux')
    expect(content).toContain("Introuvables, ou l'API ne répond pas : 9.")
  })
})
