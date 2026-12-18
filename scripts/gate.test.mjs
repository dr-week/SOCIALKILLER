import test from 'node:test'
import assert from 'node:assert/strict'
import { extractFailureLines, nextAttempt, shouldStop } from './gate.mjs'

test('extractFailureLines keeps only error lines and caps length', () => {
  const out = ['ok a', ...Array.from({ length: 40 }, (_, i) => `src/x.ts(${i},1): error TS2322: bad`), 'ok b'].join('\n')
  const lines = extractFailureLines(out)
  assert.equal(lines.length, 15)
  assert.ok(lines.every(l => l.includes('TS2322')))
})

test('extractFailureLines falls back to tail when no pattern matches', () => {
  const lines = extractFailureLines(Array.from({ length: 30 }, (_, i) => `line ${i}`).join('\n'), 3)
  assert.deepEqual(lines, ['line 27', 'line 28', 'line 29'])
  assert.equal(lines.length, 3)
})

test('attempt counter stops after 2 failed fixes and resets on pass', () => {
  let s = {}
  s = nextAttempt(s, 'build', false)
  s = nextAttempt(s, 'build', false)
  assert.equal(shouldStop(s, 'build'), false)
  s = nextAttempt(s, 'build', false)
  assert.equal(shouldStop(s, 'build'), true)
  s = nextAttempt(s, 'build', true)
  assert.equal(shouldStop(s, 'build'), false)
})
