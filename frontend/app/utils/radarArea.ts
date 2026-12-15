const MAX_SCORE = 100

/**
 * Surface du polygone d'un radar, en % de celle du polygone plein (tous les axes à 100).
 * Un axe sans donnée compte pour 0. Formule du lacet : chaque paire d'axes voisins
 * forme un triangle d'aire ½·sᵢ·sᵢ₊₁·sin(2π/n), le sinus se simplifie dans le rapport.
 */
export function radarAreaPercent(scores: (number | null)[]): number {
  const count = scores.length
  if (count < 3) return 0
  const values = scores.map((score) => score ?? 0)
  const sum = values.reduce((total, value, index) => total + value * values[(index + 1) % count]!, 0)
  return Math.round((sum / (count * MAX_SCORE * MAX_SCORE)) * MAX_SCORE)
}
