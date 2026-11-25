<template>
  <div>
    <div v-if="hasError || isMissing" class="gutter flex flex-wrap items-center gap-4 bg-deep py-8" role="alert">
      <p>Ce jeu n'arrive pas : il n'est pas suivi, ou l'API de SteamLens ne répond pas.</p>
      <button type="button" class="button" @click="refresh()">Réessayer</button>
    </div>
    <div v-else-if="!game" class="aspect-[3/1] animate-pulse bg-deep motion-reduce:animate-none" />
    <template v-else>
      <header class="relative isolate overflow-hidden border-b border-line">
        <img
          :src="wideCoverSources(game.appid, game.header_image)[0]"
          alt=""
          aria-hidden="true"
          class="absolute inset-0 -z-20 h-full w-full scale-110 object-cover opacity-40 blur-2xl"
        >
        <div class="absolute inset-0 -z-10 bg-gradient-to-t from-ground via-ground/70 to-ground/30" />
        <div class="gutter grid gap-6 pb-8 pt-8 md:pb-12 md:pt-12 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-end lg:gap-12">
          <div class="min-w-0">
            <ul v-if="game.genres.length" class="mb-4 flex flex-wrap gap-2" aria-label="Genres">
              <li v-for="genre in game.genres" :key="genre" class="rounded-full bg-deep/80 px-3 py-1 text-sm font-medium text-text backdrop-blur">
                {{ genre }}
              </li>
            </ul>
            <h1 class="text-[clamp(2rem,6vw,4.5rem)] leading-[0.95] text-balance">{{ game.name }}</h1>
            <p v-if="studio" class="mt-3 text-lg text-soft">par {{ studio }}</p>
            <p v-if="game.short_description" class="mt-5 max-w-prose text-lg leading-relaxed">{{ game.short_description }}</p>
          </div>
          <GameCover
            :key="game.appid"
            :sources="wideCoverSources(game.appid, game.header_image)"
            :name="game.name"
            :width="460"
            :height="215"
            is-priority
            class="aspect-[460/215] h-auto w-full max-w-md rounded-xl shadow-2xl ring-1 ring-line lg:justify-self-end"
          />
        </div>
      </header>

      <GameFacts :game="game" :france-price="francePrice" />

      <GamePlayersHistory :class="blockClass" :appid="game.appid" :name="game.name" heading="Joueurs connectés" has-zoom />

      <GameDna :class="blockClass" :appid="game.appid" :name="game.name" />

      <SimilarGames :class="blockClass" :appid="game.appid" />

      <GamePriceHistory :class="blockClass" v-if="!game.is_free" :appid="game.appid" :name="game.name" />

      <DataBlock
        v-if="!game.is_free"
        :class="blockClass"
        title="Le prix dans le monde"
        note="Boutique Steam, dernier relevé, converti en euros au taux de la BCE."
        :is-loading="pricesLoading"
        :has-error="pricesError"
        :is-empty="!worldValues.length"
        empty-message="Pas encore de prix relevé pour ce jeu."
        :height="420"
        @retry="refreshPrices()"
      >
        <template #actions>
          <NuxtLink :to="`/pricing?appid=${game.appid}`" class="link">Tous les pays</NuxtLink>
        </template>
        <WorldValueMap :values="worldValues" :label="`Carte des prix de ${game.name} par pays`" />
      </DataBlock>
    </template>
  </div>
</template>

<script setup lang="ts">
import type { GameDetail } from '~/types'

const FRANCE_ISO3 = 'FRA'
/** Chaque bloc de données devient une carte, inset dans les marges de la page. */
const blockClass = 'mx-4 my-4 rounded-2xl bg-deep/50 ring-1 ring-line md:mx-6'

const route = useRoute()
const appid = computed(() => Number(route.params.appid))

const { data: game, hasError, isMissing, refresh } = useApiResource<GameDetail>(() => `/games/${appid.value}/`)
const {
  prices,
  isLoading: pricesLoading,
  hasError: pricesError,
  refresh: refreshPrices
} = useGamePriceMap(appid)

useHead({ title: () => game.value?.name ?? 'Fiche jeu' })

const francePrice = computed(() => prices.value.find((price) => price.iso3 === FRANCE_ISO3))
const worldValues = computed(() => prices.value.map((price) => ({ iso3: price.iso3, value: price.price_eur })))
const studio = computed(() => game.value?.developers.join(', ') ?? '')
</script>
