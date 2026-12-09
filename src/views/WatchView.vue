<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import ExperienceShell from '../components/ExperienceShell.vue'
import BaseButton from '../components/BaseButton.vue'
import StepBadge from '../components/StepBadge.vue'
import check from '../assets/figma/check.svg'
import { useExperience } from '../composables/useExperience.js'
import { useExperienceNavigation } from '../composables/useExperienceNavigation.js'
import { createVideoPlayback } from '../lib/videoPlayback.js'
import { bindPlaybackExit } from '../composables/playbackExit.js'

const experience = useExperience()
const { state, selectedStory } = experience
const navigation = useExperienceNavigation()
const video = ref(null)
const active = computed(() => ['playing', 'buffering'].includes(state.videoStatus))
const canPlay = computed(() => ['ready', 'paused', 'playing', 'buffering'].includes(state.videoStatus))
const waiting = computed(() => ['loading', 'buffering'].includes(state.videoStatus))
const failed = computed(() => state.videoStatus === 'error')
const statusText = computed(() => ({
  idle: '影片載入中，請稍候。', loading: '影片載入中，請稍候。', ready: '點一下開始播放。',
  playing: '影片播放中 · 可暫停，無法快轉', paused: '影片已暫停，請按繼續播放。',
  buffering: '影片緩衝中，請稍候。', error: state.videoError,
})[state.videoStatus] || '')
let session
let controller
let stopWatchingExit
onMounted(() => {
  session = experience.createPlaybackSession()
  if (session && video.value) {
    controller = createVideoPlayback({ media: video.value, session, source: selectedStory.value?.videoUrl })
    stopWatchingExit = bindPlaybackExit(experience, controller)
  }
})
onBeforeUnmount(() => { stopWatchingExit?.(); controller?.dispose(); session?.dispose() })
</script>

<template>
  <ExperienceShell sky fit-content stable-scrollbar>
    <section class="watch" aria-labelledby="watch-title">
      <div class="watch__body">
        <header class="watch__heading">
          <StepBadge>03 / 聽故事</StepBadge>
          <h1 id="watch-title">{{ selectedStory?.departmentName }}</h1>
        </header>
        <div class="watch__media-frame">
          <div class="watch__media" :class="{ 'watch__media--waiting': waiting || failed }" :aria-busy="waiting">
            <video ref="video" :poster="selectedStory?.posterUrl || undefined" :aria-label="`${selectedStory?.departmentName}的故事影片`"
              playsinline webkit-playsinline preload="metadata" crossorigin="anonymous" tabindex="-1"
              controlslist="nodownload nofullscreen noremoteplayback" disablepictureinpicture disableremoteplayback
              @contextmenu.prevent @dblclick.prevent />
          </div>
          <div v-if="waiting || failed" class="watch__message" :class="{ 'watch__message--error': failed }" :role="failed ? 'alert' : 'status'">
            <h2 v-if="failed">影片暫時無法播放</h2>
            <h2 v-else-if="state.videoStatus === 'buffering'">故事緩衝中…</h2>
            <h2 v-else><span class="mobile-copy">故事載入中…</span><span class="tablet-copy">正在準備故事畫面…</span></h2>
            <p>{{ failed ? state.videoError : state.videoStatus === 'buffering' ? '請稍候，故事即將繼續。' : '請稍候，故事即將開始。' }}</p>
          </div>
        </div>
        <div class="watch__controls" :class="{ 'watch__controls--complete': state.videoCompleted }">
          <p v-if="state.videoCompleted" class="watch__complete" role="status"><span aria-hidden="true"><img :src="check" alt="" /></span>故事已播放完畢</p>
          <p v-else-if="failed" class="watch__error-copy"><span class="mobile-copy">網路可能暫時不穩，<br>請確認連線後重試。</span><span class="tablet-copy">播放尚未完成，請重試後繼續觀看。</span></p>
          <p v-else-if="state.videoStatus === 'loading'" class="watch__status"><span class="mobile-copy">播放影片需要網路連線。</span><span class="tablet-copy">載入中，請稍候。影片尚未開始播放。</span></p>
          <template v-else>
            <BaseButton class="watch__toggle" variant="secondary" :disabled="!canPlay" @click="active ? controller?.pause() : controller?.play()">
              {{ active ? '暫停' : state.videoStatus === 'paused' ? '繼續播放' : '開始播放' }}
            </BaseButton>
            <p class="watch__status" :role="state.videoStatus === 'error' ? 'alert' : 'status'">
              <template v-if="state.videoStatus === 'playing'"><span class="mobile-copy">可暫停，無法快轉</span><span class="tablet-copy">{{ statusText }}</span></template>
              <template v-else>{{ state.videoNotice || statusText }}</template>
            </p>
          </template>
        </div>
        <p v-if="failed" class="watch__failure-detail mobile-copy">如果仍無法播放，請現場工作人員協助。</p>
        <p v-else-if="!state.videoCompleted && state.videoStatus !== 'loading'" class="watch__instruction">請把故事聽完，再繼續下一步。</p>
      </div>
    </section>
    <template #actions>
      <template v-if="failed">
        <BaseButton class="watch__exit" variant="secondary" @click="experience.requestExit">結束體驗</BaseButton>
        <BaseButton @click="controller?.retry()">重試播放</BaseButton>
      </template>
      <BaseButton v-else :disabled="!state.videoCompleted" @click="navigation.writeReframe">
        <template v-if="state.videoCompleted"><span class="mobile-copy">寫下新的想法</span><span class="tablet-copy">寫下現在的想法</span></template>
        <template v-else>觀看完畢後繼續</template>
      </BaseButton>
    </template>
  </ExperienceShell>
</template>

<style scoped>
.watch { display: flex; flex-direction: column; min-height: 100%; padding-top: max(0px, calc((100cqh - 100cqw * 9 / 16 - 250px) / 2)); }
.watch__body { display: flex; flex-direction: column; gap: 16px; }
.watch__heading { display: flex; flex-direction: column; gap: 16px; }
.watch :deep(.step-badge) { min-height: 32px; padding: 4px 12px; border-radius: 3px; }
.watch h1 { font-size: 1.25rem; font-weight: 900; line-height: 1.45; }
.watch__media-frame { position: relative; width: 100%; align-self: center; container: playback-frame / inline-size; }
.watch__media { width: 100%; aspect-ratio: 16 / 9; overflow: hidden; border: 2px solid var(--color-ink); border-radius: 12px; background: var(--color-ink); }
.watch video { display: block; width: 100%; height: 100%; object-fit: contain; pointer-events: none; }
.watch__media--waiting video { opacity: .28; }
.watch__message { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); width: calc(100% - 44px); max-width: 600px; display: flex; flex-direction: column; gap: 8px; padding: 12px 16px; border: 2px solid var(--color-ink); border-radius: var(--radius-card); background: var(--color-white); text-align: center; }
.watch__message--error { background: var(--color-yellow); }
.watch__message h2 { font-size: 1.375rem; font-weight: 900; line-height: 1.45; }
.watch__message p { font-size: 0.875rem; font-weight: 500; line-height: 1.45; }
.watch__error-copy { font-size: 1.0625rem; font-weight: 500; line-height: 1.45; }
.watch__failure-detail { font-size: 0.875rem; font-weight: 500; line-height: 1.45; }
.watch__exit { display: none; }
.watch__controls { display: flex; align-items: center; justify-content: space-between; gap: 16px; min-height: 52px; }
.watch__controls--complete { align-items: flex-start; }
.watch__toggle { flex: 0 0 120px; }
.watch__status { font-size: 0.875rem; font-weight: 500; line-height: 1.45; }
.watch__complete { display: flex; align-items: center; gap: 8px; font-size: 1.0625rem; font-weight: 700; line-height: 1.45; }
.watch__complete span { display: inline-flex; align-items: center; justify-content: center; width: 24px; height: 24px; }
.watch__instruction { min-height: 23px; font-size: 1rem; font-weight: 500; line-height: 1.45; }
@media (max-width: 1023px) {
  @container flow-content (max-height: 480px) {
    .watch__body, .watch__heading { gap: 12px; }
  }
  @container flow-content (max-height: 380px) {
    .watch__body, .watch__heading { gap: 8px; }
    .watch h1 { font-size: 1.125rem; }
    .watch__status { font-size: 0.8125rem; }
    .watch__instruction { font-size: 0.875rem; }
  }
  @container playback-frame (width < 17rem) {
    .watch__message { position: static; transform: none; width: 100%; max-width: none; margin-top: 12px; }
  }
  @container flow-content (width < 17rem) {
    .watch__controls { flex-wrap: wrap; }
  }
}
@media (min-width: 1024px) {
  .watch { padding-top: 0; }
  .watch__body { gap: 12px; }
  .watch__heading { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  .watch__media-frame { width: clamp(min(100%, 360px), calc((100cqh - 64px) * 16 / 9), min(100%, 920px)); }
  .watch__media { border-width: 3px; border-radius: 18px; box-shadow: 6px 7px 0 var(--color-ink); }
  .watch__toggle { min-height: 52px; flex-basis: 132px; padding: 8px 16px; }
  .watch__status, .watch__complete { font-size: 1rem; font-weight: 500; line-height: 1.55; }
  .watch__complete span { display: none; }
  .watch__controls--complete { align-items: center; }
  .watch__instruction { display: none; }
  .watch__message { gap: 12px; padding: 24px 32px; border-width: 3px; }
  .watch__message h2 { font-size: 2rem; }
  .watch__message p { font-size: 1.25rem; }
  .watch__error-copy { font-size: 1.125rem; text-align: center; width: 100%; }
  .watch__failure-detail { font-size: 1rem; text-align: center; }
  .watch__exit { display: inline-flex; --action-min-width: 220px; }
  @container playback-frame (width < 24rem) {
    .watch__message { position: static; transform: none; width: 100%; max-width: none; margin-top: 12px; }
  }
}
</style>
