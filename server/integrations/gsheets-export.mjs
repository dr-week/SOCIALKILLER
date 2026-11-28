const SHEETS_API = 'https://sheets.googleapis.com/v4/spreadsheets'

export async function exportToGoogleSheets({ title, rows, accessToken, fetchImpl = fetch }) {
  if (!accessToken) {
    return { ok: true, mode: 'paper-trade', title, rowCount: rows.length, csvFallback: rows.map((r) => r.join(',')).join('\n') }
  }
  const createRes = await fetchImpl(SHEETS_API, {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ properties: { title } }),
  })
  if (!createRes.ok) throw new Error(`Sheets create failed: ${createRes.status}`)
  const sheet = await createRes.json()
  const range = 'Sheet1!A1'
  const updateRes = await fetchImpl(`${SHEETS_API}/${sheet.spreadsheetId}/values/${range}?valueInputOption=USER_ENTERED`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ values: rows }),
  })
  if (!updateRes.ok) throw new Error(`Sheets update failed: ${updateRes.status}`)
  return { ok: true, mode: 'live', spreadsheetId: sheet.spreadsheetId, url: sheet.spreadsheetUrl, rowCount: rows.length }
}
