<template>
  <ChartFrame :option="option" :height="height" :label="label" />
</template>

<script setup lang="ts">
import type { RadarAxis } from '~/types'

const MAX_SCORE = 100
const AREA_OPACITY = 0.4
const LINE_WIDTH = 2
const SYMBOL_SIZE = 8
const SPLIT_COUNT = 4
const RADIUS = '65%'

const props = defineProps<{ axes: RadarAxis[]; height: number; label: string }>()

function tooltipText(): string {
  return props.axes
    .map((axis) => `${escapeHtml(axis.label)} : <strong>${axis.score ?? '—'}</strong> · ${escapeHtml(axis.detail)}`)
    .join('<br>')
}

const option = computed(() => ({
  ...chartBase(),
  tooltip: { ...chartBase().tooltip, trigger: 'item', formatter: tooltipText },
  radar: {
    radius: RADIUS,
    splitNumber: SPLIT_COUNT,
    indicator: props.axes.map((axis) => ({ name: axis.label, max: MAX_SCORE })),
    axisLine: { lineStyle: { color: COLORS.line } },
    splitLine: { lineStyle: { color: COLORS.raised } },
    axisName: { color: COLORS.text },
    splitArea: { show: false }
  },
  series: [
    {
      type: 'radar',
      data: [{ value: props.axes.map((axis) => axis.score ?? 0), name: props.label }],
      symbolSize: SYMBOL_SIZE,
      label: { show: true, color: COLORS.text, fontSize: 12, formatter: ({ value }: { value: number }) => `${value}` },
      lineStyle: { color: COLORS.hot, width: LINE_WIDTH },
      itemStyle: { color: COLORS.hot },
      areaStyle: { color: COLORS.hot, opacity: AREA_OPACITY }
    }
  ]
}))
</script>
