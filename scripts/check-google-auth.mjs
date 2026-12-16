/**
 * Diagnostic script for Google OAuth / Google Ads credentials & fallback readiness.
 */
import { pullGoogleInsights } from '../server/ads/connectors/google-ads-read.mjs'

const keys = [
  'GOOGLE_CLIENT_ID',
  'GOOGLE_CLIENT_SECRET',
  'GOOGLE_ADS_DEVELOPER_TOKEN',
  'GOOGLE_ADS_CUSTOMER_ID',
  'GOOGLE_ACCESS_TOKEN',
]

console.log('=== Google Auth & Ads Readiness Check ===')
let configured = 0
for (const k of keys) {
  const present = Boolean(process.env[k] && process.env[k].trim())
  if (present) configured++
  console.log(` - ${k}: ${present ? 'SET' : 'MISSING (paper-trade fallback active)'}`)
}

const result = await pullGoogleInsights({
  brandId: 'danger-labs',
  customerId: process.env.GOOGLE_ADS_CUSTOMER_ID,
  accessToken: process.env.GOOGLE_ACCESS_TOKEN,
  developerToken: process.env.GOOGLE_ADS_DEVELOPER_TOKEN,
})

console.log(`\nConnector check: source=${result.source}, synced=${result.synced}`)
if (configured < keys.length) {
  console.log('Note: Live Google OAuth/Ads login is not configured; paper-trade mode is active.')
}
