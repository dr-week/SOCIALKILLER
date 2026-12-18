/**
 * Zero-Dependency AWS Signature V4 Uploader for Cloudflare R2 (<105 lines)
 * Provides zero-egress public HTTPS video URLs required by Instagram Reels Graph API.
 */
import { createHash, createHmac } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'

function sha256Hex(data) {
  return createHash('sha256').update(data).digest('hex')
}

function hmac(key, data, encoding) {
  return createHmac('sha256', key).update(data).digest(encoding)
}

export function buildS3V4PutHeaders({ method = 'PUT', host, objectKey, payloadHash, accessKeyId, secretAccessKey, region = 'auto', now = new Date() }) {
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, '')
  const dateStamp = amzDate.slice(0, 8)
  const canonicalUri = `/${objectKey.replace(/^\/+/, '')}`
  const canonicalHeaders = `host:${host}\nx-amz-content-sha256:${payloadHash}\nx-amz-date:${amzDate}\n`
  const signedHeaders = 'host;x-amz-content-sha256;x-amz-date'
  const canonicalRequest = [method, canonicalUri, '', canonicalHeaders, signedHeaders, payloadHash].join('\n')
  const credentialScope = `${dateStamp}/${region}/s3/aws4_request`
  const stringToSign = ['AWS4-HMAC-SHA256', amzDate, credentialScope, sha256Hex(canonicalRequest)].join('\n')

  const kDate = hmac(`AWS4${secretAccessKey}`, dateStamp)
  const kRegion = hmac(kDate, region)
  const kService = hmac(kRegion, 's3')
  const kSigning = hmac(kService, 'aws4_request')
  const signature = hmac(kSigning, stringToSign, 'hex')

  return {
    'x-amz-date': amzDate,
    'x-amz-content-sha256': payloadHash,
    Authorization: `AWS4-HMAC-SHA256 Credential=${accessKeyId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`,
  }
}

export async function uploadRenderToR2({
  localFilePath,
  objectKey,
  contentType = 'video/mp4',
  fetchImpl = fetch,
} = {}) {
  const accountId = process.env.R2_ACCOUNT_ID || ''
  const bucket = process.env.R2_BUCKET_NAME || ''
  const accessKeyId = process.env.R2_ACCESS_KEY_ID || ''
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY || ''
  const publicBase = (process.env.R2_PUBLIC_BASE_URL || '').replace(/\/$/, '')

  if (!accountId || !bucket || !accessKeyId || !secretAccessKey || !existsSync(localFilePath)) {
    return {
      mode: 'local_vault_preview',
      publicUrl: publicBase ? `${publicBase}/${objectKey}` : `http://127.0.0.1:4174/api/engine/renders/${encodeURIComponent(objectKey)}`,
    }
  }

  const body = readFileSync(localFilePath)
  const host = `${bucket}.${accountId}.r2.cloudflarestorage.com`
  const payloadHash = sha256Hex(body)
  const headers = {
    'Content-Type': contentType,
    ...buildS3V4PutHeaders({ host, objectKey, payloadHash, accessKeyId, secretAccessKey }),
  }

  const res = await fetchImpl(`https://${host}/${objectKey.replace(/^\/+/, '')}`, {
    method: 'PUT',
    headers,
    body,
    signal: AbortSignal.timeout(30000),
  })
  if (!res.ok) throw new Error(`R2 upload failed (${res.status})`)

  return {
    mode: 'cloudflare_r2_live',
    publicUrl: publicBase ? `${publicBase}/${objectKey}` : `https://${host}/${objectKey}`,
  }
}
