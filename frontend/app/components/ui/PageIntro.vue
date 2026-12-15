<template>
  <div class="gutter grid gap-4 pb-8 pt-8 md:pb-10 md:pt-12 lg:items-end lg:gap-10" :class="{ 'lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]': $slots.default }">
    <div class="min-w-0">
      <NuxtLink v-if="isLab" to="/lab" class="link mb-1 text-soft">Labo</NuxtLink>
      <h1 class="overflow-hidden text-ellipsis whitespace-nowrap text-[clamp(1.25rem,4vw,3.75rem)] leading-none">{{ title }}</h1>
      <slot name="under-title" />
    </div>
    <div v-if="$slots.default" class="max-w-prose text-lg leading-relaxed text-soft">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ title: string; isLab?: boolean }>()
</script>
