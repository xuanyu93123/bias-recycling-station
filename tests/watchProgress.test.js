import test from 'node:test'
import assert from 'node:assert/strict'
import { continuousPlayedUntil, createWatchProgress } from '../src/lib/watchProgress.js'

test('played evidence must start at zero and cannot join an unwatched gap', () => {
  assert.equal(continuousPlayedUntil([]), 0)
  assert.equal(continuousPlayedUntil([[30, 60]]), 0)
  assert.equal(continuousPlayedUntil([[0, 3], [30, 60]]), 3)
  assert.equal(continuousPlayedUntil([[0, 3], [3.01, 8]]), 8)
  assert.equal(continuousPlayedUntil([[0, 3], [3.1, 8]]), 3)
  assert.equal(continuousPlayedUntil([[0, 3], [NaN, 8]]), 3)
})

test('wall time or a position alone cannot earn viewing progress', () => {
  const progress = createWatchProgress()
  progress.begin(0, 0)
  assert.equal(progress.observe({ position: 0, at: 60000, ranges: [] }).watchedUntil, 0)
  assert.equal(progress.observe({ position: 60, at: 120000, ranges: [] }).correctTo, 0)
})

test('normal samples extend the continuous range and repeated or backward samples never reduce it', () => {
  const progress = createWatchProgress()
  progress.begin(0, 1000)
  assert.equal(progress.observe({ position: 3, at: 4000, ranges: [[0, 3]] }).watchedUntil, 3)
  assert.equal(progress.observe({ position: 3, at: 4000, ranges: [[0, 3]] }).watchedUntil, 3)
  progress.stop()
  progress.begin(1, 5000)
  assert.equal(progress.observe({ position: 2, at: 6000, ranges: [[0, 3]] }).watchedUntil, 3)
  assert.equal(progress.observe({ position: 4, at: 8000, ranges: [[0, 4]] }).watchedUntil, 4)
})

test('sudden jumps, disconnected ranges and non-finite positions restore the last verified position', () => {
  for (const bad of [
    { position: 40, at: 3100, ranges: [[0, 40]] },
    { position: 40, at: 45000, ranges: [[0, 3], [30, 40]] },
    { position: NaN, at: 4000, ranges: [[0, 40]] },
    { position: 4, at: Infinity, ranges: [[0, 4]] },
    { position: 4, at: 2000, ranges: [[0, 4]] },
  ]) {
    const progress = createWatchProgress()
    progress.begin(0, 0)
    progress.observe({ position: 3, at: 3000, ranges: [[0, 3]] })
    assert.equal(progress.observe(bad).correctTo, 3)
    assert.equal(progress.watchedUntil, 3)
  }
})

test('stopping an anchor prevents an interruption from contributing progress', () => {
  const progress = createWatchProgress()
  progress.begin(0, 0)
  progress.observe({ position: 3, at: 3000, ranges: [[0, 3]] })
  progress.stop()
  assert.equal(progress.observe({ position: 60, at: 60000, ranges: [[0, 60]] }).correctTo, 3)
  assert.equal(progress.begin(60, 60000).correctTo, 3)
  progress.begin(3, 60000)
  assert.equal(progress.observe({ position: 4, at: 61000, ranges: [[0, 60]] }).watchedUntil, 4)
})
