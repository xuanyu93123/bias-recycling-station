<script setup>
import ExperienceShell from '../components/ExperienceShell.vue'
import FinalActionCard from '../components/FinalActionCard.vue'
import BaseButton from '../components/BaseButton.vue'
import { useExperienceNavigation } from '../composables/useExperienceNavigation.js'

const navigation = useExperienceNavigation()
</script>

<template>
  <ExperienceShell green>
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
@media (min-width: 1024px) {
  .recycle-share { gap: 32px; }
  .recycle-share h1 { font-size: 40px; line-height: 1.55; }
  .recycle-share__intro { font-size: 20px; line-height: 1.55; }
}
</style>
