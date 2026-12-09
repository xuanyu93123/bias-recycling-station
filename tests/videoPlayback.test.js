import test from 'node:test'
import assert from 'node:assert/strict'
import { createExperience } from '../src/composables/experience.js'
import { stories } from '../src/config/stories.js'
import { createVideoPlayback } from '../src/lib/videoPlayback.js'

class FakeVideo extends EventTarget {
  currentTime = 0
  duration = 8
  paused = true
  ended = false
  seeking = false
  readyState = 4
  playbackRate = 1
  ranges = []
  loads = 0
  pauses = 0
  error = null
  src = ''
  get played() { return { length: this.ranges.length, start: i => this.ranges[i][0], end: i => this.ranges[i][1] } }
  load() { this.loads += 1 }
  removeAttribute(name) { if (name === 'src') this.src = '' }
  emit(type) { this.dispatchEvent(new Event(type)) }
  async play() { this.paused = false; this.emit('play'); if (!this.paused) this.emit('playing') }
  pause() { this.pauses += 1; this.paused = true; this.emit('pause') }
}

function fixture() {
  const experience = createExperience({ catalog: stories.map(s => ({ ...s, enabled: true })) })
  experience.startExperience()
  experience.selectStory('cs')
  experience.confirmStory()
  experience.startWatching()
  const session = experience.createPlaybackSession()
  const media = new FakeVideo()
  const visibility = new EventTarget()
  visibility.visibilityState = 'visible'
  let clock = 0
  const controller = createVideoPlayback({ media, session, source: 'https://media.example/cs-v1.mp4', visibility, now: () => clock })
  media.emit('loadedmetadata')
  const advance = (position, elapsed = 1000) => {
    clock += elapsed
    media.currentTime = position
    media.ranges = [[0, position]]
    media.emit('timeupdate')
  }
  return { experience, media, visibility, controller, session, advance }
}

test('one selected source loads with no native controls, loop, remote playback or picture-in-picture', () => {
  const { media, controller, experience } = fixture()
  assert.equal(media.src, 'https://media.example/cs-v1.mp4')
  assert.equal(media.loads, 1)
  assert.equal(media.controls, false)
  assert.equal(media.loop, false)
  assert.equal(media.playsInline, true)
  assert.equal(media.disablePictureInPicture, true)
  assert.equal(media.disableRemotePlayback, true)
  assert.equal(experience.state.videoStatus, 'ready')
  controller.dispose()
})

test('three seconds, synthetic ended, waiting and pause do not unlock; natural end waits for next action', async () => {
  const { experience, media, controller, advance } = fixture()
  await controller.play()
  advance(3, 3000)
  media.emit('ended')
  assert.equal(experience.state.videoCompleted, false)
  assert.equal(experience.writeReframe(), false)
  media.emit('waiting')
  advance(6, 3000)
  assert.equal(experience.state.watchedUntil, 3)
  media.currentTime = 3
  media.emit('playing')
  advance(4)
  controller.pause()
  advance(7, 3000)
  assert.equal(experience.state.watchedUntil, 4)
  media.currentTime = 4
  await controller.play()
  for (let p = 5; p <= 8; p += 1) advance(p)
  // Native ordering: paused and ended properties are already true on the pause event.
  media.ended = true
  media.pause()
  media.emit('ended')
  assert.equal(experience.state.videoCompleted, true)
  assert.equal(experience.state.currentStep, 'watch')
  assert.equal(media.currentTime, 8)
  assert.equal(media.loads, 1)
  assert.equal(await controller.play(), false)
  media.currentTime = 0
  media.emit('seeking')
  assert.equal(media.currentTime, 8)
  await media.play()
  assert.equal(media.paused, true)
  assert.equal(experience.writeReframe(), true)
  assert.equal(media.src, '')
})

test('forward seeking, rate changes and anomalous time jumps restore the verified position', async () => {
  const { experience, media, controller, advance } = fixture()
  await controller.play()
  advance(2, 2000)
  media.currentTime = 7
  media.seeking = true
  media.emit('seeking')
  assert.equal(media.currentTime, 2)
  media.seeking = false
  media.emit('seeked')
  advance(3)
  media.playbackRate = 2
  media.currentTime = 5
  media.emit('ratechange')
  assert.equal(media.playbackRate, 1)
  assert.equal(media.currentTime, 3)
  media.emit('seeked')
  advance(4)
  advance(8, 10)
  assert.equal(media.currentTime, 4)
  assert.equal(experience.state.videoCompleted, false)
  controller.dispose()
})

test('a real ended flag cannot bridge missing played ranges or a rapid jump', async () => {
  for (const rapid of [true, false]) {
    const { experience, media, controller, advance } = fixture()
    await controller.play()
    advance(2, 2000)
    if (rapid) advance(8, 10)
    else { media.currentTime = 8; media.ranges = [[0, 2], [7, 8]] }
    media.ended = true
    media.pause()
    media.emit('ended')
    assert.equal(experience.state.videoCompleted, false)
    assert.equal(experience.state.watchedUntil, 2)
    controller.dispose()
  }
})

test('background and exit confirmation stop sound and cannot contribute progress', async () => {
  const { experience, media, visibility, controller, advance } = fixture()
  await controller.play()
  advance(2, 2000)
  visibility.visibilityState = 'hidden'
  visibility.dispatchEvent(new Event('visibilitychange'))
  assert.equal(media.paused, true)
  advance(7, 5000)
  media.ended = true
  media.emit('ended')
  assert.equal(experience.state.videoCompleted, false)
  assert.equal(experience.state.watchedUntil, 2)
  visibility.visibilityState = 'visible'
  visibility.dispatchEvent(new Event('visibilitychange'))
  media.ended = false
  media.currentTime = 2
  await controller.play()
  advance(3)
  experience.requestExit()
  controller.setBlocked(true)
  assert.equal(media.paused, true)
  advance(8, 5000)
  assert.equal(experience.state.watchedUntil, 3)
  experience.cancelExit()
  controller.setBlocked(false)
  assert.equal(experience.state.videoStatus, 'paused')
  assert.equal(media.paused, true)
  controller.dispose()
})

test('dispose aborts the source once, ignores late events and a late play promise cannot revive audio', async () => {
  const { experience, media, controller } = fixture()
  let resolvePlay
  media.play = () => new Promise(resolve => { resolvePlay = resolve })
  const pending = controller.play()
  experience.requestExit()
  experience.confirmExit()
  controller.dispose()
  assert.equal(media.src, '')
  assert.equal(media.loads, 2)
  media.paused = false
  resolvePlay()
  assert.equal(await pending, false)
  assert.equal(media.paused, true)
  media.ended = true
  media.currentTime = 8
  media.ranges = [[0, 8]]
  media.emit('playing')
  media.emit('timeupdate')
  media.emit('ended')
  assert.equal(experience.state.currentStep, 'home')
  assert.equal(experience.state.videoCompleted, false)
})

test('autoplay denial leaves a user action available; media errors and missing sources never unlock', async () => {
  const { experience, media, controller } = fixture()
  media.play = async () => { throw Object.assign(new Error('blocked'), { name: 'NotAllowedError' }) }
  assert.equal(await controller.play(), false)
  assert.equal(experience.state.videoStatus, 'ready')
  media.emit('error')
  assert.equal(experience.state.videoStatus, 'error')
  assert.equal(experience.state.videoCompleted, false)
  controller.dispose()
  const session = experience.createPlaybackSession()
  const missing = createVideoPlayback({ media: new FakeVideo(), session, source: null, visibility: { visibilityState: 'visible', addEventListener() {}, removeEventListener() {} } })
  assert.equal(experience.state.videoStatus, 'error')
  assert.equal(await missing.play(), false)
  missing.dispose()
})

test('a delayed pause event cannot cancel an already resumed playback', async () => {
  const { experience, media, controller, advance } = fixture()
  await controller.play()
  advance(2, 2000)
  controller.pause()
  await controller.play()
  media.emit('pause') // Event from the old pause, but the element is now playing.
  advance(3)
  assert.equal(experience.state.videoStatus, 'playing')
  assert.equal(experience.state.watchedUntil, 3)
  controller.dispose()
})

test('a media error received during the exit dialog is visible after cancelling', () => {
  const { experience, media, controller } = fixture()
  experience.requestExit()
  controller.setBlocked(true)
  media.error = { code: 3 }
  media.emit('error')
  experience.cancelExit()
  controller.setBlocked(false)
  assert.equal(experience.state.videoStatus, 'error')
  assert.equal(experience.state.videoCompleted, false)
  controller.dispose()
})

test('invalid actual metadata does not become a ready or completed video', async () => {
  for (const duration of [NaN, Infinity, 0, -1]) {
    const { experience, media, controller } = fixture()
    media.duration = duration
    media.emit('loadedmetadata')
    assert.equal(experience.state.videoStatus, 'error')
    assert.equal(await controller.play(), false)
    assert.equal(experience.state.videoCompleted, false)
    controller.dispose()
  }
})
