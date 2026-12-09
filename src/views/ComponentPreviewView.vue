<script setup>
import { ref } from 'vue'
import AppShell from '../components/AppShell.vue'
import BaseButton from '../components/BaseButton.vue'
import StoryBook from '../components/StoryBook.vue'
import PaperPrompt from '../components/PaperPrompt.vue'
import FinalActionCard from '../components/FinalActionCard.vue'
import StepBadge from '../components/StepBadge.vue'
import ExitConfirmDialog from '../components/ExitConfirmDialog.vue'
import { stories } from '../config/stories.js'
const panels = [
  ['buttons', '按鈕與色彩'], ['books', '書本'], ['papers', '紙條'], ['actions', '回收與分享'], ['dialog', '結束確認'],
]
const panel = ref('buttons')
const open = ref(false)
const result = ref('')
const colors = [
  ['奶油', 'paper'], ['淺藍', 'sky'], ['黃', 'yellow'], ['綠', 'green'], ['橘', 'orange'], ['偏見紙條', 'bias'], ['轉念紙條', 'reframe'],
]
function report(value) { result.value = value }
</script>

<template>
  <AppShell can-exit @exit="open = true">
    <section class="component-preview" aria-labelledby="preview-title">
      <h1 id="preview-title">DEV-03 元件預覽</h1>
      <p>供設計檢查使用；這裡的操作不會開始正式故事。</p>
      <nav class="preview-nav" aria-label="元件分類">
        <BaseButton v-for="[id, label] in panels" :key="id" variant="secondary" :aria-current="panel === id ? 'page' : undefined" @click="panel = id">{{ label }}</BaseButton>
      </nav>
      <section v-if="panel === 'buttons'" class="preview-panel" aria-label="按鈕與色彩">
        <div class="preview-buttons"><BaseButton>我寫好了</BaseButton><BaseButton variant="secondary">重新選書</BaseButton><BaseButton disabled>等待影片結束</BaseButton><BaseButton variant="text">結束體驗</BaseButton></div>
        <div class="preview-swatches"><div v-for="[label, color] in colors" :key="color"><span :style="{ background: 'var(--color-' + color + ')' }"></span>{{ label }}</div></div>
        <StepBadge>01 / 選一本書</StepBadge>
      </section>
      <section v-else-if="panel === 'books'" class="preview-panel preview-books" aria-label="書本">
        <StoryBook
          v-for="story in stories" :key="story.id"
          :index="story.order" :student="story.studentName"
          :department="story.coverDepartment" :title="story.coverTitle" :color="story.theme"
        />
      </section>
      <section v-else-if="panel === 'papers'" class="preview-panel preview-papers" aria-label="紙條">
        <PaperPrompt /><PaperPrompt kind="reframe" />
      </section>
      <section v-else-if="panel === 'actions'" class="preview-panel action-cards" aria-label="回收與分享">
        <FinalActionCard /><FinalActionCard kind="reframe" />
      </section>
      <section v-else class="preview-panel" aria-label="結束確認">
        <BaseButton @click="open = true">開啟結束確認</BaseButton>
        <p role="status">{{ result }}</p>
      </section>
    </section>
    <template #actions><BaseButton variant="secondary" :to="{ name: 'home' }">回首頁</BaseButton></template>
  </AppShell>
  <ExitConfirmDialog v-model:open="open" @cancel="report('已取消結束，焦點回到原按鈕。')" @confirm="report('已確認結束；此預覽不會操作正式體驗進度。')" />
</template>

<style scoped>
.component-preview { display: flex; flex-direction: column; gap: 16px; padding: 4px 0 12px; }
.component-preview h1 { font-size: 24px; font-weight: 900; }
.component-preview > p { font-size: 14px; line-height: 1.5; }
.preview-nav { display: flex; gap: 8px; flex-wrap: wrap; }
.preview-nav :deep(.button) { min-height: 44px; font-size: 14px; padding: 8px 12px; }
.preview-nav [aria-current] { background: var(--color-yellow); }
.preview-panel { padding-top: 8px; }
.preview-buttons, .preview-books, .preview-papers { display: flex; flex-wrap: wrap; gap: 24px; align-items: flex-start; }
.preview-buttons :deep(.button) { min-width: 180px; }
.preview-books { gap: 16px; }
.preview-swatches { display: flex; flex-wrap: wrap; gap: 16px; margin: 24px 0; font-size: 14px; }
.preview-swatches span { display: block; width: 64px; height: 48px; border: 1px solid var(--color-ink); border-radius: 6px; }
@media (min-width: 1024px) { .preview-books, .preview-papers { gap: 48px; } }
</style>
