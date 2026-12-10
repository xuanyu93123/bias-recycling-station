<script setup>
import { ref, watch } from 'vue'
import StepBadge from './StepBadge.vue'
import BrandIcon from './BrandIcon.vue'
import { storyDurationLabel } from '../lib/storyPresentation.js'

const props = defineProps({ story: { type: Object, required: true } })
const posterFailed = ref(false)
watch(() => [props.story.id, props.story.posterUrl], () => { posterFailed.value = false })
</script>

<template>
  <section class="story-introduction" aria-labelledby="story-intro-title">
    <div class="story-introduction__information">
      <div class="story-introduction__step mobile-copy"><StepBadge>01 / 系所故事</StepBadge></div>
      <p class="story-introduction__department">{{ story.departmentName }}</p>
      <h1 id="story-intro-title" class="story-introduction__title">{{ story.title }}</h1>
      <p class="story-introduction__student">{{ story.studentLabel }}</p>
      <p class="story-introduction__description">{{ story.description }}</p>
      <p class="story-introduction__duration"><BrandIcon name="headphones" class="tablet-copy" />{{ storyDurationLabel(story) }}</p>
    </div>
    <div class="story-introduction__portrait">
      <img v-if="story.posterUrl && !posterFailed" :src="story.posterUrl" :alt="`${story.studentName}的故事圖片`" @error="posterFailed = true" />
      <p v-else class="story-introduction__placeholder">{{ story.studentName }}的故事圖片準備中</p>
    </div>
  </section>
</template>

<style scoped>
.story-introduction { display: grid; grid-template-areas: 'step' 'department' 'title' 'portrait' 'student' 'description' 'duration'; gap: 16px; padding-bottom: 8px; }
.story-introduction__information { display: contents; }
.story-introduction__step { grid-area: step; }
.story-introduction__department { grid-area: department; font-size: 1.25rem; font-weight: 900; line-height: 1.5; }
.story-introduction__title { grid-area: title; font-size: 1.6875rem; font-weight: 900; line-height: 1.4; }
.story-introduction__portrait { grid-area: portrait; display: grid; place-items: center; aspect-ratio: 16 / 9; min-width: 0; overflow: hidden; border: 2px solid var(--color-ink); border-radius: 12px; background: var(--color-paper); }
.story-introduction__portrait img { width: 100%; height: 100%; object-fit: contain; min-height: 0; }
.story-introduction__placeholder { padding: 24px; text-align: center; font-size: 1.0625rem; font-weight: 700; line-height: 1.5; }
.story-introduction__student { grid-area: student; font-size: 1.375rem; font-weight: 900; line-height: 1.45; }
.story-introduction__description { grid-area: description; font-size: 1.0625rem; font-weight: 500; line-height: 1.5; white-space: pre-line; }
.story-introduction__duration { grid-area: duration; display: flex; align-items: center; gap: 16px; font-size: 0.9375rem; font-weight: 700; line-height: 1.55; }
.story-introduction__duration .tablet-copy { display: none; }
@media (min-width: 1024px) {
  .story-introduction { min-height: 100%; max-width: 1066px; grid-template-columns: minmax(0, 440px) minmax(0, 1.3fr); grid-template-areas: 'portrait information'; column-gap: 48px; align-items: center; padding: 8px 8px 16px 0; }
  .story-introduction__information { grid-area: information; display: flex; flex-direction: column; gap: 24px; min-width: 0; }
  .story-introduction__step { display: none; }
  .story-introduction__department { grid-area: department; font-size: 0.875rem; }
  .story-introduction__title { grid-area: title; font-size: 2.25rem; line-height: 1.5; }
  .story-introduction__portrait { grid-area: portrait; align-self: center; aspect-ratio: 440 / 466; border-width: 3px; border-radius: 16px; box-shadow: 6px 8px 0 var(--color-ink); }
  .story-introduction__student { grid-area: student; font-size: 1.75rem; line-height: 1.55; }
  .story-introduction__description { grid-area: description; font-size: 1.25rem; line-height: 1.55; }
  .story-introduction__duration { grid-area: duration; font-size: 1rem; }
  .story-introduction__duration .tablet-copy { display: block; }
}
@media (min-width: 1024px) and (orientation: landscape) {
  .story-introduction__portrait img { object-fit: cover; }
  @container flow-content (max-height: 540px) {
    .story-introduction { grid-template-columns: minmax(0, min(40%, calc((100cqh - 24px) * 440 / 466))) minmax(0, 1fr); column-gap: 32px; }
    .story-introduction__information { gap: 12px; }
    .story-introduction__title { font-size: 1.875rem; line-height: 1.35; }
    .story-introduction__description { font-size: 1.125rem; line-height: 1.45; }
  }
}
</style>
