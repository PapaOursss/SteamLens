import { describe, expect, it } from 'vitest'
import { radarAreaPercent } from '~/utils/radarArea'

describe('radarAreaPercent', () => {
  it('vaut 100 quand tous les axes sont pleins', () => {
    expect(radarAreaPercent([100, 100, 100, 100, 100, 100])).toBe(100)
  })

  it('vaut 0 quand tout est à 0 ou sans donnée', () => {
    expect(radarAreaPercent([0, 0, 0, 0, 0, 0])).toBe(0)
    expect(radarAreaPercent([null, null, null, null, null, null])).toBe(0)
  })

  it('vaut 25 quand tous les axes sont à 50', () => {
    expect(radarAreaPercent([50, 50, 50, 50, 50, 50])).toBe(25)
  })

  it('ignore un pic isolé : ses deux voisins à 0 ne forment aucune surface', () => {
    expect(radarAreaPercent([0, 100, 0, 0, 0, 0])).toBe(0)
  })

  it("compte l'ADN de Counter-Strike (58, 100, 0, 99, sans donnée, 10) à 11 %", () => {
    expect(radarAreaPercent([58, 100, 0, 99, null, 10])).toBe(11)
  })
})
