// Captures d'écran des visuels du site (site déjà lancé sur localhost:3000).
// Usage : NODE_PATH=<dossier avec playwright> node capturer.mjs [prefixe-de-nom ...]
// Variables : BASE (défaut http://localhost:3000), CHROME (exécutable chromium), OUT (dossier).
import { chromium } from 'playwright'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const BASE = process.env.BASE || 'http://localhost:3000'
const OUT = process.env.OUT || path.dirname(fileURLToPath(import.meta.url))
const home = process.env.HOME
const CHROME = process.env.CHROME || (() => {
  const d = `${home}/.cache/ms-playwright`
  const v = fs.readdirSync(d).filter(x => /^chromium-\d+$/.test(x)).sort().pop()
  const sub = fs.readdirSync(`${d}/${v}`).find(x => x.startsWith('chrome-'))
  return `${d}/${v}/${sub}/chrome`
})()

const D = { width: 1920, height: 1080 }, T = { width: 390, height: 844 }
const L = [
  ['01-accueil', '/'],
  ['02-fiche-jeu', '/games/218620'],
  ['03-jeux-similaires', '/games/218620', { el: 'similaires' }],
  ['04-comparateur-prix', '/pricing?appid=218620', { full: true }],
  ['05-comparateur-jeux', '/comparer?ids=218620,440,570', { full: true }],
  ['06-carte-prix-monde', '/world', { full: true }],
  ['07-carte-genres', '/genre-map', { full: true }],
  ['08-carte-studios', '/studios', { full: true }],
  ['09-carte-jeux', '/game-map?appid=440'],
  ['10-course-joueurs', '/player-race', { race: true }],
  ['11-pepites', '/gem-finder'],
  ['12-reseau-tags', '/tag-network', { full: true }],
  ['13-genres', '/genres'],
  ['14-mots-avis', '/review-words', { full: true }],
  ['15-mots-avis-jeu', '/review-words?appid=70', { full: true }],
  ['16-prix-vers-accueil', '/sankey-pricing'],
  ['17-pouvoir-achat', '/purchasing-power', { full: true }],
  ['18-sources', '/sources'],
  ['19-labo', '/lab'],
  ['20-accueil-clair', '/', { light: true }],
  ['21-accueil-telephone', '/', { vp: T }],
  ['22-fiche-telephone', '/games/218620', { vp: T }],
]
const only = process.argv.slice(2)
const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] })
for (const [name, url, o = {}] of L) {
  if (only.length && !only.some(p => name.startsWith(p))) continue
  const ctx = await b.newContext({ viewport: o.vp || D, deviceScaleFactor: 1 })
  if (o.light) await ctx.addInitScript(() => localStorage.setItem('steamlens-theme', 'light'))
  const p = await ctx.newPage()
  await p.goto(BASE + url, { waitUntil: 'networkidle', timeout: 90000 }).catch(() => {})
  await p.waitForSelector('canvas, svg', { timeout: 10000 }).catch(() => {})
  await p.addStyleTag({ content: '*{caret-color:transparent!important} ::-webkit-scrollbar{display:none} devframes-onboard,nuxt-devtools-frame{display:none!important}' })
  await p.waitForTimeout(5000)
  const file = path.join(OUT, name + '.png')
  if (o.race) {
    await p.getByText('Lecture animée').first().click()
    await p.waitForTimeout(9000)
  }
  if (o.el) {
    const h = p.getByText(/Si vous aimez ce jeu/).first()
    await h.scrollIntoViewIfNeeded()
    await p.waitForTimeout(3000)
    const box = await h.evaluateHandle(e => e.closest('section') || e.parentElement.parentElement)
    await box.asElement().screenshot({ path: file })
  } else await p.screenshot({ path: file, fullPage: !!o.full })
  console.log('ok', name)
  await ctx.close()
}
await b.close()
