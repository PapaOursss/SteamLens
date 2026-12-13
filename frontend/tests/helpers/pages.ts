import { beforeAll, afterAll, describe, expect, it, vi } from 'vitest'
import type { Component } from 'vue'
import { chartOptions, fakeApi, mountAt, text } from './app'
import type { Answer } from './fetch'
import { WORLD } from './games'

export interface PageCase {
  name: string
  page: Component
  route: string
  api: Record<string, Answer>
}

const TODAY = '2026-06-15T12:00:00Z'

/** Photographie de chaque page : son texte, ce que reçoivent ses graphiques, et sa panne. */
export function describePages(title: string, cases: PageCase[]) {
  describe(title, () => {
    beforeAll(() => {
      vi.useFakeTimers({ toFake: ['Date'] })
      vi.setSystemTime(new Date(TODAY))
    })
    afterAll(() => {
      vi.useRealTimers()
    })

    it.each(cases)('$name affiche ses données', async ({ page, route, api }) => {
      fakeApi({ '/world-110m.json': WORLD, ...api })
      const wrapper = await mountAt(page, route)
      expect(text(wrapper)).toMatchSnapshot('texte')
      expect(chartOptions(wrapper)).toMatchSnapshot('graphiques')
    })

    it.each(cases)('$name dit que l’API ne répond pas', async ({ page, route }) => {
      fakeApi({ '/world-110m.json': WORLD })
      expect(text(await mountAt(page, route))).toMatchSnapshot()
    })
  })
}
