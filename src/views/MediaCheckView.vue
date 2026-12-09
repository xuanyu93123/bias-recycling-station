<script setup>
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import { probeMediaRange, validateMediaUrl } from '../lib/mediaProbe'
import AppShell from '../components/AppShell.vue'
import BaseButton from '../components/BaseButton.vue'

const enteredUrl = ref(import.meta.env.VITE_TEST_VIDEO_URL || '')
const sourceUrl = ref('')
const video = ref(null)
const status = ref('尚未載入影片')
const error = ref('')
const metadata = ref(null)
const played = ref(false)
const paused = ref(false)
const resumed = ref(false)
const ended = ref(false)
const probe = ref(null)
const checking = ref(false)
let controller
let probeTimer
const canPlay = computed(() => sourceUrl.value && !ended.value)
const resultText = computed(() => JSON.stringify({
  pageOrigin: location.origin,
  browser: navigator.userAgent,
  metadata: metadata.value,
  playback: { played: played.value, paused: paused.value, resumed: resumed.value, endedEvent: ended.value },
  http: probe.value,
  note: '瀏覽器事件不是實機人工驗收結果；聲音及完整內容需由測試者確認。',
}, null, 2))

function clearProbe() {
  controller?.abort()
  controller = undefined
  clearTimeout(probeTimer)
  checking.value = false
}

async function loadVideo() {
  try {
    const nextUrl = validateMediaUrl(enteredUrl.value)
    clearProbe()
    video.value?.pause()
    sourceUrl.value = nextUrl
    error.value = ''
    probe.value = null
    metadata.value = null
    played.value = paused.value = resumed.value = ended.value = false
    status.value = '載入中；準備後請按播放'
    await nextTick()
    // Reload only for this explicit test action, including reloading the same URL.
    video.value?.load()
  } catch (e) {
    error.value = e.message
  }
}

async function playVideo() {
  error.value = ''
  try {
    await video.value.play()
  } catch {
    error.value = '無法開始播放，請確認網址、網路、CORS 或影片編碼後，再按播放。'
    status.value = '無法開始播放'
  }
}

function onMetadata() {
  const el = video.value
  metadata.value = { durationSeconds: el.duration, width: el.videoWidth, height: el.videoHeight }
  status.value = '影片已就緒，請按播放並確認聲音'
}

function onPlaying() {
  if (paused.value) resumed.value = true
  played.value = true
  status.value = '播放中'
}

function onPause() {
  if (played.value && !video.value.ended) {
    paused.value = true
    status.value = '已暫停'
  }
}

async function checkRange() {
  clearProbe()
  controller = new AbortController()
  const thisController = controller
  probeTimer = setTimeout(() => thisController.abort(), 12000)
  checking.value = true
  error.value = ''
  try {
    const result = await probeMediaRange(sourceUrl.value, { signal: thisController.signal })
    if (controller === thisController) probe.value = result
  } catch (e) {
    if (controller === thisController) error.value = e.name === 'AbortError'
      ? '檢查逾時或已取消，請確認網路後再試。'
      : '無法讀取影片回應，請確認公開網址與 R2 的 CORS 設定。'
  } finally {
    if (controller === thisController) {
      clearTimeout(probeTimer)
      checking.value = false
    }
  }
}

onBeforeUnmount(() => {
  clearProbe()
  video.value?.pause()
})
</script>

<template>
  <AppShell>
  <section class="media-check" aria-labelledby="check-title">
    <p class="eyebrow">DEV-02・內部測試</p>
    <h1 id="check-title">影片相容性測試</h1>
    <p>用來驗證真實影片的載入、聲音及暫停／繼續。這是測試頁，正式播放器在後續任務實作。</p>
    <form class="media-url-form" @submit.prevent="loadVideo">
      <label for="video-url">R2 公開 HTTPS 影片網址</label>
      <input id="video-url" v-model="enteredUrl" type="url" required autocomplete="off" placeholder="https://你的影片網域/cs-v1.mp4" />
      <div class="test-actions">
        <BaseButton type="submit">載入影片</BaseButton>
        <BaseButton variant="secondary" :disabled="checking || !sourceUrl" @click="checkRange">{{ checking ? '檢查中…' : '檢查目前影片分段讀取' }}</BaseButton>
      </div>
    </form>
    <p v-if="error" class="test-error" role="alert">{{ error }}</p>
    <div class="test-video-frame">
      <video ref="video" :src="sourceUrl || undefined" playsinline crossorigin="anonymous" preload="metadata"
        aria-label="相容性測試影片" @loadedmetadata="onMetadata" @playing="onPlaying" @pause="onPause"
        @ended="ended = true; status = '已收到影片播畢事件，請人工確認內容完整'"
        @error="error = '影片載入失敗，請確認網址、CORS、網路及編碼。'; status = '影片載入失敗'" />
    </div>
    <p role="status">{{ status }}</p>
    <div class="test-actions">
      <BaseButton :disabled="!canPlay" @click="playVideo">播放／繼續</BaseButton>
      <BaseButton variant="secondary" :disabled="!canPlay" @click="video.pause()">暫停</BaseButton>
    </div>
    <p v-if="probe">HTTP {{ probe.status }}；{{ probe.rangeVerified ? '已確認 206 分段讀取' : '尚未確認分段讀取，請檢查回應與 CORS ExposeHeaders' }}</p>
    <details>
      <summary>測試紀錄（請搭配人工驗收表）</summary>
      <pre>{{ resultText }}</pre>
    </details>
  </section>
  </AppShell>
</template>

<style scoped>
.media-check { width: 100%; max-width: 900px; margin: 0 auto; padding: 40px 0; min-width: 0; }
h1 { font-size: clamp(30px, 5vw, 48px); }
.media-url-form { display: grid; gap: 12px; margin: 24px 0; }
input { width: 100%; min-width: 0; padding: 12px; border: 2px solid var(--color-ink); border-radius: 8px; font: inherit; background: white; }
.test-actions { display: flex; flex-wrap: wrap; gap: 16px; }
.test-actions :deep(.button) { font-size: 17px; }
.test-video-frame { background: #171717; border-radius: 12px; overflow: hidden; aspect-ratio: 16/9; }
video { width: 100%; height: 100%; object-fit: contain; display: block; }
.test-error { color: #8d1f1f; }
details { margin-top: 24px; }
summary { cursor: pointer; }
pre { padding: 16px; background: white; white-space: pre-wrap; overflow-wrap: anywhere; font-size: 12px; }
</style>
