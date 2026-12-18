import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { MANIFESTO_SLIDES } from '../src/features/manifesto/manifesto-slides.ts'

const BANNED_BUZZWORDS = ['orchestration', 'synergy', 'revolutionary', 'unleash', 'investor pitch']

test('Manifesto deck defines 8 builder-first slides with verified links and zero AI buzzwords', () => {
  assert.equal(MANIFESTO_SLIDES.length, 8)
  assert.equal(MANIFESTO_SLIDES[0]?.headline, 'Everyone knows how to make software. We know how to make better software.')

  const fullText = JSON.stringify(MANIFESTO_SLIDES).toLowerCase()
  for (const banned of BANNED_BUZZWORDS) {
    assert.equal(fullText.includes(banned), false, `Found banned term: ${banned}`)
  }

  for (const url of [
    'https://dr-week.github.io',
    'https://github.com/dr-week/',
    'https://github.com/dr-week/fast-framework',
    'https://github.com/dr-week/absurd-lowpoly-content-engine',
    'https://www.youtube.com/@DishantNaik'
  ]) {
    assert.equal(JSON.stringify(MANIFESTO_SLIDES).includes(url), true, `Missing verified URL: ${url}`)
  }

  const launcher = readFileSync('src/features/app-shell/MiniAppLauncher.vue', 'utf8')
  assert.match(launcher, />Manifesto</)
  assert.equal(/investor pitch/i.test(launcher), false)
})
