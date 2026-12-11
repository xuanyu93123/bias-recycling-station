import { pagesMediaPath, storyVideoFiles } from '../src/config/storyVideoFiles.js'

const publicVideos = new Set(Object.values(storyVideoFiles))

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url)
    if (!pathname.startsWith(pagesMediaPath)) return env.ASSETS.fetch(request)

    let key
    try {
      key = decodeURIComponent(pathname.slice(pagesMediaPath.length))
    } catch {
      return new Response(null, { status: 404 })
    }
    if (!publicVideos.has(key)) return new Response(null, { status: 404 })

    const { method } = request
    if (method !== 'GET' && method !== 'HEAD') {
      return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } })
    }

    const bucket = env.STORY_MEDIA
    if (!bucket) return new Response(null, { status: 503 })

    // If the validator cannot be checked, serve the entire object for If-Range.
    const range = request.headers.has('If-Range') ? undefined : request.headers
    let media
    try {
      media = method === 'HEAD' ? await bucket.head(key) : await bucket.get(key, { range })
    } catch (error) {
      // The R2 API signals a valid but unsatisfiable range with this error code.
      if (!(error instanceof Error && error.message.endsWith('(10039)'))) throw error
      const metadata = await bucket.head(key)
      if (!metadata) return new Response(null, { status: 404 })
      return new Response(null, {
        status: 416,
        headers: {
          'Accept-Ranges': 'bytes',
          'Content-Range': `bytes */${metadata.size}`,
        },
      })
    }
    if (!media) return new Response(null, { status: 404 })

    const headers = new Headers({
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'public, max-age=86400, immutable',
      'Content-Length': String(media.size),
      'Content-Type': 'video/mp4',
      ETag: media.httpEtag,
    })
    if (method === 'HEAD') return new Response(null, { headers })

    const servedRange = media.range
    if (servedRange && servedRange.length > 0 && servedRange.length < media.size) {
      const { offset, length } = servedRange
      headers.set('Content-Length', String(length))
      headers.set('Content-Range', `bytes ${offset}-${offset + length - 1}/${media.size}`)
      return new Response(media.body, { status: 206, headers })
    }

    return new Response(media.body, { headers })
  },
}
