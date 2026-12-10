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
import type { RaceGameEntry } from '~/composables/usePlayerRace'

const GRID = { left: 160, right: 60, top: 20, bottom: 20 }
const DEFAULT_GENRE = 'Autre'

const GENRE_PALETTE = [
  '#FFC53D',
  '#2E97D4',
  '#E0628F',
  '#6EE7B7',
  '#A78BFA',
  '#FB923C',
  '#60A5FA',
  '#F472B6',
  '#34D399',
  '#FBBF24'
]

const props = defineProps<{
  entries: RaceGameEntry[]
  currentMonth: string
  height?: number
  label: string
  timeline?: Record<string, RaceGameEntry[]>
  months?: string[]
}>()

const genreColorMap = computed(() => {
  const genres = new Set<string>()
  const sources = props.timeline ? Object.values(props.timeline) : [props.entries]
  for (const list of sources) {
    for (const entry of list) {
      genres.add(entry.genre || DEFAULT_GENRE)
    }
  }
  for (const entry of props.entries) {
    genres.add(entry.genre || DEFAULT_GENRE)
  }

  const sortedGenres = Array.from(genres).sort((a, b) => {
    if (a === DEFAULT_GENRE) return 1
    if (b === DEFAULT_GENRE) return -1
    return a.localeCompare(b, 'fr')
  })

  const map = new Map<string, string>()
  let paletteIndex = 0
  for (const genre of sortedGenres) {
    if (genre === DEFAULT_GENRE) {
      map.set(genre, COLORS.line)
    } else {
      map.set(genre, GENRE_PALETTE[paletteIndex % GENRE_PALETTE.length]!)
      paletteIndex++
    }
  }
  return map
})

const legendItems = computed(() =>
  Array.from(genreColorMap.value.entries()).map(([genre, color]) => ({ genre, color }))
)

const sortedEntries = computed(() =>
  [...props.entries].sort((a, b) => a.players - b.players)
)

const option = computed(() => ({
  ...chartBase(),
  grid: GRID,
  tooltip: {
    ...chartBase().tooltip,
    trigger: 'item',
    formatter: (params: { data?: { name: string; value: number; genre: string } }) => {
      const d = params.data
      if (!d) return ''
      return (
        `<strong>${escapeHtml(d.name)}</strong><br>` +
        `Joueurs : ${formatCompact(d.value)}<br>` +
        `Genre : ${escapeHtml(d.genre)}`
      )
    }
  },
  xAxis: {
    type: 'value',
    ...axisStyle(),
    axisLabel: {
      color: COLORS.soft,
      formatter: (val: number) => formatCompact(val)
    }
  },
  yAxis: {
    type: 'category',
    data: sortedEntries.value.map((e) => e.name),
    ...axisStyle(),
    axisLabel: {
      color: COLORS.text,
      fontSize: 12,
      width: 140,
      overflow: 'truncate'
    }
  },
  series: [
    {
      type: 'bar',
      data: sortedEntries.value.map((e) => {
        const genre = e.genre || DEFAULT_GENRE
        return {
          name: e.name,
          value: e.players,
          genre,
          itemStyle: {
            color: genreColorMap.value.get(genre) ?? COLORS.hot,
            borderRadius: [0, 4, 4, 0]
          }
        }
      }),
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
        text: props.currentMonth,
        font: 'bold 48px sans-serif',
        fill: COLORS.raised
      },
      z: 100
    }
  ]
}))
</script>
