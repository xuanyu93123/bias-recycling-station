<script setup>
import AppShell from '../components/AppShell.vue'
import BrandLogo from '../components/BrandLogo.vue'
import BrandIcon from '../components/BrandIcon.vue'
import BaseButton from '../components/BaseButton.vue'
import DecorativeBooks from '../components/DecorativeBooks.vue'
import halftone from '../assets/figma/halftone.svg'
import { useExperienceNavigation } from '../composables/useExperienceNavigation.js'
const navigation = useExperienceNavigation()
</script>

<template>
  <AppShell home>
    <section class="home-hero" aria-labelledby="home-title">
      <div class="home-intro">
        <p class="home-kicker">清大系所故事體驗</p>
        <BrandLogo hero />
        <h1 id="home-title">把舊偏見丟掉，<br />換一張新看法。</h1>
        <p class="home-instruction home-instruction--mobile">請準備桌上的紙條與筆，<br />建議戴上耳機聆聽系所故事。</p>
        <p class="home-instruction home-instruction--tablet"><BrandIcon name="headphones" />請戴上耳機，準備桌上的紙條與筆。</p>
      </div>
      <img class="home-halftone" :src="halftone" alt="" aria-hidden="true" />
      <DecorativeBooks />
    </section>
    <template #actions><BaseButton @click="navigation.startExperience">開始體驗</BaseButton></template>
  </AppShell>
</template>

<style scoped>
.home-hero { display: flex; flex-direction: column; gap: 16px; height: 100%; min-height: 0; }
.home-intro { display: flex; flex-direction: column; gap: 16px; min-width: 0; flex-shrink: 0; }
.home-kicker, .home-instruction--tablet, .home-halftone { display: none; }
.home-intro h1 { font-size: 2.25rem; font-weight: 900; line-height: 1.45; }
.home-instruction { font-size: 1.0625rem; font-weight: 500; line-height: 1.45; }
@media (max-width: 1023px) and (max-height: 700px) {
  .home-hero, .home-intro { gap: 12px; }
  .home-intro :deep(.brand-logo--hero) { width: min(280px, 100%); }
  .home-intro h1 { font-size: 2rem; }
}
@media (min-width: 1024px) {
  .home-hero { position: relative; flex-direction: row; align-items: center; justify-content: space-between; gap: 16px; min-height: 100%; }
  .home-intro { width: 580px; flex-shrink: 0; gap: 24px; z-index: 1; }
  .home-kicker { display: block; font-size: 1.125rem; font-weight: 900; line-height: 1.55; }
  .home-intro h1 { font-size: 2rem; line-height: 1.55; }
  .home-instruction--mobile { display: none; }
  .home-instruction--tablet { display: flex; align-items: center; gap: 16px; font-size: 1rem; line-height: 1.55; color: var(--color-muted); }
  .home-halftone { display: block; position: absolute; right: 89px; top: calc(50% - 182.4px); }
  .home-hero :deep(.decorative-books) { z-index: 1; }
}
@media (min-width: 1024px) and (orientation: landscape) {
  @container flow-content (max-height: 415px) {
    .home-intro { gap: 12px; }
    .home-intro :deep(.brand-logo--hero) { width: 440px; height: auto; }
    .home-hero :deep(.decorative-books) { max-height: 100%; }
  }
}
</style>
