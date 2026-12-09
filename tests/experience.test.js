import test from 'node:test'
import assert from 'node:assert/strict'
import { createExperience } from '../src/composables/experience.js'
import { stories } from '../src/config/stories.js'

// 僅供狀態測試；不更改正式目錄或輸出到前端。
const catalog = stories.map((story, index) => Object.freeze({ ...story, enabled: index < 2 }))

function fixture() { return createExperience({ catalog }) }
function enterWatch(experience) {
  experience.startExperience()
  experience.selectStory('service-science')
  experience.confirmStory()
  experience.startWatching()
  return experience.createPlaybackSession()
}
function complete(session, durationSeconds = 43.669333) {
  session.setStatus('playing')
  session.reportProgress({ watchedUntil: durationSeconds, position: durationSeconds })
  return session.complete({ ended: true, durationSeconds })
}

test('new instances start at home without a story or an unlocked video', () => {
  const first = fixture()
  const second = fixture()
  enterWatch(first)
  assert.equal(second.state.currentStep, 'home')
  assert.equal(second.state.selectedStoryId, null)
  assert.equal(second.state.videoCompleted, false)
  assert.equal(second.createPlaybackSession(), null)
  assert.equal(second.confirmExit(), false)
  assert.equal(second.confirmStory(), false)
})

test('selection uses the shared catalog, rejects unavailable IDs, and accepts only one click', () => {
  const experience = fixture()
  assert.equal(experience.selectStory('service-science'), false)
  assert.equal(experience.startExperience(), true)
  for (const id of ['hss', 'missing', 'CS', undefined]) assert.equal(experience.selectStory(id), false)
  assert.equal(experience.selectStory('service-science'), true)
  assert.equal(experience.selectStory('economics'), false)
  assert.equal(experience.selectedStory.value, catalog[0])
  assert.equal(experience.confirmStory(), true)
  assert.equal(experience.confirmStory(), false)
  assert.equal(experience.reselectStory(), false)
  assert.equal(experience.startWatching(), true)
  assert.equal(experience.startWatching(), false)
})

test('reselecting is allowed only in the introduction and clears the previous choice', () => {
  const experience = fixture()
  experience.startExperience()
  experience.selectStory('service-science')
  assert.equal(experience.reselectStory(), true)
  assert.equal(experience.state.selectedStoryId, null)
  assert.equal(experience.selectedStory.value, undefined)
  assert.equal(experience.state.videoStatus, 'idle')
  assert.equal(experience.selectStory('economics'), true)
  assert.equal(experience.selectedStory.value.studentName, '佳宜')
  assert.equal(experience.state.videoCompleted, false)
})

test('time alone, an ended event alone, invalid duration or incomplete ranges cannot unlock after', () => {
  const experience = fixture()
  const session = enterWatch(experience)
  assert.equal(experience.writeReframe(), false)
  session.setStatus('playing')
  for (const durationSeconds of [NaN, Infinity, 0, -1, 43.669333]) {
    assert.equal(session.complete({ ended: true, durationSeconds }), false)
  }
  session.reportProgress({ watchedUntil: 3, position: 3 })
  assert.equal(session.complete({ ended: true, durationSeconds: 43.669333 }), false)
  session.reportProgress({ watchedUntil: 43.669333, position: 43.669333 })
  assert.equal(session.complete({ ended: false, durationSeconds: 43.669333 }), false)
  assert.equal(experience.writeReframe(), false)
  assert.equal(session.complete({ ended: true, durationSeconds: 43.669333 }), true)
  assert.equal(experience.state.currentStep, 'watch')
  assert.equal(experience.writeReframe(), true)
  assert.equal(experience.writeReframe(), false)
})

test('progress accepts only finite verified ranges during playing and keeps pause/error state', () => {
  const experience = fixture()
  const session = enterWatch(experience)
  assert.equal(session.reportProgress({ watchedUntil: 3, position: 3 }), false)
  assert.equal(session.setStatus('completed'), false)
  session.setStatus('playing')
  for (const progress of [
    { watchedUntil: NaN, position: 0 }, { watchedUntil: 1, position: Infinity },
    { watchedUntil: 1, position: 2 }, { watchedUntil: 1, position: -1 },
  ]) assert.equal(session.reportProgress(progress), false)
  session.reportProgress({ watchedUntil: 5, position: 5 })
  assert.equal(session.reportProgress({ watchedUntil: 4, position: 4 }), false)
  session.setStatus('paused')
  assert.equal(session.reportProgress({ watchedUntil: 6, position: 6 }), false)
  assert.equal(session.complete({ ended: true, durationSeconds: 5 }), false)
  session.setStatus('error', '斷線')
  assert.equal(experience.state.videoError, '斷線')
  assert.equal(experience.state.watchedUntil, 5)
  assert.equal(experience.state.lastPlaybackPosition, 5)
  assert.equal(experience.state.videoCompleted, false)
})

test('exit confirmation blocks transitions and callbacks; cancel keeps the same story and progress', () => {
  const experience = fixture()
  const session = enterWatch(experience)
  session.setStatus('playing')
  session.reportProgress({ watchedUntil: 5, position: 5 })
  assert.equal(experience.requestExit(), true)
  assert.equal(experience.requestExit(), false)
  assert.equal(experience.state.videoStatusBeforeExit, 'playing')
  assert.equal(session.isCurrent(), false)
  assert.equal(session.setStatus('playing'), false)
  assert.equal(session.reportProgress({ watchedUntil: 6, position: 6 }), false)
  assert.equal(session.complete({ ended: true, durationSeconds: 5 }), false)
  assert.equal(experience.writeReframe(), false)
  assert.equal(experience.cancelExit(), true)
  assert.equal(experience.state.selectedStoryId, 'service-science')
  assert.equal(experience.state.watchedUntil, 5)
  assert.equal(session.isCurrent(), true)
})

test('confirming exit cleans every resource once before old callbacks can run and clears all state', () => {
  const experience = fixture()
  const initial = { ...experience.state }
  const session = enterWatch(experience)
  session.setStatus('playing')
  session.reportProgress({ watchedUntil: 8, position: 8 })
  const cleaned = []
  session.onCleanup(() => {
    cleaned.push('audio stopped')
    assert.equal(session.complete({ ended: true, durationSeconds: 8 }), false)
  })
  session.onCleanup(() => cleaned.push('events removed'))
  session.onCleanup(() => cleaned.push('fetch aborted'))
  session.onCleanup(() => cleaned.push('timer cleared'))
  experience.requestExit()
  assert.equal(experience.confirmExit(), true)
  assert.deepEqual(cleaned, ['audio stopped', 'events removed', 'fetch aborted', 'timer cleared'])
  assert.deepEqual({ ...experience.state }, initial)
  session.dispose()
  assert.equal(cleaned.length, 4)
  assert.equal(experience.confirmExit(), false)
})

test('a stale session cannot unlock a new round even when it selects the same story', () => {
  const experience = fixture()
  const stale = enterWatch(experience)
  experience.resetExperience()
  const current = enterWatch(experience)
  assert.equal(stale.setStatus('playing'), false)
  assert.equal(stale.reportProgress({ watchedUntil: 43.669333, position: 43.669333 }), false)
  assert.equal(stale.complete({ ended: true, durationSeconds: 43.669333 }), false)
  stale.dispose()
  assert.equal(current.isCurrent(), true)
  assert.equal(experience.state.videoCompleted, false)
  assert.equal(complete(current), true)
})

test('a replaced playback session invalidates late events and cleans up late resource registrations', () => {
  const experience = fixture()
  const stale = enterWatch(experience)
  let cleaned = 0
  stale.onCleanup(() => cleaned++)
  const current = experience.createPlaybackSession()
  assert.equal(cleaned, 1)
  stale.onCleanup(() => cleaned++)
  assert.equal(cleaned, 2)
  assert.equal(stale.isCurrent(), false)
  assert.equal(current.isCurrent(), true)
})

test('completion clears choice and progress, stays done, then starts a fresh locked round', () => {
  const experience = fixture()
  const session = enterWatch(experience)
  let cleaned = 0
  session.onCleanup(() => cleaned++)
  complete(session)
  assert.equal(experience.createPlaybackSession(), null)
  assert.equal(experience.writeReframe(), true)
  assert.equal(cleaned, 1)
  assert.equal(session.isCurrent(), false)
  assert.equal(experience.finishWriting(), true)
  assert.equal(experience.finishWriting(), false)
  assert.equal(experience.finishExperience(), true)
  assert.equal(experience.finishExperience(), false)
  assert.equal(experience.state.currentStep, 'done')
  assert.equal(experience.state.selectedStoryId, null)
  assert.equal(experience.state.videoCompleted, false)
  assert.equal(experience.state.watchedUntil, 0)
  assert.equal(experience.requestExit(), false)
  assert.equal(experience.restartExperience(), true)
  experience.selectStory('economics')
  assert.equal(experience.selectedStory.value, catalog[1])
  assert.equal(experience.state.videoCompleted, false)
  assert.equal(experience.writeReframe(), false)
})

test('resetExperience always resets to home and cannot be used to choose a later step', () => {
  const experience = fixture()
  enterWatch(experience)
  experience.resetExperience('after')
  assert.equal(experience.state.currentStep, 'home')
  assert.equal(experience.state.selectedStoryId, null)
})

test('a failed cleanup still invalidates callbacks, resets state and cleans the other resources', t => {
  const report = t.mock.method(console, 'error', () => {})
  const experience = fixture()
  const session = enterWatch(experience)
  let stopped = false
  session.onCleanup(() => { throw new Error('failed cleanup') })
  session.onCleanup(() => { stopped = true })
  experience.resetExperience()
  assert.equal(stopped, true)
  assert.equal(report.mock.callCount(), 1)
  assert.equal(session.isCurrent(), false)
  assert.equal(experience.state.currentStep, 'home')
})
