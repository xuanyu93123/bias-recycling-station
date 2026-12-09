import { validateMediaUrl } from './mediaProbe.js'
import { createWatchProgress } from './watchProgress.js'

/** One controller owns one media element and one store session. No viewport-dependent remounts. */
export function createVideoPlayback({ media, session, source, visibility = document, lifecycle = globalThis.window, now = () => performance.now() }) {
  const progress = createWatchProgress()
  const listeners = []
  let disposed = false
  let completed = false
  let playing = false
  let playRequested = false
  let blocked = false
  let started = false
  let correcting = false
  let playAttempt = 0
  let status = 'loading'
  let statusBeforeBlock = 'loading'
  let resumeAfterBlock = false
  let foreground = true
  let frozen = false
  let lastError = null

  const current = () => !disposed && !completed && session.isCurrent()
  const visible = () => visibility.visibilityState === 'visible'
  const eligible = () => current() && !blocked && visible() && foreground && !frozen
  const setStatus = (next, error) => {
    status = next
    if (next === 'error') lastError = error
    if (current()) session.setStatus(next, error)
  }
  const listen = (target, event, callback) => {
    target.addEventListener(event, callback)
    listeners.push(() => target.removeEventListener(event, callback))
  }
  function stopSampling() { playing = false; progress.stop() }
  function correctPosition(position = progress.watchedUntil) {
    progress.stop()
    if (!current() || correcting || Math.abs(media.currentTime - position) < 0.01) return
    correcting = true
    try { media.currentTime = position } catch {
      correcting = false
      playRequested = false
      media.pause()
      setStatus('error', '播放位置無法恢復，請結束體驗後重新開始。')
    }
  }
  function sample() {
    if (!eligible() || !playing || media.seeking || media.playbackRate !== 1) return false
    const ranges = []
    for (let i = 0; i < media.played.length; i += 1) ranges.push([media.played.start(i), media.played.end(i)])
    const result = progress.observe({ position: media.currentTime, at: now(), ranges })
    if (result.correctTo !== null) { correctPosition(result.correctTo); return false }
    return session.reportProgress({ watchedUntil: result.watchedUntil, position: Math.min(media.currentTime, result.watchedUntil) })
  }
  function pause() {
    if (!current()) return
    if (!media.seeking) sample()
    playAttempt += 1
    playRequested = false
    stopSampling()
    media.pause()
    if (!blocked) setStatus('paused')
  }
  function suspend() {
    // The store blocks the session while a dialog is open, but interruptions must still revoke resume.
    if (disposed || completed) return
    resumeAfterBlock = false
    playAttempt += 1
    playRequested = false
    stopSampling()
    media.pause()
    if (!blocked && started && status !== 'error') setStatus('paused')
  }
  function restorePausedState(previous = status) {
    if (!current() || blocked) return
    if (media.error || status === 'error' || previous === 'error') {
      setStatus('error', lastError || '影片暫時無法播放，請確認網路，或結束體驗後重新開始。')
    } else if (media.readyState >= 1 && (!Number.isFinite(media.duration) || media.duration <= 0)) {
      setStatus('error', '影片資料無法讀取，請結束體驗後重新開始。')
    } else if (started || ['paused', 'playing', 'buffering'].includes(previous)) {
      setStatus('paused')
    } else {
      setStatus(media.readyState >= 2 ? 'ready' : 'loading')
    }
  }
  async function play() {
    if (!eligible() || media.error || status === 'error' || playRequested) return false
    const attempt = ++playAttempt
    playRequested = true
    if (media.currentTime > progress.watchedUntil + 0.05) correctPosition()
    try {
      await media.play()
      if (disposed) { media.pause(); return false }
      return attempt === playAttempt && playRequested
    } catch (error) {
      if (!current() || attempt !== playAttempt) return false
      playRequested = false
      stopSampling()
      if (error?.name === 'NotAllowedError') setStatus(started ? 'paused' : 'ready')
      else setStatus('error', '影片暫時無法播放，請確認網路，或結束體驗後重新開始。')
      return false
    }
  }
  function onPlaying() {
    if (!eligible() || !playRequested) { media.pause(); return }
    if (media.playbackRate !== 1) { media.playbackRate = 1; correctPosition(); return }
    const result = progress.begin(media.currentTime, now())
    if (result.correctTo !== null) { correctPosition(result.correctTo); return }
    started = true
    playing = true
    setStatus('playing')
  }
  function onEnded() {
    // The event alone is insufficient: require actual element end state and verified foreground progress.
    if (!eligible() || !media.ended || !playRequested || !playing || !sample()) return
    if (!session.complete({ ended: true, durationSeconds: media.duration })) {
      pause()
      correctPosition()
      return
    }
    completed = true
    playRequested = false
    stopSampling()
    // Keep the same element and its last frame. Do not rewind or reload at completion.
  }
  function dispose() {
    if (disposed) return
    disposed = true
    playAttempt += 1
    playRequested = false
    stopSampling()
    for (const remove of listeners) remove()
    media.pause()
    media.removeAttribute('src')
    media.load()
  }

  listen(media, 'loadedmetadata', () => {
    if (!current()) return
    if (!Number.isFinite(media.duration) || media.duration <= 0) {
      setStatus('error', '影片資料無法讀取，請結束體驗後重新開始。')
    } else if (!playRequested && !started) setStatus('ready')
  })
  listen(media, 'canplay', () => {
    if (eligible() && !playRequested && status !== 'error') setStatus(started ? 'paused' : 'ready')
  })
  listen(media, 'play', () => {
    if (!eligible() || !playRequested) media.pause()
  })
  listen(media, 'playing', onPlaying)
  listen(media, 'timeupdate', () => { if (!media.paused || media.ended) sample() })
  listen(media, 'pause', () => {
    // Browsers dispatch pause before ended. Do not discard the final valid sample.
    if (!current() || media.ended || !media.paused) return
    if (playing && !media.seeking) sample()
    playRequested = false
    stopSampling()
    if (!blocked && started && status !== 'error') setStatus('paused')
  })
  listen(media, 'waiting', () => {
    if (!eligible() || !playRequested) return
    sample()
    stopSampling()
    setStatus('buffering')
  })
  listen(media, 'seeking', () => {
    if (completed && !disposed) {
      media.pause()
      if (Number.isFinite(media.duration) && Math.abs(media.currentTime - media.duration) > 0.01) media.currentTime = media.duration
      return
    }
    if (!current()) return
    progress.stop()
    if (media.currentTime > progress.watchedUntil + 0.05) correctPosition()
  })
  listen(media, 'seeked', () => {
    if (!current()) return
    correcting = false
    if (media.currentTime > progress.watchedUntil + 0.05) { correctPosition(); return }
    if (!media.paused && eligible() && playRequested) onPlaying()
  })
  listen(media, 'ratechange', () => {
    if (!current() || media.playbackRate === 1) return
    progress.stop()
    media.playbackRate = 1
    correctPosition()
  })
  listen(media, 'ended', onEnded)
  listen(media, 'error', () => {
    if (!current()) return
    playRequested = false
    stopSampling()
    media.pause()
    setStatus('error', '影片暫時無法播放，請確認網路，或結束體驗後重新開始。')
  })
  listen(visibility, 'visibilitychange', () => {
    if (!visible()) suspend()
    else if (!playRequested && !playing) restorePausedState()
  })
  listen(visibility, 'freeze', () => { frozen = true; suspend() })
  listen(visibility, 'resume', () => {
    frozen = false
    if (!playRequested && !playing) restorePausedState()
  })
  if (lifecycle) {
    listen(lifecycle, 'blur', () => { foreground = false; suspend() })
    listen(lifecycle, 'focus', () => {
      foreground = true
      if (!playRequested && !playing) restorePausedState()
    })
  }

  media.controls = false
  media.loop = false
  media.playbackRate = media.defaultPlaybackRate = 1
  media.playsInline = true
  media.disablePictureInPicture = true
  media.disableRemotePlayback = true
  try { media.src = validateMediaUrl(source); media.load() } catch {
    setStatus('error', '這個故事的影片準備中，請結束體驗後重新選擇。')
  }
  session.onCleanup(dispose)
  return Object.freeze({
    play, pause, dispose,
    setBlocked(value) {
      if (disposed || completed || value === blocked) return
      if (value) {
        statusBeforeBlock = status
        resumeAfterBlock = eligible() && playing && playRequested && !media.paused && status === 'playing'
        // Called before the store closes the session gate: preserve the last foreground sample.
        if (resumeAfterBlock && !media.seeking) sample()
        blocked = true
        playAttempt += 1
        playRequested = false
        stopSampling()
        media.pause()
      } else {
        blocked = false
        const resume = resumeAfterBlock && eligible()
        resumeAfterBlock = false
        restorePausedState(statusBeforeBlock)
        // Synchronous call from cancel's user gesture; play() handles denial and stale promises.
        if (resume && status !== 'error') void play()
      }
    },
  })
}
