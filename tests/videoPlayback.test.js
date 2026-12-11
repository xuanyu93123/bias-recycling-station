import test from 'node:test'
import assert from 'node:assert/strict'
import { createExperience } from '../src/composables/experience.js'
import { stories } from '../src/config/stories.js'
import { createVideoPlayback } from '../src/lib/videoPlayback.js'
import { bindPlaybackExit } from '../src/composables/playbackExit.js'

class FakeVideo extends EventTarget {
  currentTime = 0
  duration = 8
  paused = true
  ended = false
  seeking = false
  readyState = 4
  playbackRate = 1
  ranges = []
  bufferRanges = []
  seekRanges = [[0, 8]]
  loads = 0
  pauses = 0
  plays = 0
  error = null
  src = ''
  get played() { return { length: this.ranges.length, start: i => this.ranges[i][0], end: i => this.ranges[i][1] } }
  get buffered() { return { length: this.bufferRanges.length, start: i => this.bufferRanges[i][0], end: i => this.bufferRanges[i][1] } }
  get seekable() { return { length: this.seekRanges.length, start: i => this.seekRanges[i][0], end: i => this.seekRanges[i][1] } }
  load() { this.loads += 1; this.readyState = 0; this.currentTime = 0; this.ranges = []; this.bufferRanges = []; this.error = null; this.ended = false; this.seeking = false }
  removeAttribute(name) { if (name === 'src') this.src = '' }
  emit(type) { this.dispatchEvent(new Event(type)) }
  async play() { this.plays += 1; this.paused = false; this.emit('play'); if (!this.paused) this.emit('playing') }
  pause() { this.pauses += 1; this.paused = true; this.emit('pause') }
}

function attachPlayback(experience, { ready = true, timers = {}, source = experience.selectedStory.value.videoUrl } = {}) {
  const session = experience.createPlaybackSession()
  const media = new FakeVideo()
  media.readyState = ready ? 4 : 0
  const visibility = new EventTarget()
  visibility.visibilityState = 'visible'
  const lifecycle = new EventTarget()
  let clock = 0
  const controller = createVideoPlayback({ media, session, source, visibility, lifecycle, now: () => clock, timers })
  session.onCleanup(bindPlaybackExit(experience, controller))
  if (ready) { media.readyState = 4; media.emit('loadedmetadata') }
  const advance = (position, elapsed = 1000) => {
    clock += elapsed
    media.currentTime = position
    media.ranges = [[0, position]]
    media.emit('timeupdate')
  }
  return { experience, media, visibility, lifecycle, controller, session, advance, setClock: value => { clock = value } }
}

function fixture(options) {
  const experience = createExperience({ catalog: stories.map(s => ({ ...s, enabled: true })) })
  experience.startExperience()
  experience.selectStory('cs')
  experience.confirmStory()
  experience.startWatching()
  return attachPlayback(experience, { source: 'https://media.example/cs-v1.mp4', ...options })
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
  assert.equal(experience.state.videoStatus, 'playing')
  assert.equal(media.paused, false)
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

test('exit confirmation flushes the last foreground sample and cancels back to the same position once', async () => {
  const { experience, media, controller, advance, setClock } = fixture()
  await controller.play()
  advance(2, 2000)
  // A final fraction of a second has played since the last timeupdate.
  setClock(2300)
  media.currentTime = 2.3
  media.ranges = [[0, 2.3]]
  experience.requestExit()
  assert.equal(media.paused, true)
  assert.equal(experience.state.videoStatusBeforeExit, 'playing')
  assert.equal(experience.state.watchedUntil, 2.3)
  assert.equal(experience.state.lastPlaybackPosition, 2.3)
  assert.equal(experience.requestExit(), false)
  assert.equal(experience.cancelExit(), true)
  assert.equal(experience.cancelExit(), false)
  controller.setBlocked(false)
  assert.equal(media.plays, 2)
  assert.equal(media.currentTime, 2.3)
  assert.equal(media.loads, 1)
  assert.equal(experience.state.videoStatus, 'playing')
  assert.equal(experience.state.videoCompleted, false)
  controller.dispose()
})

test('cancelling from paused, ready, loading, buffering or error never starts playback', async () => {
  for (const before of ['paused', 'ready', 'loading', 'buffering', 'error']) {
    const { experience, media, controller, advance } = fixture({ ready: before !== 'loading' })
    if (['paused', 'buffering'].includes(before)) {
      await controller.play()
      advance(2, 2000)
      if (before === 'paused') controller.pause()
      else media.emit('waiting')
    }
    if (before === 'error') { media.error = { code: 3 }; media.emit('error') }
    const calls = media.plays
    const position = media.currentTime
    experience.requestExit()
    experience.cancelExit()
    assert.equal(media.plays, calls, before)
    assert.equal(media.currentTime, position, before)
    assert.equal(media.paused, true, before)
    assert.equal(experience.state.videoStatus, before === 'buffering' ? 'paused' : before, before)
    assert.equal(experience.state.videoCompleted, false, before)
    controller.dispose()
  }
})

test('metadata arriving while the dialog is open is checked on cancellation without starting playback', () => {
  for (const duration of [8, NaN]) {
    const { experience, media, controller } = fixture({ ready: false })
    experience.requestExit()
    media.readyState = 4
    media.duration = duration
    media.emit('loadedmetadata')
    media.emit('canplay')
    experience.cancelExit()
    assert.equal(experience.state.videoStatus, Number.isFinite(duration) ? 'ready' : 'error')
    assert.equal(media.plays, 0)
    controller.dispose()
  }
})

function interrupt(context, kind, restored = false) {
  if (kind === 'visibility') {
    context.visibility.visibilityState = restored ? 'visible' : 'hidden'
    context.visibility.dispatchEvent(new Event('visibilitychange'))
  } else if (kind === 'focus') {
    context.lifecycle.dispatchEvent(new Event(restored ? 'focus' : 'blur'))
  } else {
    context.visibility.dispatchEvent(new Event(restored ? 'resume' : 'freeze'))
  }
}

test('background, focus loss and freeze pause immediately, preserve progress and require manual resume', async () => {
  for (const kind of ['visibility', 'focus', 'freeze']) {
    const context = fixture()
    const { experience, media, controller, advance } = context
    await controller.play()
    advance(2, 2000)
    interrupt(context, kind)
    assert.equal(media.paused, true, kind)
    advance(7, 5000)
    media.ended = true
    media.emit('ended')
    assert.equal(experience.state.watchedUntil, 2, kind)
    assert.equal(experience.state.videoCompleted, false, kind)
    assert.equal(await controller.play(), false, kind)
    interrupt(context, kind, true)
    assert.equal(media.plays, 1, kind)
    assert.equal(media.paused, true, kind)
    media.ended = false
    await controller.play()
    media.emit('seeked')
    assert.equal(media.currentTime, 2, kind)
    advance(3)
    assert.equal(experience.state.watchedUntil, 3, kind)
    controller.dispose()
  }
})

test('an interruption during confirmation revokes automatic resume even after returning to the foreground', async () => {
  for (const kind of ['visibility', 'focus', 'freeze']) {
    for (const cancelWhileHidden of [true, false]) {
      const context = fixture()
      const { experience, media, controller, advance } = context
      await controller.play()
      advance(2, 2000)
      experience.requestExit()
      interrupt(context, kind)
      if (!cancelWhileHidden) interrupt(context, kind, true)
      experience.cancelExit()
      if (cancelWhileHidden) interrupt(context, kind, true)
      assert.equal(media.plays, 1, `${kind}, cancelWhileHidden=${cancelWhileHidden}`)
      assert.equal(media.paused, true)
      assert.equal(experience.state.videoStatus, 'paused')
      assert.equal(experience.state.watchedUntil, 2)
      assert.equal(experience.state.videoCompleted, false)
      controller.dispose()
    }
  }
})

test('denied automatic resume remains paused and can be resumed by a new user action', async () => {
  const { experience, media, controller, advance } = fixture()
  await controller.play()
  advance(2, 2000)
  experience.requestExit()
  media.play = async () => { throw Object.assign(new Error('blocked'), { name: 'NotAllowedError' }) }
  experience.cancelExit()
  await Promise.resolve()
  assert.equal(experience.state.videoStatus, 'paused')
  assert.equal(media.paused, true)
  assert.equal(experience.state.videoError, null)
  assert.equal(experience.state.watchedUntil, 2)
  media.play = FakeVideo.prototype.play.bind(media)
  assert.equal(await controller.play(), true)
  assert.equal(experience.state.videoStatus, 'playing')
  controller.dispose()
})

test('a pending automatic resume cannot revive playback after backgrounding or confirmed exit', async () => {
  for (const action of ['background', 'exit']) {
    const context = fixture()
    const { experience, media, controller, advance } = context
    await controller.play()
    advance(2, 2000)
    experience.requestExit()
    let resolvePlay
    media.play = () => new Promise(resolve => {
      resolvePlay = () => {
        media.paused = false
        media.emit('play')
        if (!media.paused) media.emit('playing')
        resolve()
      }
    })
    experience.cancelExit()
    assert.equal(typeof resolvePlay, 'function')
    if (action === 'background') {
      interrupt(context, 'visibility')
      interrupt(context, 'visibility', true)
    } else {
      experience.requestExit()
      experience.confirmExit()
    }
    resolvePlay()
    await Promise.resolve()
    assert.equal(media.paused, true, action)
    assert.equal(experience.state.videoCompleted, false, action)
    if (action === 'exit') {
      assert.equal(media.src, '')
      assert.equal(experience.state.selectedStoryId, null)
      assert.equal(experience.state.watchedUntil, 0)
      assert.equal(experience.state.currentStep, 'home')
    } else assert.equal(experience.state.watchedUntil, 2)
    controller.dispose()
  }
})

test('a completed video stays complete through the dialog and foreground events without replay', async () => {
  const context = fixture()
  const { experience, media, controller, advance } = context
  await controller.play()
  for (let position = 1; position <= 8; position += 1) advance(position)
  media.ended = true
  media.pause()
  media.emit('ended')
  experience.requestExit()
  interrupt(context, 'visibility')
  experience.cancelExit()
  interrupt(context, 'visibility', true)
  assert.equal(experience.state.videoCompleted, true)
  assert.equal(experience.state.videoStatus, 'completed')
  assert.equal(media.plays, 1)
  assert.equal(media.loads, 1)
  assert.equal(media.currentTime, 8)
  controller.dispose()
})

test('disposal removes every interruption listener and cannot resume a new round', async () => {
  const context = fixture()
  const { experience, media, controller, advance } = context
  await controller.play()
  advance(2, 2000)
  experience.requestExit()
  experience.confirmExit()
  const pauses = media.pauses
  for (const kind of ['visibility', 'focus', 'freeze']) {
    interrupt(context, kind)
    interrupt(context, kind, true)
  }
  assert.equal(media.pauses, pauses)
  experience.startExperience()
  experience.selectStory('cs')
  experience.confirmStory()
  experience.startWatching()
  media.ended = true
  media.emit('playing')
  media.emit('ended')
  assert.equal(experience.state.videoCompleted, false)
  assert.equal(experience.state.watchedUntil, 0)
  controller.dispose()
})

test('late media events from a completed story do not interrupt a different story already playing', async t => {
  const experience = createExperience()
  t.after(() => experience.resetExperience())
  experience.startExperience()
  experience.selectStory('cs')
  experience.confirmStory()
  experience.startWatching()
  const first = attachPlayback(experience)
  assert.equal(await first.controller.play(), true)
  for (let position = 1; position <= first.media.duration; position += 1) first.advance(position)
  first.media.ended = true
  first.media.pause()
  first.media.emit('ended')
  assert.equal(experience.writeReframe(), true)
  assert.equal(first.media.src, '')
  assert.equal(first.media.paused, true)
  experience.finishWriting()
  experience.finishExperience()
  experience.restartExperience()
  experience.selectStory('economics')
  experience.confirmStory()
  experience.startWatching()

  const second = attachPlayback(experience)
  assert.notEqual(second.media.src, stories.find(story => story.id === 'cs').videoUrl)
  assert.equal(second.media.src, experience.selectedStory.value.videoUrl)
  assert.equal(experience.state.watchedUntil, 0)
  assert.equal(experience.writeReframe(), false)
  assert.equal(await second.controller.play(), true)
  second.advance(2, 2000)

  first.media.emit('waiting')
  first.media.emit('error')
  first.media.currentTime = first.media.duration
  first.media.ranges = [[0, first.media.duration]]
  first.media.ended = true
  first.media.emit('timeupdate')
  first.media.emit('ended')

  assert.equal(experience.state.selectedStoryId, 'economics')
  assert.equal(experience.state.videoStatus, 'playing')
  assert.equal(experience.state.videoError, null)
  assert.equal(experience.state.watchedUntil, 2)
  assert.equal(experience.state.lastPlaybackPosition, 2)
  assert.equal(experience.writeReframe(), false)
  assert.equal(second.media.paused, false)
  second.advance(3)
  assert.equal(experience.state.watchedUntil, 3)
})

function fakeTimers() {
  let at = 0
  let serial = 0
  const tasks = new Map()
  return {
    schedule(callback, delay) { const id = ++serial; tasks.set(id, { at: at + delay, callback }); return id },
    cancel(id) { tasks.delete(id) },
    get pending() { return tasks.size },
    tick(elapsed) {
      const end = at + elapsed
      while (true) {
        const next = [...tasks].filter(([, task]) => task.at <= end).sort((a, b) => a[1].at - b[1].at)[0]
        if (!next) break
        at = next[1].at
        tasks.delete(next[0])
        next[1].callback()
      }
      at = end
    },
  }
}

function reloadReady(media) { media.readyState = 4; media.emit('loadedmetadata'); media.emit('canplay') }

test('loading times out only after 20 uninterrupted seconds; only actual media progress resets the wait', () => {
  const timers = fakeTimers()
  const { experience, media, controller } = fixture({ ready: false, timers })
  timers.tick(19_999)
  assert.equal(experience.state.videoStatus, 'loading')
  media.emit('progress') // An event without newly buffered data is not progress.
  media.emit('stalled')
  timers.tick(1)
  assert.equal(experience.state.videoStatus, 'error')
  assert.match(experience.state.videoError, /20 秒/)
  assert.equal(experience.state.videoCompleted, false)
  assert.equal(timers.pending, 0)
  assert.equal(controller.retry(), true)
  timers.tick(19_000)
  media.bufferRanges = [[0, 1]]
  media.emit('progress')
  timers.tick(19_999)
  assert.equal(experience.state.videoStatus, 'loading')
  media.bufferRanges = [[1, 2]] // Eviction can keep the buffer length constant while new media arrives.
  media.emit('progress')
  timers.tick(19_999)
  assert.equal(experience.state.videoStatus, 'loading')
  timers.tick(1)
  assert.equal(experience.state.videoStatus, 'error')
  controller.dispose()
})

test('ready, manual pause, error and completed states never run a timeout', async () => {
  const timers = fakeTimers()
  const { experience, media, controller, advance } = fixture({ timers })
  timers.tick(60_000)
  assert.equal(experience.state.videoStatus, 'ready')
  await controller.play()
  advance(2, 2000)
  media.emit('waiting')
  timers.tick(19_000)
  controller.pause()
  timers.tick(60_000)
  assert.equal(experience.state.videoStatus, 'paused')
  assert.equal(timers.pending, 0)
  await controller.play()
  for (let p = 3; p <= 8; p += 1) advance(p)
  media.ended = true
  media.pause()
  media.emit('ended')
  timers.tick(60_000)
  assert.equal(experience.state.videoCompleted, true)
  assert.equal(controller.retry(), false)
  assert.equal(timers.pending, 0)
  controller.dispose()
})

test('background, blur, freeze and confirmation discard elapsed loading time instead of accumulating it', () => {
  for (const kind of ['visibility', 'focus', 'freeze', 'dialog']) {
    const timers = fakeTimers()
    const context = fixture({ ready: false, timers })
    const { experience, controller } = context
    timers.tick(19_000)
    if (kind === 'dialog') experience.requestExit()
    else interrupt(context, kind)
    timers.tick(60_000)
    assert.equal(experience.state.videoStatus, 'loading', kind)
    assert.equal(timers.pending, 0)
    if (kind === 'dialog') experience.cancelExit()
    else interrupt(context, kind, true)
    timers.tick(19_999)
    assert.equal(experience.state.videoStatus, 'loading', kind)
    timers.tick(1)
    assert.equal(experience.state.videoStatus, 'error', kind)
    controller.dispose()
  }
})

test('a pending play request is timed, repeated waiting cannot postpone timeout, and late resolution cannot restart it', async () => {
  const timers = fakeTimers()
  const { experience, media, controller } = fixture({ timers })
  let resolvePlay
  media.play = () => new Promise(resolve => { resolvePlay = () => { media.paused = false; media.emit('playing'); resolve() } })
  const pending = controller.play()
  assert.equal(experience.state.videoStatus, 'buffering')
  timers.tick(19_000)
  media.emit('waiting')
  timers.tick(1000)
  assert.equal(experience.state.videoStatus, 'error')
  resolvePlay()
  assert.equal(await pending, false)
  assert.equal(media.paused, true)
  assert.equal(experience.state.videoCompleted, false)
  controller.dispose()
})

test('buffering progress postpones timeout without adding viewing progress, and playing stops the wait', async () => {
  const timers = fakeTimers()
  const { experience, media, controller, advance } = fixture({ timers })
  await controller.play()
  advance(2, 2000)
  media.emit('waiting')
  timers.tick(19_000)
  media.bufferRanges = [[0, 7]]
  media.emit('progress')
  timers.tick(19_000)
  assert.equal(experience.state.videoStatus, 'buffering')
  assert.equal(experience.state.watchedUntil, 2)
  media.emit('playing')
  assert.equal(timers.pending, 0)
  advance(3)
  assert.equal(experience.state.watchedUntil, 3)
  controller.dispose()
})

test('same-page retry reloads exactly the same source, retains only the verified prefix and needs a new play action', async () => {
  const { experience, media, controller, advance, setClock } = fixture()
  await controller.play()
  advance(3, 3000)
  media.error = { code: 2 }
  media.emit('error')
  assert.equal(experience.state.watchedUntil, 3)
  assert.equal(controller.retry(), true)
  assert.equal(controller.retry(), false)
  assert.equal(experience.state.retryCount, 1)
  assert.equal(media.src, 'https://media.example/cs-v1.mp4')
  assert.equal(media.loads, 2)
  assert.equal(experience.state.videoStatus, 'loading')
  assert.equal(experience.state.videoCompleted, false)
  reloadReady(media)
  assert.equal(media.currentTime, 3)
  assert.equal(media.plays, 1)
  assert.equal(experience.state.videoStatus, 'paused')
  assert.equal(experience.state.watchedUntil, 3)
  await controller.play()
  media.ranges = [[3, 4]] // The native played ranges were reset by load().
  media.currentTime = 4
  media.emit('timeupdate') // Too fast cannot advance even with a seeded prefix.
  assert.equal(experience.state.watchedUntil, 3)
  media.emit('seeked')
  for (let p = 4; p <= 8; p += 1) {
    setClock(p * 1000)
    media.ranges = [[3, p]]
    media.currentTime = p
    media.emit('timeupdate')
  }
  media.ended = true
  media.pause()
  media.emit('ended')
  assert.equal(experience.state.videoCompleted, true)
  assert.equal(experience.state.retryCount, 1)
  controller.dispose()
})

test('retry cannot bridge a newly unwatched gap or accept a synthetic completion', async () => {
  const { experience, media, controller, advance, setClock } = fixture()
  await controller.play()
  advance(3, 3000)
  media.emit('error')
  controller.retry()
  reloadReady(media)
  media.ended = true
  media.emit('ended')
  assert.equal(experience.state.videoCompleted, false)
  media.ended = false
  await controller.play()
  setClock(5000)
  media.currentTime = 5
  media.ranges = [[4, 5]]
  media.emit('timeupdate')
  assert.equal(media.currentTime, 3)
  assert.equal(experience.state.watchedUntil, 3)
  assert.equal(experience.state.videoCompleted, false)
  controller.dispose()
})

test('unseekable or changed media explicitly restarts from zero and discards the old viewing prefix', async () => {
  for (const cause of ['unseekable', 'changed-duration', 'seek-throws', 'seek-clamped']) {
    const { experience, media, controller, advance } = fixture()
    await controller.play()
    advance(3, 3000)
    media.emit('error')
    controller.retry()
    if (cause === 'unseekable') media.seekRanges = []
    if (cause === 'changed-duration') media.duration = 6
    if (cause === 'seek-throws') {
      let position = 0
      Object.defineProperty(media, 'currentTime', { get: () => position, set: value => { if (value > 0) throw new Error('no seek'); position = value } })
    }
    if (cause === 'seek-clamped') {
      let position = 0
      Object.defineProperty(media, 'currentTime', { get: () => position, set: value => { position = value > 0 ? value - 0.1 : 0 } })
    }
    reloadReady(media)
    assert.equal(media.currentTime, 0, cause)
    assert.equal(experience.state.watchedUntil, 0, cause)
    assert.equal(experience.state.lastPlaybackPosition, 0, cause)
    assert.match(experience.state.videoNotice, /無法恢復原位置.*從頭/)
    assert.equal(experience.state.videoStatus, 'ready')
    assert.equal(experience.state.videoCompleted, false)
    assert.equal(media.paused, true)
    controller.dispose()
  }
})

test('repeated 404/unsupported failures remain retryable and exit clears all pending recovery and timers', () => {
  const timers = fakeTimers()
  const { experience, media, controller } = fixture({ timers })
  for (const code of [2, 4, 3]) {
    media.error = { code }
    media.emit('error')
    assert.equal(experience.state.videoStatus, 'error')
    assert.equal(timers.pending, 0)
    assert.equal(controller.retry(), true)
    assert.equal(experience.state.videoStatus, 'loading')
  }
  assert.equal(experience.state.retryCount, 3)
  experience.requestExit()
  assert.equal(controller.retry(), false)
  experience.confirmExit()
  assert.equal(timers.pending, 0)
  reloadReady(media)
  timers.tick(60_000)
  assert.equal(experience.state.currentStep, 'home')
  assert.equal(experience.state.retryCount, 0)
  assert.equal(experience.state.videoNotice, null)
  assert.equal(experience.state.videoCompleted, false)
})

test('recovery waits for asynchronous seeking, can be interrupted by confirmation and never autoplays', async () => {
  const timers = fakeTimers()
  const context = fixture({ timers })
  const { experience, media, controller, advance } = context
  await controller.play()
  advance(3, 3000)
  media.emit('error')
  controller.retry()
  let position = 0
  Object.defineProperty(media, 'currentTime', { get: () => position, set: value => { position = value; media.seeking = true; media.emit('seeking') } })
  reloadReady(media)
  assert.equal(experience.state.videoStatus, 'loading')
  timers.tick(19_000)
  experience.requestExit()
  interrupt(context, 'visibility')
  timers.tick(60_000)
  assert.equal(timers.pending, 0)
  media.seeking = false
  media.emit('seeked')
  experience.cancelExit()
  interrupt(context, 'visibility', true)
  assert.equal(experience.state.videoStatus, 'paused')
  assert.equal(experience.state.watchedUntil, 3)
  assert.equal(media.currentTime, 3)
  assert.equal(media.paused, true)
  assert.equal(media.plays, 1)
  assert.equal(timers.pending, 0)
  controller.dispose()
})

test('a resource that cannot even return to zero stays retryable instead of silently skipping its beginning', async () => {
  const { experience, media, controller, advance } = fixture()
  await controller.play()
  advance(3, 3000)
  media.emit('error')
  controller.retry()
  media.seekRanges = []
  Object.defineProperty(media, 'currentTime', { get: () => 5, set() {} })
  reloadReady(media)
  assert.equal(experience.state.videoStatus, 'error')
  assert.match(experience.state.videoError, /位置無法恢復/)
  assert.equal(experience.state.videoCompleted, false)
  assert.equal(media.paused, true)
  assert.equal(controller.retry(), true)
  experience.requestExit()
  experience.confirmExit()
  assert.equal(experience.state.currentStep, 'home')
})

test('failed restoration can time out and retry again without losing the verified position', async () => {
  const timers = fakeTimers()
  const { experience, media, controller, advance } = fixture({ timers })
  await controller.play()
  advance(3, 3000)
  media.emit('error')
  controller.retry()
  media.seekRanges = []
  media.readyState = 1
  media.emit('loadedmetadata')
  timers.tick(20_000)
  assert.equal(experience.state.videoStatus, 'error')
  assert.equal(experience.state.watchedUntil, 3)
  media.readyState = 4
  media.emit('loadedmetadata')
  media.emit('canplay')
  assert.equal(experience.state.videoStatus, 'error')
  controller.retry()
  media.seekRanges = [[0, 8]]
  reloadReady(media)
  assert.equal(experience.state.retryCount, 2)
  assert.equal(media.currentTime, 3)
  assert.equal(experience.state.videoStatus, 'paused')
  assert.equal(experience.state.videoCompleted, false)
  controller.dispose()
})
