<template>
  <div>
    <PageIntro title="Ce qui tourne sous Linux" is-lab />

    <DataBlock
      title="Les niveaux, genre par genre"
      note="ProtonDB. Platine : marche sans réglage. Injouable : ne marche pas."
      :is-loading="isLoading"
      :has-error="hasError"
      :is-empty="!hasReports"
      :height="420"
      @retry="refresh()"
    >
      <ProtonStacks :genres="data!.by_genre" />
    </DataBlock>
  </div>
</template>

<script setup lang="ts">
import type { ProtonStats } from '~/types'

useHead({ title: 'Steam Deck' })

const { data, isLoading, hasError, refresh } = useApiResource<ProtonStats>('/stats/proton/')

const hasReports = computed(() =>
  (data.value?.by_genre ?? []).some((row) => Object.values(row.counts).some((count) => count > 0))
)
</script>
