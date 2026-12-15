<template>
  <div v-if="currentSource && isFitted" class="relative overflow-hidden bg-deep">
    <img :src="currentSource" alt="" aria-hidden="true" class="absolute inset-0 h-full w-full scale-110 object-cover opacity-60 blur-xl">
    <img
      :src="currentSource"
      :alt="''"
      :width="width"
      :height="height"
      :loading="isPriority ? 'eager' : 'lazy'"
      :fetchpriority="isPriority ? 'high' : undefined"
      decoding="async"
      class="relative block h-full w-full object-contain"
      @error="sourceIndex++"
    >
  </div>
  <img
    v-else-if="currentSource"
    :src="currentSource"
    alt=""
    :width="width"
    :height="height"
    :loading="isPriority ? 'eager' : 'lazy'"
    :fetchpriority="isPriority ? 'high' : undefined"
    decoding="async"
    class="block bg-deep object-cover"
    @error="sourceIndex++"
  >
  <div v-else class="flex items-center justify-center overflow-hidden bg-raised p-2 text-center font-display font-bold text-soft" aria-hidden="true">
    {{ initial }}
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    sources: string[]
    name: string
    width: number
    height: number
    isPriority?: boolean
    /** Image entière (jamais recadrée), posée sur son propre flou. */
    isFitted?: boolean
  }>(),
  { isPriority: false, isFitted: false }
)

const sourceIndex = ref(0)
const currentSource = computed(() => props.sources[sourceIndex.value])
const initial = computed(() => props.name.charAt(0).toUpperCase())

watch(
  () => props.sources.join(),
  () => {
    sourceIndex.value = 0
  }
)
</script>
