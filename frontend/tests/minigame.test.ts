import { describe, expect, it } from 'vitest'
import Minigame from '~/pages/minigame.vue'
import { fakeApi, mountAt, settle, text } from './helpers/app'

function game(name: string, players: number) {
  return { appid: players, name, header_image: '', players, price_eur: 0, review_score: 50 }
}

const ROUND = { game_a: game('Premier', 1000), game_b: game('Second', 2000), metric: 'players' }

async function play(wrapper: Awaited<ReturnType<typeof mountAt>>, label: string) {
  await wrapper.findAll('button').find((button) => button.text() === label)!.trigger('click')
  await settle()
}

describe('le jeu « Plus ou moins »', () => {
  it('compte les bonnes réponses et la meilleure série', async () => {
    fakeApi({ '/minigame/duel/': ROUND })
    const page = await mountAt(Minigame)
    expect(text(page)).toContain('joueurs connectés')
    expect(text(page)).toContain('1 000 joueurs')
    expect(text(page)).not.toContain('2 000 joueurs')

    await play(page, 'Plus')
    expect(text(page)).toContain('Bien vu.')
    expect(text(page)).toContain('Bonnes réponses : 1. Meilleure série : 1.')

    await play(page, 'Duel suivant')
    await play(page, 'Moins')
    expect(text(page)).toContain('Raté.')
    expect(text(page)).toContain('Bonnes réponses : 1. Meilleure série : 1.')
  })

  it('donne le point en cas d’égalité', async () => {
    fakeApi({ '/minigame/duel/': { ...ROUND, game_b: game('Second', 1000) } })
    const page = await mountAt(Minigame)
    await play(page, 'Moins')
    expect(text(page)).toContain('Égalité : le point est pour vous.')
    expect(text(page)).toContain('Bonnes réponses : 1.')
  })

  it('écarte un duel sans relevé et en demande un autre', async () => {
    let draws = 0
    fakeApi({ '/minigame/duel/': () => (draws++ ? ROUND : { ...ROUND, game_b: game('Vide', 0) }) })
    const page = await mountAt(Minigame)
    await settle()
    expect(draws).toBe(2)
    expect(text(page)).not.toContain('Vide')
  })

  it('écrit « Gratuit » pour un prix nul, et dit la panne', async () => {
    fakeApi({ '/minigame/duel/': { ...ROUND, metric: 'price_eur' } })
    expect(text(await mountAt(Minigame))).toContain('Gratuit')

    fakeApi({})
    expect(text(await mountAt(Minigame))).toContain("Le duel n'arrive pas")
  })
})
