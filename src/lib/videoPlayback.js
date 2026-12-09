import { validateMediaUrl } from './mediaProbe.js'
import { createWatchProgress } from './watchProgress.js'
import { createMediaWait } from './mediaWait.js'

/** One controller owns one media element and one store session. No viewport-dependent remounts. */
export function createVideoPlayback({ media, session, source, visibility = document, lifecycle = globalThis.window, now = () => performance.now(), timers = {} }) {
  let progress = createWatchProgress()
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
  let loadedDuration = null
  let recovery = null
  let observedReady = 0
  let observedBuffer = 0
  let observedBufferEnd = 0
  let observedPosition = 0

  const current = () => !disposed && !completed && session.isCurrent()
  const visible = () => visibility.visibilityState === 'visible'
  const eligible = () => current() && !blocked && visible() && foreground && !frozen
  const setStatus = (next, error) => {
    status = next
    if (next === 'error') lastError = error
    if (current()) session.setStatus(next, error)
    syncWait()
  }
  const wait = createMediaWait({ ...timers, onTimeout: () => {
    if (eligible() && ['loading', 'buffering'].includes(status)) fail('等候影片超過 20 秒仍沒有進展，請確認網路連線後重試。')
  } })
  function syncWait() { wait.setActive(eligible() && ['loading', 'buffering'].includes(status)) }
  const listen = (target, event, callback) => {
    target.addEventListener(event, callback)
    listeners.push(() => target.removeEventListener(event, callback))
  }
  function stopSampling() { playing = false; progress.stop() }
  function fail(message = '請確認網路連線後重試。') {
    if (disposed || completed) return
    playAttempt += 1
    playRequested = false
    resumeAfterBlock = false
    stopSampling()
    setStatus('error', message)
    media.pause()
  }
  function mediaProgress() {
    let buffered = 0
    let bufferEnd = 0
    for (let i = 0; i < (media.buffered?.length ?? 0); i += 1) {
      buffered += media.buffered.end(i) - media.buffered.start(i)
      bufferEnd = Math.max(bufferEnd, media.buffered.end(i))
    }
    const position = playRequested && !media.seeking && !media.paused ? media.currentTime : observedPosition
    if (media.readyState > observedReady || buffered > observedBuffer + 0.001 || bufferEnd > observedBufferEnd + 0.001 || position > observedPosition + 0.001) wait.progress()
    observedReady = Math.max(observedReady, media.readyState)
    observedBuffer = Math.max(observedBuffer, buffered)
    observedBufferEnd = Math.max(observedBufferEnd, bufferEnd)
    observedPosition = Math.max(observedPosition, position)
  }
  function finishRecovery() {
    if (!recovery || media.seeking || media.readyState < 2) return
    if (!Number.isFinite(media.currentTime) || Math.abs(media.currentTime - recovery.target) >= 0.05) {
      fail('影片位置無法恢復，請重試，或請現場工作人員協助。')
      return
    }
    started = recovery.target > 0
    recovery = null
    setStatus(started ? 'paused' : 'ready')
  }
  function restartRecovery() {
    if (!session.restartFromBeginning()) return
    progress = createWatchProgress()
    recovery = { target: 0, seeking: false }
    started = false
    loadedDuration = media.duration
    try { media.currentTime = 0 } catch { fail('無法從頭播放，請確認網路後重試，或請現場工作人員協助。'); return }
    finishRecovery()
  }
  function restoreRecovery(final = false) {
    if (!recovery || !current() || blocked || status === 'error' || media.readyState < 1) return
    if (!Number.isFinite(media.duration) || media.duration <= 0) { fail('影片資料無法讀取，請確認網路後重試。'); return }
    if ((loadedDuration !== null && Math.abs(loadedDuration - media.duration) > 0.25) || recovery.target >= media.duration) { restartRecovery(); return }
    if (recovery.target === 0) { finishRecovery(); return }
    if (recovery.seeking) {
      if (!media.seeking && Math.abs(media.currentTime - recovery.target) < 0.05) finishRecovery()
      else if (final && !media.seeking) restartRecovery()
      return
    }
    let seekable = false
    for (let i = 0; i < (media.seekable?.length ?? 0); i += 1) {
      if (media.seekable.start(i) <= recovery.target && media.seekable.end(i) >= recovery.target) seekable = true
    }
    if (!seekable) { if (final && media.readyState >= 2) restartRecovery(); return }
    recovery.seeking = true
    try { media.currentTime = recovery.target } catch { restartRecovery(); return }
    if (!media.seeking && Math.abs(media.currentTime - recovery.target) < 0.05) finishRecovery()
  }
  function retry() {
    if (!eligible() || status !== 'error' || !session.beginRetry()) return false
    playAttempt += 1
    playRequested = false
    resumeAfterBlock = false
    stopSampling()
    recovery = { target: progress.watchedUntil, seeking: false }
    progress = createWatchProgress(recovery.target)
    correcting = false
    lastError = null
    observedReady = observedBuffer = observedBufferEnd = observedPosition = 0
    setStatus('loading')
    media.pause()
    try {
      media.preload = 'auto'
      media.src = validateMediaUrl(source)
      media.load()
    } catch { fail('這個故事的影片無法載入，請重試或請現場工作人員協助。') }
    return true
  }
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
    if (!blocked && status !== 'error') setStatus('paused')
  }
  function suspend() {
    // The store blocks the session while a dialog is open, but interruptions must still revoke resume.
    if (disposed || completed) return
    resumeAfterBlock = false
    playAttempt += 1
    playRequested = false
    stopSampling()
    media.pause()
    if (!blocked && started && !recovery && status !== 'error') setStatus('paused')
    syncWait()
  }
  function restorePausedState(previous = status) {
    if (!current() || blocked) return
    if (media.error || status === 'error' || previous === 'error') {
      setStatus('error', lastError || '影片暫時無法播放，請確認網路，或結束體驗後重新開始。')
    } else if (recovery) {
      restoreRecovery(media.readyState >= 2)
      syncWait()
    } else if (media.readyState >= 1 && (!Number.isFinite(media.duration) || media.duration <= 0)) {
      setStatus('error', '影片資料無法讀取，請結束體驗後重新開始。')
    } else if (started || ['paused', 'playing', 'buffering'].includes(previous)) {
      setStatus('paused')
    } else {
      setStatus(media.readyState >= 2 ? 'ready' : 'loading')
    }
  }
  async function play() {
    if (!eligible() || media.error || status === 'error' || recovery || playRequested) return false
    const attempt = ++playAttempt
    playRequested = true
    setStatus('buffering')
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
      else fail()
      return false
    }
  }
  function onPlaying() {
    if (!eligible() || !playRequested || recovery || status === 'error') { media.pause(); return }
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
    wait.dispose()
    // Keep the same element and its last frame. Do not rewind or reload at completion.
  }
  function dispose() {
    if (disposed) return
    disposed = true
    wait.dispose()
    playAttempt += 1
    playRequested = false
    stopSampling()
    for (const remove of listeners) remove()
    media.pause()
    media.removeAttribute('src')
    media.load()
  }

  listen(media, 'loadedmetadata', () => {
    if (!current() || status === 'error') return
    mediaProgress()
    if (recovery) { restoreRecovery(); return }
    if (!Number.isFinite(media.duration) || media.duration <= 0) {
      fail('影片資料無法讀取，請確認網路後重試。')
    } else {
      loadedDuration = media.duration
      if (!playRequested && !started) setStatus('ready')
    }
  })
  listen(media, 'canplay', () => {
    if (recovery) { mediaProgress(); restoreRecovery(true); return }
    if (eligible() && !playRequested && status !== 'error') setStatus(started ? 'paused' : 'ready')
  })
  listen(media, 'progress', () => { mediaProgress(); restoreRecovery() })
  listen(media, 'loadeddata', () => { mediaProgress(); restoreRecovery() })
  listen(media, 'play', () => {
    if (!eligible() || !playRequested) media.pause()
  })
  listen(media, 'playing', onPlaying)
  listen(media, 'timeupdate', () => { mediaProgress(); if (!media.paused || media.ended) sample() })
  listen(media, 'pause', () => {
    // Browsers dispatch pause before ended. Do not discard the final valid sample.
    if (!current() || media.ended || !media.paused) return
    if (playing && !media.seeking) sample()
    playRequested = false
    stopSampling()
    if (!blocked && started && !recovery && status !== 'error') setStatus('paused')
  })
  listen(media, 'waiting', () => {
    if (!eligible() || !playRequested) return
    sample()
    stopSampling()
    if (!recovery) setStatus('buffering')
  })
  listen(media, 'seeking', () => {
    if (completed && !disposed) {
      media.pause()
      if (Number.isFinite(media.duration) && Math.abs(media.currentTime - media.duration) > 0.01) media.currentTime = media.duration
      return
    }
    if (!current()) return
    progress.stop()
    if (recovery) return
    if (media.currentTime > progress.watchedUntil + 0.05) correctPosition()
  })
  listen(media, 'seeked', () => {
    if (!current()) return
    if (recovery) { restoreRecovery(true); return }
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
    fail(media.error?.code === 4 ? '瀏覽器無法讀取這支影片，請重試，或請現場工作人員協助。' : '請確認網路連線後重試。')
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
  syncWait()
  session.onCleanup(dispose)
  return Object.freeze({
    play, pause, retry, dispose,
    setBlocked(value) {
      if (disposed || completed || value === blocked) return
      if (value) {
        statusBeforeBlock = status
        resumeAfterBlock = eligible() && playing && playRequested && !media.paused && status === 'playing'
        // Called before the store closes the session gate: preserve the last foreground sample.
        if (resumeAfterBlock && !media.seeking) sample()
        blocked = true
        syncWait()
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
