<script setup>
import ExperienceShell from '../components/ExperienceShell.vue'
import BaseButton from '../components/BaseButton.vue'
import check from '../assets/figma/check.svg'
import halftone from '../assets/figma/halftone.svg'
import { useExperienceNavigation } from '../composables/useExperienceNavigation.js'

const navigation = useExperienceNavigation()
</script>

<template>
  <ExperienceShell green stack-actions fit-content>
    <section class="done" aria-labelledby="done-title">
      <img class="done__halftone" :src="halftone" alt="" aria-hidden="true" />
      <div class="done__message">
        <p class="done__label"><span class="done__check" aria-hidden="true"><img :src="check" alt="" /></span>體驗完成</p>
        <h1 id="done-title">謝謝你，<br />願意重新認識<br class="mobile-copy" />一個系。</h1>
        <p class="done__thanks mobile-copy">把偏見回收，<br />也把新的理解留下。</p>
        <p class="done__invitation mobile-copy">也可以看看現場分享牆，<br />聽見更多不同的想法。</p>
        <p class="done__thanks tablet-copy">謝謝你回收舊偏見，也留下新的理解。<br />你可以再選一個系，繼續聽學生的故事。</p>
      </div>
    </section>
    <template #actions>
      <BaseButton variant="secondary" class="done__restart" @click="navigation.restartExperience"><span class="mobile-copy">再聽一個故事</span><span class="tablet-copy">再選一個故事</span></BaseButton>
      <BaseButton class="done__home" @click="navigation.returnHome">回到首頁</BaseButton>
    </template>
  </ExperienceShell>
</template>

<style scoped>
.done { position: relative; display: flex; align-items: center; min-height: 100%; padding: 24px 0; }
.done__message { display: flex; flex-direction: column; gap: 24px; z-index: 1; }
.done__label { display: flex; align-items: center; gap: 8px; font-size: 0.875rem; font-weight: 700; line-height: 1.45; }
.done__check { display: inline-flex; align-items: center; justify-content: center; width: 24px; height: 24px; }
.done h1 { font-size: 2.25rem; font-weight: 900; line-height: 1.45; }
.done__thanks { font-size: 1.25rem; font-weight: 500; line-height: 1.45; }
.done__invitation { font-size: 1.0625rem; font-weight: 500; line-height: 1.45; }
.done__halftone { display: none; }
.done__restart { background: var(--color-yellow); }
.done__home { background: var(--color-white); }
@media (max-width: 1023px) {
  @container flow-content (max-height: 440px) {
    .done { padding: 12px 0; }
    .done__message { gap: 16px; }
  }
  @container flow-content (max-height: 340px) {
    .done { padding: 8px 0; }
    .done__message { gap: 12px; }
    .done h1 { font-size: 1.875rem; line-height: 1.3; }
    .done__thanks { font-size: 1.125rem; line-height: 1.4; }
    .done__invitation { font-size: 0.9375rem; line-height: 1.4; }
  }
}
@media (min-width: 1024px) {
  .done__message { gap: 24px; }
  .done h1 { font-size: 4.25rem; line-height: 1.45; }
  .done__thanks { line-height: 1.55; }
  .done__halftone { display: block; position: absolute; top: 16px; right: 0; }
  .done__restart { background: var(--color-white); }
  .done__home { background: var(--color-yellow); }
}
@media (min-width: 1024px) and (orientation: landscape) {
  @container flow-content (max-height: 415px) {
    .done { padding: 8px 0; }
    .done__message { gap: 12px; }
    .done h1 { font-size: 3rem; }
  }
}
</style>
