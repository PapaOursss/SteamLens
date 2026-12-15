<template>
  <div class="gutter my-8 grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
    <StatTile class="rounded-xl bg-deep p-4 ring-1 ring-line md:p-5" label="Prix en France" :value="price" :hint="discount" />
    <StatTile class="rounded-xl bg-deep p-4 ring-1 ring-line md:p-5" label="Avis positifs" :value="game.positive_share === null ? '—' : formatPercent(game.positive_share)" hint="Steam, toutes langues" />
    <StatTile class="rounded-xl bg-deep p-4 ring-1 ring-line md:p-5" label="Metacritic" :value="game.metacritic_score ?? '—'" />
    <StatTile class="rounded-xl bg-deep p-4 ring-1 ring-line md:p-5" label="Sortie" :value="game.release_date ? formatDate(game.release_date) : '—'" />
  </div>
</template>

<script setup lang="ts">
import type { CountryPrice } from '~/composables/useGamePriceMap'
import type { GameDetail } from '~/types'

const props = defineProps<{ game: GameDetail; francePrice: CountryPrice | undefined }>()

const price = computed(() => {
  if (props.game.is_free) return 'Gratuit'
  return props.francePrice ? formatPrice(props.francePrice.price_eur) : '—'
})
const discount = computed(() => {
  const percent = props.francePrice?.discount_percent
  return percent ? `En promo : −${formatPercent(percent)}` : undefined
})
</script>
