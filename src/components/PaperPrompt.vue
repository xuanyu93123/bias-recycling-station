<script setup>
import { computed } from 'vue'
import BrandIcon from './BrandIcon.vue'
const props = defineProps({
  kind: { type: String, default: 'bias', validator: value => ['bias', 'reframe'].includes(value) },
  prompt: { type: String, default: '' },
})
const isBias = computed(() => props.kind === 'bias')
</script>

<template>
  <article class="paper-prompt" :class="'paper-prompt--' + kind">
    <p class="paper-prompt__label"><BrandIcon name="pencil" />{{ isBias ? '偏見紙條｜藍色／紫色' : '轉念紙條｜粉色／黃色' }}</p>
    <h2 class="paper-prompt__text" v-if="prompt">{{ prompt }}</h2>
    <h2 class="paper-prompt__text" v-else-if="isBias"><span class="mobile-copy">關於這個系，</span><span class="tablet-copy">提到這個系所，</span><br />我原本以為……</h2>
    <h2 class="paper-prompt__text" v-else>聽完故事，<br />現在我覺得……</h2>
    <div class="paper-prompt__rules" aria-hidden="true"><span></span><span></span></div>
    <p class="paper-prompt__footnote">{{ isBias ? '請用桌上的藍色／紫色紙條書寫' : '請用桌上的粉色或黃色紙條書寫' }}</p>
  </article>
</template>

<style scoped>
.paper-prompt { display: flex; flex-direction: column; gap: 12px; width: min(350px, 100%); min-height: 210px; padding: 18px 20px; border: 2px solid var(--color-ink); border-radius: 16px; background: var(--color-bias); box-shadow: 3px 4px 0 var(--color-ink); }
.paper-prompt--reframe { background: var(--color-reframe); }
.paper-prompt__label { display: flex; align-items: center; gap: 8px; font-size: 0.9375rem; font-weight: 700; line-height: 1.45; }
.paper-prompt__text { font-size: 1.4375rem; font-weight: 900; line-height: 1.45; white-space: pre-line; }
.paper-prompt__rules { display: flex; flex-direction: column; gap: 12px; }
.paper-prompt__rules span { height: 1px; background: var(--color-ink); }
.paper-prompt__footnote { font-size: 0.8125rem; font-weight: 500; line-height: 1.45; color: var(--color-muted); }
@media (min-width: 1024px) {
  .paper-prompt { width: 390px; min-height: 304px; padding: 32px; gap: 24px; border-width: 3px; border-radius: 10px; box-shadow: 5px 6px 0 var(--color-ink); }
  .paper-prompt__label { font-size: 1rem; font-weight: 500; line-height: 1.55; gap: 16px; }
  .paper-prompt__text { font-size: 1.75rem; line-height: 1.55; }
  .paper-prompt__text .tablet-copy { display: inline; }
  .paper-prompt__rules { gap: 24px; }
  .paper-prompt__footnote { font-size: 1rem; line-height: 1.55; }
}
</style>
