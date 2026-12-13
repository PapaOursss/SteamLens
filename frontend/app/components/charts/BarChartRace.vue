<template>
  <div class="space-y-3">
    <ul v-if="legendItems.length" class="flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-soft" aria-label="Légende des genres">
      <li v-for="item in legendItems" :key="item.genre" class="flex items-center gap-1.5">
        <span
          class="inline-block h-3 w-3 shrink-0 rounded-sm"
          :style="{ backgroundColor: item.color }"
          aria-hidden="true"
        />
        <span>{{ item.genre }}</span>
      </li>
    </ul>
    <ChartFrame :option="option" :height="height" :label="label" />
  </div>
</template>

<script setup lang="ts">
import { trackedRaceGames, type RaceGameEntry } from '~/composables/usePlayerRace'

const GRID = { left: 160, right: 60, top: 20, bottom: 20 }
const DEFAULT_GENRE = 'Autre'

const props = defineProps<{
  entries: RaceGameEntry[]
  currentMonth: string
  height?: number
  label: string
  timeline?: Record<string, RaceGameEntry[]>
  months?: string[]
}>()

const hasGenres = computed(() => {
  const sources = props.timeline ? Object.values(props.timeline) : [props.entries]
  return sources.some((list) => list.some((entry) => Boolean(entry.genre)))
    || props.entries.some((entry) => Boolean(entry.genre))
})

function collectSortedGenres(sources: RaceGameEntry[][]): string[] {
  const genres = new Set<string>()
  for (const list of sources) {
    for (const entry of list) {
      genres.add(entry.genre || DEFAULT_GENRE)
    }
  }
  return Array.from(genres).sort((a, b) => {
    if (a === DEFAULT_GENRE) return 1
    if (b === DEFAULT_GENRE) return -1
    return a.localeCompare(b, 'fr')
  })
}

const genreColorMap = computed(() => {
  if (!hasGenres.value) return new Map<string, string>()
  const sources = props.timeline ? [...Object.values(props.timeline), props.entries] : [props.entries]
  const map = new Map<string, string>()
  let paletteIndex = 0
  for (const genre of collectSortedGenres(sources)) {
    if (genre === DEFAULT_GENRE) {
      map.set(genre, COLORS.line)
    } else {
      map.set(genre, seriesColor(paletteIndex))
      paletteIndex++
    }
  }
  return map
})

const gameColors = computed(() => {
  if (hasGenres.value || !props.timeline || !props.months) return new Map<string, string>()
  const tracked = trackedRaceGames(props.months, props.timeline)
  return new Map(tracked.map((name, index) => [name, seriesColor(index)]))
})

function barColor(entry: RaceGameEntry): string {
  if (hasGenres.value) {
    return genreColorMap.value.get(entry.genre || DEFAULT_GENRE) ?? COLORS.line
  }
  return gameColors.value.get(entry.name) ?? (props.timeline ? COLORS.line : COLORS.hot)
}

const legendItems = computed(() =>
  Array.from(genreColorMap.value.entries()).map(([genre, color]) => ({ genre, color }))
)

const sortedEntries = computed(() =>
  [...props.entries].sort((a, b) => a.players - b.players)
)

function tooltipFormatter(params: { data?: { name: string; value: number; genre?: string } }): string {
  const d = params.data
  if (!d) return ''
  if (d.genre) {
    return `<strong>${escapeHtml(d.name)}</strong><br>Joueurs : ${formatCompact(d.value)}<br>Genre : ${escapeHtml(d.genre)}`
  }
  return `<strong>${escapeHtml(d.name)}</strong><br>${formatCompact(d.value)}`
}

const option = computed(() => ({
  ...chartBase(),
  grid: GRID,
  tooltip: { ...chartBase().tooltip, trigger: 'item', formatter: tooltipFormatter },
  xAxis: {
    type: 'value',
    ...axisStyle(),
    axisLabel: { color: COLORS.soft, formatter: (val: number) => formatCompact(val) }
  },
  yAxis: {
    type: 'category',
    data: sortedEntries.value.map((e) => e.name),
    ...axisStyle(),
    axisLabel: { color: COLORS.text, fontSize: 12, width: 140, overflow: 'truncate' }
  },
  series: [
    {
      type: 'bar',
      data: sortedEntries.value.map((e) => ({
        name: e.name,
        value: e.players,
        genre: hasGenres.value ? (e.genre || DEFAULT_GENRE) : undefined,
        itemStyle: { color: barColor(e), borderRadius: [0, 4, 4, 0] }
      })),
      label: {
        show: true,
        position: 'right',
        valueAnimation: true,
        formatter: (params: { value: number }) => formatCompact(params.value),
        color: COLORS.text
      },
      animationDuration: 300,
      animationDurationUpdate: 800,
      animationEasing: 'linear',
      animationEasingUpdate: 'linear'
    }
  ],
  graphic: [
    {
      type: 'text',
      right: 80,
      bottom: 40,
      style: {
        text: formatMonth(props.currentMonth),
        font: `800 48px ${FONT_DISPLAY}`,
        fill: COLORS.raised
      },
      z: 100
    }
  ]
}))
</script>
