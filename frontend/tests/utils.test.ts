import { describe, expect, it } from 'vitest'

describe('affichage des nombres, prix et dates', () => {
  it('met des espaces insécables', () => {
    expect(formatNumber(1234567)).toBe('1 234 567')
    expect(formatPrice(1234.5)).toBe('1 234,50 €')
    expect(formatPercent(87.5)).toBe('87,5 %')
    expect(formatCompact(1250000)).toBe('1,3 M')
    expect(formatAmount(10, 'USD')).toBe('10,00 $US')
    expect(formatAmount(10, null)).toBe('10,00')
  })

  it('écrit les dates en français', () => {
    expect(formatDate('2025-03-02')).toBe('2 mars 2025')
    expect(formatDateTime('2025-03-02T14:05:00Z')).toBe('2 mars 2025 à 15:05')
    expect(formatMonth('2012-07')).toBe('juillet 2012')
    expect(formatMonth('2012-07-31')).toBe('juillet 2012')
    expect(formatMonth('')).toBe('')
  })
})

describe('calculs', () => {
  it('fait la moyenne des joueurs par mois, sans les relevés nuls', () => {
    const snapshots = [
      { taken_at: '2025-01-03T10:00:00Z', players: 10 },
      { taken_at: '2025-01-20T10:00:00Z', players: 21 },
      { taken_at: '2025-02-01T10:00:00Z', players: 0 },
      { taken_at: '2025-03-01T10:00:00Z', players: 7 }
    ]
    expect(monthlyPlayers(snapshots as never)).toEqual([
      { date: '2025-01-01', value: 16 },
      { date: '2025-03-01', value: 7 }
    ])
  })

  it('découpe la treemap en surfaces proportionnelles', () => {
    const tiles = squarify([{ item: 'a', weight: 6 }, { item: 'b', weight: 3 }, { item: 'c', weight: 1 }], 2)
    const rounded = tiles.map((tile) => [tile.item, ...[tile.left, tile.top, tile.width, tile.height].map(Math.round)])
    expect(rounded).toMatchInlineSnapshot(`
      [
        [
          "a",
          0,
          0,
          60,
          100,
        ],
        [
          "b",
          60,
          0,
          40,
          75,
        ],
        [
          "c",
          60,
          75,
          40,
          25,
        ],
      ]
    `)
    expect(squarify([], 2)).toEqual([])
  })

  it('additionne les ventes régionales', () => {
    const rows = [{ na: 1, eu: 2, jp: 3, other: 4 }, { na: 10, eu: 20, jp: 30, other: 40 }]
    expect(regionTotal(rows as never, 'eu')).toBe(22)
    expect(worldTotal(rows[0] as never)).toBe(10)
  })

  it('traduit les codes de pays et de langue', () => {
    expect(toIso3('FR')).toBe('FRA')
    expect(toIso3('ZZ')).toBe('ZZ')
    expect(countryName('DEU')).toBe('Allemagne')
    expect(countryName('XXX')).toBe('XXX')
    expect(languageName('koreana')).toBe('Coréen')
    expect(languageName('klingon')).toBe('klingon')
  })

  it('range les notes par tranche', () => {
    expect([0, 1, 69, 70, 73, 75, 77, 99].map((score) => scoreLevel(score).label)).toEqual([
      'Pas de note', 'Moins de 70', 'Moins de 70', '70 à 72', '73 à 74', '75 à 76', '77 et plus', '77 et plus'
    ])
  })

  it('choisit les images et le lien d’un jeu', () => {
    const cdn = 'https://cdn.akamai.steamstatic.com/steam/apps/730'
    expect(gameLink(730)).toBe('/games/730')
    expect(wideCoverSources(730)).toEqual([`${cdn}/header.jpg`])
    expect(wideCoverSources(730, 'x.jpg')).toEqual(['x.jpg', `${cdn}/header.jpg`])
    expect(tallCoverSources(730)[0]).toBe(`${cdn}/library_600x900_2x.jpg`)
    expect(heroCoverSources(730)[0]).toBe(`${cdn}/library_hero.jpg`)
  })
})
