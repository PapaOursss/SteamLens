import { mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises, type VueWrapper } from '@vue/test-utils'
import { defineComponent, h, type Component } from 'vue'

export { fakeApi } from './fetch'

/** Remplace ECharts, qui ne dessine pas hors d'un navigateur : on lit ce qu'on lui donne. */
export const ChartStub = defineComponent({
  name: 'VChart',
  props: { option: { type: Object, required: true } },
  setup: () => () => h('div', { 'data-chart': '' })
})

export async function settle(): Promise<void> {
  for (let turn = 0; turn < 5; turn++) {
    await flushPromises()
    await new Promise((resolve) => setTimeout(resolve, 0))
  }
}

export async function mountAt(component: Component, route = '/'): Promise<VueWrapper> {
  clearNuxtData()
  const wrapper = await mountSuspended(component, { route, global: { stubs: { VChart: ChartStub } } })
  await settle()
  return wrapper as VueWrapper
}

export function chartOptions(wrapper: VueWrapper): any[] {
  return wrapper.findAllComponents(ChartStub).map((chart) => chart.props('option'))
}

export function text(wrapper: VueWrapper): string {
  return wrapper.text().replace(/\s+/g, ' ')
}
