<script setup>
import { computed } from 'vue'
import BrandIcon from './BrandIcon.vue'
const props = defineProps({ kind: { type: String, default: 'bias', validator: value => ['bias', 'reframe'].includes(value) } })
const isBias = computed(() => props.kind === 'bias')
</script>

<template>
  <article class="final-action" :class="'final-action--' + kind">
    <h2 class="final-action__heading">
      <span class="final-action__mobile-icon"><BrandIcon :name="isBias ? 'recycle' : 'pin'" :size="32" /></span>
      <span class="final-action__tablet-icon"><BrandIcon :name="isBias ? 'recycle' : 'pin'" :size="28" /></span>
      <span class="mobile-copy">{{ isBias ? '偏見紙條\n丟回收箱' : '轉念紙條\n貼分享牆' }}</span>
      <span class="tablet-copy">{{ isBias ? '偏見紙條 → 回收箱' : '轉念紙條 → 分享牆' }}</span>
    </h2>
    <div class="final-action__paper">
      <p class="mobile-copy">{{ isBias ? '藍色／紫色紙條' : '粉色／黃色' }}</p>
      <p class="tablet-copy">{{ isBias ? '觀看前 · 藍色／紫色偏見紙條' : '觀看後 · 粉色／黃色轉念紙條' }}</p>
      <p class="final-action__quote tablet-copy">{{ isBias ? '我原本以為……' : '現在我覺得……' }}</p>
      <span class="final-action__rule tablet-copy" aria-hidden="true"></span>
    </div>
    <p class="final-action__description mobile-copy">{{ isBias ? '藍色／紫色的紙條，\n請投入回收箱。' : '粉色或黃色的紙條，\n請貼上分享牆。' }}</p>
    <p class="final-action__description tablet-copy">{{ isBias ? '將藍色／紫色的偏見紙條，\n投入身旁的實體回收箱。' : '將粉色或黃色的轉念紙條，\n貼到現場的實體分享牆。' }}</p>
  </article>
</template>

<style scoped>
.final-action { display: flex; flex-direction: column; justify-content: space-between; gap: 12px; min-width: 0; min-height: 254px; padding: 16px; border: 2px solid var(--color-ink); border-radius: 16px; background: var(--color-white); }
.final-action__heading { display: flex; flex-direction: column; gap: 12px; font-size: 1.375rem; font-weight: 900; line-height: 1.45; white-space: pre-line; }
.final-action__tablet-icon { display: none; }
.final-action__mobile-icon { display: flex; height: 32px; }
.final-action__paper { padding: 8px; border: 1px solid var(--color-ink); background: var(--color-bias); font-size: 0.875rem; font-weight: 700; line-height: 1.45; }
.final-action--reframe .final-action__paper { background: var(--color-reframe); }
.final-action__description { font-size: 0.875rem; font-weight: 500; line-height: 1.57143; white-space: pre-line; }
@media (min-width: 1024px) {
  .final-action { min-height: 386px; padding: 24px; gap: 16px; border-width: 3px; box-shadow: 4px 5px 0 var(--color-ink); }
  .final-action__heading { flex-direction: row; align-items: center; gap: 16px; font-size: 1.75rem; }
  .final-action__mobile-icon { display: none; }
  .final-action__tablet-icon { display: inline-flex; }
  .final-action__paper { display: flex; flex-direction: column; gap: 8px; min-height: 132px; padding: 16px; border-width: 2px; border-radius: 6px; font-size: 1rem; }
  .final-action__quote { font-size: 1.5rem; font-weight: 900; }
  .final-action__rule { height: 1px; background: var(--color-ink); opacity: .25; }
  .final-action__description { font-size: 1.25rem; line-height: 1.45; }
}
</style>
