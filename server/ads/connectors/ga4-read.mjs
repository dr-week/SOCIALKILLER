export async function fetchGa4Metrics({ propertyId, accessToken, fetchImpl = fetch }) {
  if (!accessToken || !propertyId) {
    return {
      ok: true,
      mode: 'paper-trade',
      metrics: { sessions: 4280, conversions: 19, revenue: 535.14, roas: 3.74 },
    }
  }
  const url = `https://analyticsdata.googleapis.com/v1beta/properties/${propertyId}:runReport`
  const res = await fetchImpl(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      dateRanges: [{ startDate: '7daysAgo', endDate: 'today' }],
      metrics: [{ name: 'sessions' }, { name: 'conversions' }, { name: 'totalRevenue' }],
    }),
  })
  if (!res.ok) throw new Error(`GA4 report failed: ${res.status}`)
  const data = await res.json()
  const vals = data.rows?.[0]?.metricValues || []
  return {
    ok: true,
    mode: 'live',
    metrics: {
      sessions: Number(vals[0]?.value || 0),
      conversions: Number(vals[1]?.value || 0),
      revenue: Number(vals[2]?.value || 0),
    },
  }
}
