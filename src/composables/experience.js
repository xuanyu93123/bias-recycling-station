import { computed, reactive, readonly } from 'vue'
import { stories } from '../config/stories.js'

const playbackStatuses = new Set(['loading', 'ready', 'playing', 'paused', 'buffering', 'error'])
const endToleranceSeconds = 0.25

function emptyState(currentStep = 'home') {
  return {
    currentStep,
    selectedStoryId: null,
    videoStatus: 'idle',
    watchedUntil: 0,
    lastPlaybackPosition: 0,
    videoCompleted: false,
    videoError: null,
    videoNotice: null,
    retryCount: 0,
    exitConfirmOpen: false,
    videoStatusBeforeExit: null,
  }
}

/** 一次掛載共用一個 instance；catalog 只供隔離測試注入，不由網址或瀏覽器儲存載入。 */
export function createExperience({ catalog = stories, random = Math.random } = {}) {
  const state = reactive(emptyState())
  const availableStories = computed(() => catalog.filter(story => story.enabled))
  let playbackGeneration = 0
  let activePlayback = null

  // 先失效回呼，再停止播放／請求／計時器。單一清理失敗仍會執行其餘清理。
  function disposePlayback() {
    playbackGeneration += 1
    const callbacks = activePlayback?.cleanups ?? new Set()
    activePlayback = null
    for (const cleanup of callbacks) {
      try { cleanup() } catch (error) { console.error('播放器資源清理失敗', error) }
    }
    callbacks.clear()
  }

  function resetTo(currentStep) {
    disposePlayback()
    Object.assign(state, emptyState(currentStep))
  }

  function resetExperience() { resetTo('home') }

  function at(step) {
    return state.currentStep === step && !state.exitConfirmOpen
  }

  function startExperience() {
    if (!at('home')) return false
    resetTo('stories')
    return true
  }

  function selectStory(id) {
    if (!at('stories')) return false
    const story = catalog.find(item => item.id === id && item.enabled)
    if (!story) return false
    resetTo('story-intro')
    state.selectedStoryId = story.id
    return true
  }

  function selectRandomStory() {
    if (!at('stories') || availableStories.value.length === 0) return false
    const sample = random()
    if (!Number.isFinite(sample) || sample < 0 || sample >= 1) return false
    const index = Math.floor(sample * availableStories.value.length)
    return selectStory(availableStories.value[index].id)
  }

  function reselectStory() {
    if (!at('story-intro')) return false
    resetTo('stories')
    return true
  }

  function move(from, to) {
    if (!at(from) || !state.selectedStoryId) return false
    state.currentStep = to
    return true
  }

  function confirmStory() { return move('story-intro', 'before') }
  function startWatching() { return move('before', 'watch') }

  function writeReframe() {
    if (!at('watch') || !state.videoCompleted) return false
    disposePlayback()
    state.currentStep = 'after'
    return true
  }

  function finishWriting() { return move('after', 'recycle-share') }

  function finishExperience() {
    if (!at('recycle-share')) return false
    resetTo('done')
    return true
  }

  function restartExperience() {
    if (!at('done')) return false
    resetTo('stories')
    return true
  }

  function returnHome() {
    if (!at('done')) return false
    resetExperience()
    return true
  }

  function requestExit() {
    if (['home', 'done'].includes(state.currentStep) || state.exitConfirmOpen) return false
    state.videoStatusBeforeExit = state.videoStatus
    state.exitConfirmOpen = true
    return true
  }

  function cancelExit() {
    if (!state.exitConfirmOpen) return false
    state.exitConfirmOpen = false
    state.videoStatusBeforeExit = null
    return true
  }

  function confirmExit() {
    if (!state.exitConfirmOpen) return false
    resetExperience()
    return true
  }

  /**
   * DEV-08 在 watch 掛載時取得 session；事件只能透過本輪 session 回報。
   * onCleanup 必須停止音訊、移除監聽器、取消請求與計時器；元件卸載呼叫 dispose。
   * watchedUntil 必須是播放器驗證過的連續觀看範圍，不是單一 currentTime 或牆鐘時間。
   */
  function createPlaybackSession() {
    if (!at('watch') || state.videoCompleted) return null
    disposePlayback()
    const generation = playbackGeneration
    const cleanups = new Set()
    activePlayback = { cleanups }
    state.videoStatus = 'loading'
    state.videoError = null
    const attached = () => generation === playbackGeneration && activePlayback !== null
    const isCurrent = () => attached() && at('watch') && !state.videoCompleted

    return Object.freeze({
      isCurrent,
      onCleanup(cleanup) {
        if (typeof cleanup !== 'function') throw new TypeError('cleanup must be a function')
        if (!attached()) { cleanup(); return }
        cleanups.add(cleanup)
      },
      setStatus(status, error = null) {
        if (!isCurrent() || !playbackStatuses.has(status)) return false
        state.videoStatus = status
        state.videoError = status === 'error' ? String(error ?? '播放失敗') : null
        if (status === 'playing') state.videoNotice = null
        return true
      },
      beginRetry() {
        if (!isCurrent() || state.videoStatus !== 'error') return false
        state.retryCount += 1
        state.videoStatus = 'loading'
        state.videoError = null
        state.videoNotice = null
        return true
      },
      restartFromBeginning() {
        if (!isCurrent() || state.retryCount === 0 || state.videoStatus !== 'loading') return false
        state.watchedUntil = 0
        state.lastPlaybackPosition = 0
        state.videoNotice = '無法恢復原位置，請從頭播放，完整聽完故事後再繼續。'
        return true
      },
      reportProgress({ watchedUntil, position }) {
        if (!isCurrent() || state.videoStatus !== 'playing') return false
        if (!Number.isFinite(watchedUntil) || !Number.isFinite(position)
          || watchedUntil < state.watchedUntil || position < 0 || position > watchedUntil) return false
        state.watchedUntil = watchedUntil
        state.lastPlaybackPosition = position
        return true
      },
      complete({ ended, durationSeconds }) {
        if (!isCurrent() || state.videoStatus !== 'playing' || ended !== true) return false
        if (!Number.isFinite(durationSeconds) || durationSeconds <= 0
          || state.watchedUntil < durationSeconds - Math.min(endToleranceSeconds, durationSeconds * 0.01)
          || state.watchedUntil > durationSeconds + endToleranceSeconds) return false
        state.videoStatus = 'completed'
        state.videoCompleted = true
        return true
      },
      dispose() { if (attached()) disposePlayback() },
    })
  }

  return Object.freeze({
    state: readonly(state),
    selectedStory: computed(() => catalog.find(story => story.id === state.selectedStoryId)),
    storyCatalog: readonly(catalog),
    availableStories,
    startExperience, selectStory, selectRandomStory, reselectStory, confirmStory, startWatching, writeReframe,
    finishWriting, finishExperience, restartExperience, returnHome,
    requestExit, cancelExit, confirmExit, resetExperience, createPlaybackSession,
  })
}
