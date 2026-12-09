import test from 'node:test'
import assert from 'node:assert/strict'
import { probeMediaRange, validateMediaUrl } from '../src/lib/mediaProbe.js'

test('only accept complete HTTPS URLs without embedded credentials', () => {
  for (const value of ['', '/local.mp4', 'http://media.example/video.mp4', 'https://user:password@media.example/video.mp4']) {
    assert.throws(() => validateMediaUrl(value))
  }
  assert.equal(validateMediaUrl(' https://media.example/video.mp4?v=1 '), 'https://media.example/video.mp4?v=1')
})

function response(status, contentRange) {
  let cancelled = false
  return {
    value: { status, headers: new Headers({ ...(contentRange ? { 'Content-Range': contentRange } : {}), 'Content-Type': 'video/mp4' }), body: { async cancel() { cancelled = true } } },
    cancelled: () => cancelled,
  }
}

test('request one byte without credentials and cancel the response body', async () => {
  const res = response(206, 'bytes 0-0/40116938')
  const controller = new AbortController()
  const result = await probeMediaRange('https://media.example/video.mp4', {
    signal: controller.signal,
    fetchImpl: async (url, options) => {
      assert.equal(url, 'https://media.example/video.mp4')
      assert.equal(options.headers.Range, 'bytes=0-0')
      assert.equal(options.credentials, 'omit')
      assert.equal(options.mode, 'cors')
      assert.equal(options.signal, controller.signal)
      return res.value
    },
  })
  assert.equal(result.rangeVerified, true)
  assert.equal(res.cancelled(), true)
})

test('a server ignoring Range must not download the full video or pass verification', async () => {
  const res = response(200)
  const result = await probeMediaRange('https://media.example/video.mp4', { fetchImpl: async () => res.value })
  assert.equal(result.rangeVerified, false)
  assert.equal(res.cancelled(), true)
})

test('206 without a readable Content-Range remains unverified', async () => {
  const res = response(206)
  const result = await probeMediaRange('https://media.example/video.mp4', { fetchImpl: async () => res.value })
  assert.equal(result.rangeVerified, false)
})

test('HTTP errors cannot be counted as successful Range support', async () => {
  const res = response(404, 'bytes 0-0/40116938')
  const result = await probeMediaRange('https://media.example/video.mp4', { fetchImpl: async () => res.value })
  assert.equal(result.rangeVerified, false)
  assert.equal(res.cancelled(), true)
})

test('abort and CORS failures are reported to the caller', async () => {
  const error = new DOMException('Aborted', 'AbortError')
  await assert.rejects(probeMediaRange('https://media.example/video.mp4', { fetchImpl: async () => { throw error } }), error)
})
