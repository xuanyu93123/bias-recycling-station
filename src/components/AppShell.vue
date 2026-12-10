<script setup>
import BrandHeader from './BrandHeader.vue'
import LibraryLogo from './LibraryLogo.vue'
defineProps({ home: Boolean, canExit: Boolean, desktopActions: Boolean, sky: Boolean, green: Boolean, stackActions: Boolean, fitContent: Boolean, stableScrollbar: Boolean })
defineEmits(['exit'])
</script>

<template>
  <div class="app-shell" :class="{ 'app-shell--home': home, 'app-shell--desktop-actions': desktopActions, 'app-shell--sky': sky, 'app-shell--green': green, 'app-shell--stack-actions': stackActions, 'app-shell--fit-content': fitContent, 'app-shell--stable-scrollbar': stableScrollbar }">
    <BrandHeader :home="home" :can-exit="canExit" @exit="$emit('exit')" />
    <main id="main-content" class="shell-content" tabindex="-1"><slot /></main>
    <footer class="shell-footer">
      <LibraryLogo />
      <div v-if="$slots.actions" class="shell-actions"><slot name="actions" /></div>
    </footer>
  </div>
</template>

<style scoped>
.app-shell { height: 100svh; display: flex; flex-direction: column; gap: 16px; padding: max(20px, env(safe-area-inset-top)) max(20px, env(safe-area-inset-right)) max(24px, env(safe-area-inset-bottom)) max(20px, env(safe-area-inset-left)); background: var(--color-paper); }
.app-shell--home { height: 100dvh; background: var(--color-sky); }
.app-shell--sky { background: var(--color-sky); }
.app-shell--green { background: var(--color-green); }
.shell-content { flex: 1; min-height: 0; min-width: 0; overflow-y: auto; overflow-x: hidden; outline-offset: -3px; }
/* Query the space left after the header/footer, including preview and safe-area insets. */
.app-shell--fit-content .shell-content { container: flow-content / size; }
.app-shell--stable-scrollbar .shell-content { scrollbar-gutter: stable; }
.shell-footer { display: flex; flex-direction: column-reverse; align-items: center; gap: 12px; flex-shrink: 0; }
.shell-actions { width: 100%; display: flex; gap: 16px; }
.shell-content > *, .shell-actions > * { min-width: 0; }
.shell-actions :deep(.button) { flex: 1; }
.app-shell--stack-actions .shell-actions { flex-direction: column; gap: 12px; }
.app-shell--desktop-actions .shell-actions { display: none; }
@media (max-width: 1023px) and (max-height: 700px) {
  .app-shell--fit-content { gap: 12px; padding: max(12px, env(safe-area-inset-top)) max(12px, env(safe-area-inset-right)) max(12px, env(safe-area-inset-bottom)) max(12px, env(safe-area-inset-left)); }
  .app-shell--fit-content :deep(.brand-header) { min-height: 48px; }
  .app-shell--fit-content :deep(.brand-header .brand-logo) { width: 160px; }
  .app-shell--fit-content .shell-footer { gap: 8px; }
}
@media (min-width: 1024px) {
  .app-shell { gap: 24px; padding: max(32px, env(safe-area-inset-top)) max(40px, env(safe-area-inset-right)) max(32px, env(safe-area-inset-bottom)) max(40px, env(safe-area-inset-left)); }
  .shell-content { container: flow-content / size; }
  .shell-footer { flex-direction: row; justify-content: space-between; min-height: 64px; }
  .shell-actions { width: auto; }
  .app-shell--stack-actions .shell-actions { flex-direction: row; gap: 16px; }
  .app-shell--desktop-actions .shell-actions { display: flex; }
  .shell-actions :deep(.button) { min-width: var(--action-min-width, 280px); }
}
@media (min-width: 1024px) and (orientation: landscape) and (max-height: 820px) {
  .app-shell { gap: 12px; padding: max(16px, env(safe-area-inset-top)) max(28px, env(safe-area-inset-right)) max(16px, env(safe-area-inset-bottom)) max(28px, env(safe-area-inset-left)); }
  .app-shell :deep(.brand-header:not(.brand-header--home)) { min-height: 64px; }
  .app-shell :deep(.brand-header .brand-logo) { width: 228px; height: 64px; }
  .app-shell .shell-footer { min-height: 60px; }
}
@media (min-width: 1024px) and (orientation: landscape) and (max-height: 570px) {
  .app-shell { gap: 6px; padding-block: max(8px, env(safe-area-inset-top)) max(8px, env(safe-area-inset-bottom)); }
  .app-shell :deep(.brand-header:not(.brand-header--home)) { min-height: 52px; }
  .app-shell :deep(.brand-header .brand-logo) { width: 184px; height: 52px; }
}
</style>
