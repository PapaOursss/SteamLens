export interface ScoreLevel {
  label: string
  minimum: number
  fill: string
  ink: string
}

/** Dégradé de jaune pour la treemap des genres (du plus sombre au plus clair). */
const TREEMAP_YELLOW_SCALE = ['#6B4C00', '#8F6500', '#D49B00', '#FFC53D', '#FFE48A'] as const

/** Note moyenne (0 = pas de note). Du moins bon au meilleur : plus c'est clair, mieux c'est noté. */
export const SCORE_LEVELS: ScoreLevel[] = [
  { label: 'Moins de 60', minimum: 1, fill: TREEMAP_YELLOW_SCALE[0], ink: COLORS.text },
  { label: '60 à 69', minimum: 60, fill: TREEMAP_YELLOW_SCALE[1], ink: COLORS.text },
  { label: '70 à 79', minimum: 70, fill: TREEMAP_YELLOW_SCALE[2], ink: COLORS.deep },
  { label: '80 à 89', minimum: 80, fill: TREEMAP_YELLOW_SCALE[3], ink: COLORS.deep },
  { label: '90 et plus', minimum: 90, fill: TREEMAP_YELLOW_SCALE[4], ink: COLORS.deep }
]

export const NO_SCORE_LEVEL: ScoreLevel = {
  label: 'Pas de note',
  minimum: 0,
  fill: NO_DATA_COLOR,
  ink: COLORS.text
}

export function scoreLevel(score: number): ScoreLevel {
  return [...SCORE_LEVELS].reverse().find((level) => score >= level.minimum) ?? NO_SCORE_LEVEL
}
