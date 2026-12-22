// Draws every PNG icon from public/icon.svg. Needs Playwright: npx playwright install chromium
import { readFileSync, mkdirSync } from 'node:fs'
import { createRequire } from 'node:module'
const { chromium } = createRequire(import.meta.url)('playwright')
const svg = readFileSync('public/icon.svg', 'utf8'), square = svg.replace('rx="14"', '')
const inset = square.replace('<g fill', '<g transform="translate(9.6 9.6) scale(.7)" fill')
mkdirSync('app-icons', { recursive: true })
const b = await chromium.launch(), p = await b.newPage()
for (const [file, size, art] of [['public/icon-192.png', 192, svg], ['public/icon-512.png', 512, svg], ['public/icon-maskable.png', 512, inset], ['public/apple-touch-icon.png', 180, square], ['app-icons/icon.png', 1024, svg], ['app-icons/icon-square.png', 1024, square], ['app-icons/icon-inset.png', 1024, inset]]) {
  await p.setViewportSize({ width: size, height: size })
  await p.setContent(`<style>body{margin:0}svg{display:block;width:${size}px}</style>${art}`)
  await p.screenshot({ path: file, omitBackground: true })
}
await b.close()
