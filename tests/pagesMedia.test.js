import assert from 'node:assert/strict'
import test from 'node:test'
import worker from '../cloudflare/worker.js'
import { getPagesVideoUrl, storyVideoFiles } from '../src/config/storyVideoFiles.js'
import { validateMediaUrl } from '../src/lib/mediaProbe.js'

const storyUrl = 'https://example.pages.dev/media/' + encodeURIComponent(storyVideoFiles.cs)
const metadata = { size: 10, httpEtag: '"video-etag"' }

test('only the approved story keys are readable and static assets keep their normal route', async () => {
  const env = {
    STORY_MEDIA: {
      async head() { throw new Error('Denied requests must not reach R2') },
      async get() { throw new Error('Denied requests must not reach R2') },
    },
    ASSETS: { fetch: async request => new Response(new URL(request.url).pathname) },
  }
  for (const path of ['/media/private.mp4', '/media/%2F' + encodeURIComponent(storyVideoFiles.cs), '/media/%zz']) {
    assert.equal((await worker.fetch(new Request('https://example.pages.dev' + path), env)).status, 404)
  }
  const refused = await worker.fetch(new Request(storyUrl, { method: 'PUT' }), env)
  assert.equal(refused.status, 405)
  assert.equal(refused.headers.get('allow'), 'GET, HEAD')
  assert.equal(await (await worker.fetch(new Request('https://example.pages.dev/assets/app.js'), env)).text(), '/assets/app.js')
  assert.equal((await worker.fetch(new Request(storyUrl), {})).status, 503)
})

test('all five versioned paths resolve to their exact R2 object keys with bodyless HEAD', async () => {
  for (const [id, filename] of Object.entries(storyVideoFiles)) {
    const env = { STORY_MEDIA: { head: async key => {
      assert.equal(key, filename)
      return metadata
    } } }
    const url = getPagesVideoUrl(id, 'https://example.pages.dev')
    assert.equal(validateMediaUrl(url), url)
    const result = await worker.fetch(new Request(url, { method: 'HEAD', headers: { Range: 'bytes=0-0' } }), env)
    assert.equal(result.status, 200)
    assert.equal(result.body, null)
    assert.equal(result.headers.get('content-type'), 'video/mp4')
    assert.equal(result.headers.get('content-length'), '10')
    assert.equal(result.headers.get('accept-ranges'), 'bytes')
  }
})

test('R2 streams the requested bytes with partial response metadata', async () => {
  const request = new Request(storyUrl, { headers: { Range: 'bytes=2-4' } })
  const env = { STORY_MEDIA: { get: async (key, options) => {
    assert.equal(key, storyVideoFiles.cs)
    assert.equal(options.range.get('Range'), 'bytes=2-4')
    return { ...metadata, body: new Blob(['234']).stream(), range: { offset: 2, length: 3 } }
  } } }
  const response = await worker.fetch(request, env)
  assert.equal(response.status, 206)
  assert.equal(response.headers.get('content-length'), '3')
  assert.equal(response.headers.get('content-range'), 'bytes 2-4/10')
  assert.equal(response.headers.get('etag'), '"video-etag"')
  assert.equal(await response.text(), '234')
})

test('an unsatisfiable range is recoverable and an unverified If-Range returns the full object', async () => {
  const env = { STORY_MEDIA: {
    head: async () => metadata,
    get: async (key, options) => {
      if (options.range?.has('Range')) throw new Error('InvalidRange (10039)')
      return { ...metadata, body: new Blob(['0123456789']).stream() }
    },
  } }
  const headers = { Range: 'bytes=10-' }
  const invalid = await worker.fetch(new Request(storyUrl, { headers }), env)
  assert.equal(invalid.status, 416)
  assert.equal(invalid.headers.get('content-range'), 'bytes */10')

  const full = await worker.fetch(new Request(storyUrl, { headers: { ...headers, 'If-Range': '"old"' } }), env)
  assert.equal(full.status, 200)
  assert.equal(full.headers.get('content-length'), '10')
  assert.equal(await full.text(), '0123456789')
})
