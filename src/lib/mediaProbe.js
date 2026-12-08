export function validateMediaUrl(value) {
  let url
  try {
    url = new URL(value.trim())
  } catch {
    throw new Error('請填入完整的 HTTPS 影片網址。')
  }
  if (url.protocol !== 'https:') throw new Error('線上測試請使用 HTTPS 影片網址。')
  if (url.username || url.password) throw new Error('影片網址不應包含帳號或密碼。')
  return url.href
}

// Read headers only, then cancel the body even when the server ignores Range.
export async function probeMediaRange(value, { signal, fetchImpl = fetch } = {}) {
  const url = validateMediaUrl(value)
  const response = await fetchImpl(url, {
    method: 'GET',
    mode: 'cors',
    credentials: 'omit',
    cache: 'no-store',
    headers: { Range: 'bytes=0-0' },
    signal,
  })
  try {
    const contentRange = response.headers.get('Content-Range')
    return {
      status: response.status,
      contentType: response.headers.get('Content-Type'),
      contentRange,
      contentLength: response.headers.get('Content-Length'),
      acceptRanges: response.headers.get('Accept-Ranges'),
      rangeVerified: response.status === 206 && /^bytes 0-0\/\d+$/.test(contentRange ?? ''),
    }
  } finally {
    await response.body?.cancel()
  }
}
