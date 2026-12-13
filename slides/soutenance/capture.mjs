// Refait les captures du diaporama en double densité (site lancé : front :3000, API :8000).
// Usage : PLAYWRIGHT=<.../node_modules/playwright/index.mjs> node capture.mjs [nom ...]
// Puis : python3 -I optimiser.py (réduit et convertit img/brut/ vers img/).
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const { chromium } = await import(process.env.PLAYWRIGHT || 'playwright')
const BASE = process.env.BASE || 'http://localhost:3000'
const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), 'img', 'brut')
fs.mkdirSync(OUT, { recursive: true })

const cache = `${process.env.HOME}/.cache/ms-playwright`
const version = fs.readdirSync(cache).filter((d) => /^chromium-\d+$/.test(d)).sort().pop()
const folder = fs.readdirSync(`${cache}/${version}`).find((d) => d.startsWith('chrome-'))
const executablePath = process.env.CHROME || `${cache}/${version}/${folder}/chrome`

// [nom, adresse, { titre : le bloc qui porte ce titre ; width, height : fenêtre ; play : course }]
const SHOTS = [
  ['accueil', '/', { width: 1440, height: 900 }],
  ['prix-pays', '/pricing?appid=218620', { title: 'Prix par pays', width: 1280 }],
  ['boutiques', '/pricing?appid=218620', { title: 'Steam est-il le moins cher', width: 1100 }],
  ['prix-moyen', '/world', { title: 'Prix moyen par pays', width: 1280 }],
  ['genres', '/genre-map', { title: 'Genre le plus surreprésenté', width: 1280 }],
  ['carte-jeux', '/game-map?appid=440', { title: 'Le catalogue en un nuage', width: 1280 }],
  ['course', '/player-race', { title: 'Course au fil des mois', width: 900, slider: 0.86 }],
  ['pepites', '/gem-finder', { title: 'Prix et avis positifs', width: 820 }],
  ['tags', '/tag-network', { title: 'Familles et associations', width: 1100, wait: 12000, oneNamePerFamily: true }],
  ['similaires', '/games/218620', { title: 'Si vous aimez ce jeu', width: 1280 }],
  ['mots', '/review-words?appid=70', { title: 'Half-Life', width: 1280 }],
  ['joueurs', '/games/218620', { title: 'Joueurs connectés depuis', width: 1280 }],
  ['sources', '/sources', { width: 1280, height: 800 }],
  ['france', '/genre-map', { title: '^France$', width: 900 }],
  ['rangs', '/player-race', { title: 'Course au fil des mois|Rangs|rang', width: 1280, click: 'Rangs' }],
]

const NAMED_TAGS = ['Adventure', 'Horror', 'Puzzle', 'Anime', '2D', 'Strategy', 'RPG', 'Simulation', 'Shooter', 'Multiplayer']
const only = process.argv.slice(2)
const browser = await chromium.launch({ executablePath, args: ['--no-sandbox'] })
for (const [name, url, o] of SHOTS) {
  if (only.length && !only.includes(name)) continue
  const context = await browser.newContext({
    viewport: { width: o.width, height: o.height || 900 },
    deviceScaleFactor: 2,
  })
  const page = await context.newPage()
  // Réseau des tags : un seul nom par famille, en grand, pour rester lisible projeté.
  if (o.oneNamePerFamily) {
    await page.route('**/stats/tag-network/**', async (route) => {
      const response = await route.fetch()
      const data = await response.json()
      const nodes = data.nodes.map((n) => ({ ...n, name: NAMED_TAGS.includes(n.name) ? n.name : '' }))
      await route.fulfill({ response, json: { ...data, nodes } })
    })
    await page.route(/TagNetworkChart\.vue/, async (route) => {
      const response = await route.fetch()
      const body = (await response.text())
        .replace('symbolSize > 18', 'true')
        .replace('fontSize: 11', 'fontSize: 19, fontWeight: 800, textBorderColor: "#12154a", textBorderWidth: 6')
      await route.fulfill({ response, body })
    })
  }
  await page.goto(BASE + url, { waitUntil: 'networkidle', timeout: 90000 }).catch(() => {})
  await page.waitForSelector('canvas, svg', { timeout: 30000 }).catch(() => {})
  await page.addStyleTag({
    content: '*{caret-color:transparent!important} ::-webkit-scrollbar{display:none}'
      + ' devframes-onboard,nuxt-devtools-frame{display:none!important}',
  })
  await page.waitForTimeout(o.wait || 5000)
  if (o.click) {
    await page.getByRole('button', { name: o.click, exact: true }).or(page.getByText(o.click, { exact: true })).first().click()
    await page.waitForTimeout(4000)
  }
  if (o.slider) {
    await page.locator('input[type=range]').first().evaluate((input, at) => {
      const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set
      set.call(input, String(Math.round(Number(input.max) * at)))
      input.dispatchEvent(new Event('input', { bubbles: true }))
      input.dispatchEvent(new Event('change', { bubbles: true }))
    }, o.slider)
    await page.waitForTimeout(4000)
  }
  const file = path.join(OUT, `${name}.png`)
  if (o.title) {
    const heading = page.getByRole('heading', { name: new RegExp(o.title) }).first()
    await heading.scrollIntoViewIfNeeded({ timeout: 30000 })
    await page.waitForTimeout(3000)
    const block = await heading.evaluateHandle((el) => el.closest('section') || el.parentElement.parentElement)
    await block.asElement().screenshot({ path: file })
  } else {
    await page.screenshot({ path: file })
  }
  console.log('ok', name)
  await context.close()
}
await browser.close()
