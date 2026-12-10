<script setup>
import ExperienceShell from '../components/ExperienceShell.vue'
import StoryBook from '../components/StoryBook.vue'
import StepBadge from '../components/StepBadge.vue'
import BaseButton from '../components/BaseButton.vue'
import { useExperience } from '../composables/useExperience.js'
import { useExperienceNavigation } from '../composables/useExperienceNavigation.js'
import halftone from '../assets/figma/halftone.svg'

const { storyCatalog: stories, availableStories } = useExperience()
const navigation = useExperienceNavigation()
</script>

<template>
  <ExperienceShell desktop-actions>
    <section class="stories-view" aria-labelledby="stories-title">
      <div class="stories-heading">
        <StepBadge>01 / 選一本書</StepBadge>
        <h1 id="stories-title">今天，你想重新<span class="mobile-copy"><br /></span>認識哪個系？</h1>
        <p class="stories-instruction mobile-copy">向下滑動，點選一本系所故事。</p>
        <p class="stories-instruction tablet-copy">先放下對系所的印象，聽聽系上學生怎麼說。</p>
      </div>
      <img class="stories-halftone" :src="halftone" alt="" aria-hidden="true" />
      <p v-if="!availableStories.length" id="stories-status" class="stories-status" role="status">故事準備中，開放後就能選書與聆聽。</p>
      <ul class="story-shelf" aria-label="五個系所故事">
        <li v-for="story in stories" :key="story.id" class="story-shelf__item">
          <div class="story-choice">
            <StoryBook responsive aria-hidden="true" :index="story.order" :student="story.studentName"
              :department="story.coverDepartment" :title="story.coverTitle" :color="story.theme" />
            <button type="button" class="story-choice__button" :disabled="!story.enabled"
              :aria-label="`系所故事 ${String(story.order).padStart(2, '0')}｜${story.departmentName}｜${story.studentLabel}｜${story.title}`"
              :aria-describedby="!story.enabled ? `story-status-${story.id}` : undefined"
              @click="navigation.selectStory(story.id)"></button>
          </div>
          <p v-if="!story.enabled" :id="`story-status-${story.id}`" class="story-availability">準備中</p>
        </li>
      </ul>
      <div class="stories-random mobile-copy">
        <BaseButton variant="secondary" :disabled="!availableStories.length" :aria-describedby="!availableStories.length ? 'stories-status' : undefined"
          @click="navigation.selectRandomStory()">讓我隨機借一本</BaseButton>
      </div>
    </section>
    <template #actions>
      <BaseButton variant="secondary" :disabled="!availableStories.length" :aria-describedby="!availableStories.length ? 'stories-status' : undefined"
        @click="navigation.selectRandomStory()">讓我隨機借一本</BaseButton>
    </template>
  </ExperienceShell>
</template>

<style scoped>
.stories-view { position: relative; display: flex; flex-direction: column; gap: 16px; padding-bottom: 8px; }
.stories-heading { display: flex; flex-direction: column; gap: 16px; position: relative; z-index: 1; }
.stories-heading h1 { font-size: 1.75rem; font-weight: 900; line-height: 1.45; }
.stories-instruction { font-size: 1rem; font-weight: 500; line-height: 1.5; }
.stories-status, .story-availability { font-size: 0.875rem; line-height: 1.5; color: var(--color-muted); }
.story-shelf { list-style: none; display: grid; grid-template-columns: repeat(2, minmax(0, 167px)); gap: 16px; margin: 0; padding: 4px 0; }
.story-shelf__item { min-width: 0; display: flex; flex-direction: column; gap: 8px; }
.story-choice { position: relative; flex: 1; }
.story-choice__button { position: absolute; inset: 0; width: 100%; border: 0; border-radius: var(--radius-book); background: transparent; cursor: pointer; }
.story-choice__button:disabled { cursor: not-allowed; }
.story-choice__button:focus-visible { outline-offset: -4px; }
.story-availability { text-align: center; }
.stories-random { display: flex; }
.stories-random :deep(.button) { width: 100%; }
.stories-halftone { display: none; }
@media (min-width: 1024px) {
  .stories-heading { gap: 8px; }
  .stories-heading h1 { font-size: 2.5rem; line-height: 1.55; }
  .stories-instruction { font-size: 1.25rem; }
  .story-shelf { grid-template-columns: repeat(5, minmax(0, 190px)); gap: clamp(24px, 2.68vw, 32px); justify-content: center; padding: 8px 4px; margin-top: 8px; z-index: 1; }
  .stories-random { display: none; }
  .stories-halftone { display: block; position: absolute; right: 18px; top: 30px; }
}
@media (min-width: 1024px) and (orientation: landscape) {
  @container flow-content (max-height: 540px) {
    .stories-view, .stories-heading { gap: 6px; }
    .stories-heading h1 { font-size: 2rem; line-height: 1.3; }
    .stories-instruction { font-size: 1.125rem; }
    .story-shelf { margin-top: 0; grid-template-columns: repeat(5, minmax(0, clamp(145px, calc((100cqh - 144px) * 210 / 320), 190px))); }
  }
  @container flow-content (max-height: 480px) {
    .stories-heading { flex-flow: row wrap; align-items: center; gap: 6px 12px; }
    .stories-heading h1 { font-size: 1.625rem; }
    .stories-instruction { font-size: 1rem; }
    .story-shelf { padding-block: 3px; grid-template-columns: repeat(5, minmax(0, 160px)); }
    .story-shelf__item { gap: 4px; }
    .stories-view :deep(.story-book--responsive) { padding: 12px 10px 20px 16px; }
    .stories-view :deep(.story-book__department) { font-size: 1.125rem; margin-bottom: 4px; }
  }
}
</style>
