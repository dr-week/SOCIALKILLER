import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

test('gis hint helper and workflow env are wired', () => {
  assert.match(readFileSync('src/domain/storage/google-gis.ts', 'utf8'), /getGisHint/)
  assert.match(readFileSync('.github/workflows/deploy-pages.yml', 'utf8'), /VITE_GOOGLE_CLIENT_ID/)
})
