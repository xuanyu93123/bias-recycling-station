<script setup>
import { computed } from 'vue'
import ExperienceShell from '../components/ExperienceShell.vue'
import PaperPrompt from '../components/PaperPrompt.vue'
import BaseButton from '../components/BaseButton.vue'
import { useExperienceNavigation } from '../composables/useExperienceNavigation.js'

const props = defineProps({ kind: { type: String, required: true, validator: value => ['bias', 'reframe'].includes(value) } })
const isBias = computed(() => props.kind === 'bias')
const navigation = useExperienceNavigation()
</script>

<template>
  <ExperienceShell fit-content>
    <section class="writing" aria-labelledby="writing-title">
      <header class="writing__heading">
        <p class="eyebrow">{{ isBias ? '02 / 聽之前' : '04 / 聽之後' }}</p>
        <h1 id="writing-title" v-if="isBias">拿起桌上的藍色／紫色「偏見紙條」與筆，<br class="tablet-copy" />寫下你現在的第一個想法。</h1>
        <h1 id="writing-title" v-else>請拿另一張粉色或黃色的「轉念紙條」，<br class="tablet-copy" />寫下對這個系的新想法。</h1>
      </header>
      <div class="writing__body">
        <div class="writing__guidance" v-if="isBias">
          <p>先誠實寫下，你原本的印象<span class="mobile-copy">。</span></p>
          <p class="mobile-copy">沒有標準答案，先讓自己的想法被看見。</p>
          <p class="tablet-copy">沒有標準答案。先給自己的想法一個被看見的機會。</p>
        </div>
        <div class="writing__guidance" v-else>
          <p>聽完故事，你怎麼看這個系？</p>
          <p>回想剛才的紙條，你是否看見了不一樣的可能？</p>
        </div>
        <PaperPrompt :kind="kind" />
      </div>
    </section>
    <template #actions>
      <BaseButton v-if="isBias" @click="navigation.startWatching">寫好了，開始觀看</BaseButton>
      <BaseButton v-else @click="navigation.finishWriting">我寫好了</BaseButton>
    </template>
  </ExperienceShell>
</template>

<style scoped>
.writing { display: flex; flex-direction: column; gap: 20px; min-height: 100%; padding-bottom: 6px; }
.writing__heading { display: flex; flex-direction: column; gap: 16px; }
.writing h1 { font-size: 1.75rem; font-weight: 900; line-height: 1.45; }
.writing__body { display: flex; flex-direction: column; gap: 24px; }
.writing__guidance { font-size: 1rem; font-weight: 500; line-height: 1.45; }
@media (max-width: 1023px) {
  @container flow-content (max-height: 500px) {
    .writing { gap: 12px; }
    .writing__heading { gap: 12px; }
    .writing h1 { font-size: 1.5rem; }
    .writing__body { gap: 16px; }
    .writing :deep(.paper-prompt) { min-height: 176px; padding: 14px 16px; gap: 8px; }
    .writing :deep(.paper-prompt__text) { font-size: 1.3125rem; line-height: 1.35; }
    .writing :deep(.paper-prompt__rules) { gap: 8px; }
  }
  @container flow-content (max-height: 380px) {
    .writing, .writing__heading, .writing__body { gap: 8px; }
    .writing h1 { font-size: 1.375rem; line-height: 1.35; }
    .writing__guidance { font-size: 0.875rem; line-height: 1.4; }
    .writing :deep(.paper-prompt) { min-height: 150px; padding: 12px 14px; gap: 6px; }
    .writing :deep(.paper-prompt__text) { font-size: 1.25rem; }
    .writing :deep(.paper-prompt__footnote) { font-size: 0.75rem; }
    .writing :deep(.paper-prompt__rules) { gap: 6px; }
  }
}
@media (min-width: 1024px) {
  .writing { gap: 32px; }
  .writing h1 { font-size: 2.5rem; line-height: 1.55; }
  .writing__body { flex: 1; flex-direction: row; justify-content: space-between; align-items: center; gap: 40px; padding: 0 76px 0 0; }
  .writing__guidance { max-width: 570px; font-size: 1.375rem; line-height: 1.55; }
  .writing__body :deep(.paper-prompt) { flex-shrink: 0; }
}
@media (min-width: 1024px) and (orientation: landscape) {
  @container flow-content (max-height: 540px) {
    .writing { gap: 16px; }
    .writing__heading { gap: 8px; }
    .writing h1 { font-size: 2rem; line-height: 1.35; }
    .writing__body { gap: 24px; padding-right: 16px; }
    .writing :deep(.paper-prompt) { min-height: 0; padding: 16px 24px; gap: 12px; }
    .writing :deep(.paper-prompt__rules) { gap: 12px; }
  }
  @container flow-content (max-height: 415px) {
    .writing { gap: 8px; }
    .writing h1 { font-size: 1.75rem; }
    .writing :deep(.paper-prompt) { padding: 12px 20px; gap: 6px; }
    .writing :deep(.paper-prompt__text) { font-size: 1.5rem; }
  }
}
</style>
