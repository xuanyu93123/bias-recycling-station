<script setup>
import { ref, watch, nextTick, onBeforeUnmount } from 'vue'
import BaseButton from './BaseButton.vue'
const props = defineProps({ open: Boolean })
const emit = defineEmits(['update:open', 'cancel', 'confirm'])
const dialog = ref(null)
let opener
let active = false
watch(() => props.open, async value => {
  await nextTick()
  if (!dialog.value) return
  if (value && !dialog.value.open) {
    opener = document.activeElement
    active = true
    dialog.value.showModal()
  } else if (!value && dialog.value.open) {
    dialog.value.close()
  }
}, { immediate: true })
function trapFocus(event) {
  if (event.key !== 'Tab') return
  const buttons = Array.from(dialog.value.querySelectorAll('button:not([disabled])'))
  const first = buttons[0]
  const last = buttons.at(-1)
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first.focus()
  }
}
function close(reason) {
  dialog.value.close()
  emit('update:open', false)
  emit(reason)
}
function restoreFocus() {
  if (!active) return
  active = false
  if (opener?.isConnected) opener.focus()
  if (props.open) emit('update:open', false)
}
onBeforeUnmount(() => { if (dialog.value?.open) dialog.value.close() })
</script>

<template>
  <dialog ref="dialog" class="exit-dialog" aria-labelledby="exit-title" aria-describedby="exit-description"
    @cancel.prevent="close('cancel')" @close="restoreFocus" @keydown="trapFocus">
    <p class="exit-dialog__eyebrow"><span class="mobile-copy">結束之前</span><span class="tablet-copy">體驗控制</span></p>
    <h2 id="exit-title" class="exit-dialog__title">要結束這次<span class="mobile-copy"><br /></span>體驗嗎？</h2>
    <p id="exit-description" class="exit-dialog__description">
      <span class="mobile-copy">這次的故事進度會重設。<br />你可以稍後再從首頁重新開始。</span>
      <span class="tablet-copy">本次選擇與播放進度將會重設。<br />下一位讀者可以從首頁重新開始。</span>
    </p>
    <div class="exit-dialog__actions">
      <BaseButton variant="primary" autofocus @click="close('cancel')">繼續體驗</BaseButton>
      <BaseButton variant="secondary" @click="close('confirm')">結束，回首頁</BaseButton>
    </div>
  </dialog>
</template>

<style scoped>
.exit-dialog { width: 350px; max-width: calc(100vw - max(20px, env(safe-area-inset-left)) - max(20px, env(safe-area-inset-right))); margin: auto; padding: 24px 20px; border: 2px solid var(--color-ink); border-radius: 16px; background: var(--color-paper); color: var(--color-ink); box-shadow: 3px 4px 0 var(--color-ink); overflow-y: auto; max-height: calc(100svh - max(20px, env(safe-area-inset-top)) - max(20px, env(safe-area-inset-bottom))); }
.exit-dialog::backdrop { background: #6e6a71; }
.exit-dialog__eyebrow { margin-bottom: 16px; font-size: 0.8125rem; font-weight: 700; line-height: 1.45; }
.exit-dialog__title { margin-bottom: 16px; font-size: 1.75rem; font-weight: 900; line-height: 1.45; }
.exit-dialog__description { margin-bottom: 16px; font-size: 1rem; font-weight: 500; line-height: 1.45; }
.exit-dialog__actions { display: flex; flex-direction: column; gap: 16px; }
.exit-dialog__actions :deep(.button:focus-visible) {
  border-width: 5px;
  padding: 6px 14px;
  outline: none;
}
@media (min-width: 1024px) {
  .exit-dialog { width: 650px; padding: 48px; border-width: 3px; border-radius: 20px; box-shadow: 6px 7px 0 var(--color-ink); scrollbar-gutter: stable both-edges; }
  .exit-dialog::backdrop { background: rgb(48 44 53 / .7); }
  .exit-dialog__eyebrow { margin-bottom: 24px; font-size: 0.875rem; font-weight: 500; line-height: 1.55; }
  .exit-dialog__title { margin-bottom: 24px; font-size: 2rem; line-height: 1.55; }
  .exit-dialog__description { margin-bottom: 24px; font-size: 1.25rem; font-weight: 400; line-height: 1.55; }
  .exit-dialog__actions { padding-top: 16px; flex-direction: row; justify-content: center; gap: 32px; }
  .exit-dialog__actions :deep(.button) { width: 240px; flex-shrink: 0; }
  .exit-dialog__actions :deep(.button:focus-visible) { padding: 10px 14px; }
}
</style>
