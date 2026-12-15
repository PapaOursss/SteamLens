<template>
  <div>
    <PageIntro title="Regardés ou joués ?" />

    <div v-if="isLoading" class="mx-4 h-80 animate-pulse bg-deep motion-reduce:animate-none md:mx-6" />
    <div v-else-if="hasError" class="gutter flex flex-wrap items-center gap-4 bg-deep py-8" role="alert">
      <p>Ces données n'arrivent pas : l'API de SteamLens ne répond pas.</p>
      <button type="button" class="button" @click="refresh()">Réessayer</button>
    </div>
    <div v-else-if="data" class="gutter grid gap-10 pt-2 lg:grid-cols-2">
      <HypeList
        title="Plus regardés que joués"
        description="Beaucoup de spectateurs pour peu de joueurs."
        :games="data.watched_more"
      />
      <HypeList
        title="Joués en silence"
        description="Des communautés actives que le streaming ignore."
        :games="data.played_in_silence"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { HypeStats } from '~/types'

useHead({ title: 'Tendances' })

const { data, isLoading, hasError, refresh } = useApiResource<HypeStats>('/stats/hype/')
</script>
