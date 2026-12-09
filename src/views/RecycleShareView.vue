<script setup>
import ExperienceShell from '../components/ExperienceShell.vue'
import FinalActionCard from '../components/FinalActionCard.vue'
import BaseButton from '../components/BaseButton.vue'
import { useExperienceNavigation } from '../composables/useExperienceNavigation.js'

const navigation = useExperienceNavigation()
</script>

<template>
  <ExperienceShell green fit-content>
    <section class="recycle-share" aria-labelledby="recycle-share-title">
      <header class="recycle-share__heading">
        <p class="eyebrow"><span class="mobile-copy">05 / 回收與分享</span><span class="tablet-copy">05 / 回收偏見，留下轉念</span></p>
        <h1 id="recycle-share-title">把偏見回收，<br class="mobile-copy" />讓轉念留下。</h1>
        <p class="recycle-share__intro mobile-copy">請完成現場的兩個小動作。</p>
        <p class="recycle-share__intro tablet-copy">請完成下方兩個實體動作，完成後即可結束體驗。</p>
      </header>
      <div class="action-cards">
        <FinalActionCard kind="bias" />
        <FinalActionCard kind="reframe" />
      </div>
      <p class="recycle-share__hint mobile-copy">完成後，按下方按鈕即可結束。</p>
    </section>
    <template #actions>
      <BaseButton @click="navigation.finishExperience"><span class="mobile-copy">完成，結束體驗</span><span class="tablet-copy">結束體驗</span></BaseButton>
    </template>
  </ExperienceShell>
</template>

<style scoped>
.recycle-share { display: flex; flex-direction: column; gap: 24px; min-height: 100%; }
.recycle-share__heading { display: flex; flex-direction: column; gap: 16px; }
.recycle-share h1 { font-size: 30px; font-weight: 900; line-height: 1.45; }
.recycle-share__intro { font-size: 17px; font-weight: 500; line-height: 1.45; }
.recycle-share__hint { font-size: 16px; line-height: 1.45; }
@media (max-width: 1023px) {
  @container flow-content (max-height: 540px) or (max-width: 319px) {
    .recycle-share { gap: 16px; }
    .recycle-share__heading { gap: 8px; }
    .recycle-share h1 { font-size: 26px; line-height: 1.3; }
    .recycle-share__intro { font-size: 16px; line-height: 1.4; }
    .recycle-share__hint { font-size: 15px; line-height: 1.4; }
    .recycle-share .action-cards { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
    .recycle-share :deep(.final-action) { min-height: 216px; padding: 12px; gap: 8px; }
    .recycle-share :deep(.final-action__heading) { gap: 8px; font-size: 20px; line-height: 1.3; }
    .recycle-share :deep(.final-action__paper) { padding: 6px; font-size: 13px; }
    .recycle-share :deep(.final-action__description) { font-size: 13px; line-height: 1.4; }
  }
  @container flow-content (max-height: 400px) {
    .recycle-share { gap: 12px; }
    .recycle-share__heading { gap: 6px; }
    .recycle-share .eyebrow { font-size: 14px; }
    .recycle-share h1 { font-size: 24px; line-height: 1.25; }
    .recycle-share__intro, .recycle-share__hint { font-size: 14px; }
    .recycle-share .action-cards { gap: 8px; }
    .recycle-share :deep(.final-action) { min-height: 186px; padding: 8px; gap: 6px; }
    .recycle-share :deep(.final-action__heading) { gap: 6px; font-size: 18px; line-height: 1.25; }
    .recycle-share :deep(.final-action__paper) { padding: 4px; font-size: 12px; }
  }
}
@media (min-width: 1024px) {
  .recycle-share { gap: 32px; }
  .recycle-share h1 { font-size: 40px; line-height: 1.55; }
  .recycle-share__intro { font-size: 20px; line-height: 1.55; }
  @container flow-content (max-height: 580px) {
    .recycle-share { gap: 20px; }
    .recycle-share__heading { gap: 12px; }
    .recycle-share h1 { font-size: 34px; line-height: 1.3; }
    .recycle-share__intro { font-size: 18px; line-height: 1.4; }
    .recycle-share :deep(.final-action) { min-height: clamp(240px, calc(100cqh - 146px), 386px); padding: 16px; gap: 12px; }
    .recycle-share :deep(.final-action__heading) { font-size: 24px; line-height: 1.35; }
    .recycle-share :deep(.final-action__paper) { height: 104px; padding: 12px; }
    .recycle-share :deep(.final-action__quote) { font-size: 22px; }
    .recycle-share :deep(.final-action__description) { font-size: 18px; }
  }
  @container flow-content (max-height: 440px) {
    .recycle-share { gap: 16px; }
    .recycle-share__heading { gap: 8px; }
    .recycle-share h1 { font-size: 30px; line-height: 1.25; }
    .recycle-share__intro { font-size: 16px; }
    .recycle-share :deep(.final-action) { min-height: 240px; padding: 12px; gap: 8px; }
    .recycle-share :deep(.final-action__paper) { height: 88px; padding: 8px; gap: 4px; }
    .recycle-share :deep(.final-action__description) { font-size: 16px; }
  }
}
</style>
