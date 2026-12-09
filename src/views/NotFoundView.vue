<script setup>
import AppShell from '../components/AppShell.vue'
import BaseButton from '../components/BaseButton.vue'
</script>

<template>
  <AppShell>
    <section class="message-view" aria-labelledby="not-found-title">
      <p class="eyebrow">偏見回收站</p>
      <h1 id="not-found-title">這一頁不在書裡。</h1>
      <p class="intro">回到首頁，重新開始這段體驗。</p>
    </section>
    <template #actions><BaseButton :to="{ name: 'home' }">回到首頁</BaseButton></template>
  </AppShell>
</template>
