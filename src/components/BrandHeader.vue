<script setup>
import BrandLogo from './BrandLogo.vue'
import BaseButton from './BaseButton.vue'
defineProps({ home: Boolean, canExit: Boolean })
defineEmits(['exit'])
</script>

<template>
  <header class="brand-header" :class="{ 'brand-header--home': home }">
    <template v-if="home">
      <span class="home-venue home-venue--mobile">清大圖書館・逗留點</span>
      <span class="home-venue home-venue--tablet">系所故事&nbsp; / &nbsp;逗留點</span>
    </template>
    <template v-else>
      <BrandLogo />
      <BaseButton v-if="canExit" variant="text" @click="$emit('exit')">結束體驗</BaseButton>
      <span v-else class="header-venue">系所故事&nbsp; / &nbsp;逗留點</span>
    </template>
  </header>
</template>

<style scoped>
.brand-header { display: flex; align-items: center; justify-content: space-between; min-height: 56px; gap: 16px; flex-shrink: 0; }
.brand-header--home { min-height: 32px; }
.brand-header :deep(.brand-logo) { width: min(190px, calc(100% - 104px)); min-width: 0; flex-shrink: 1; height: auto; aspect-ratio: 190 / 53.48; }
.brand-header :deep(.button) { flex-shrink: 0; }
.home-venue { font-size: 0.9375rem; font-weight: 700; line-height: 1.45; }
.home-venue--tablet, .header-venue { display: none; }
@media (min-width: 1024px) {
  .brand-header { min-height: 76px; }
  .brand-header :deep(.brand-logo) { width: 270px; height: 76px; }
  .brand-header--home { min-height: 24.8px; justify-content: flex-end; }
  .home-venue--mobile { display: none; }
  .home-venue--tablet, .header-venue { display: inline; font-size: 1rem; font-weight: 700; line-height: 1.55; }
}
</style>
