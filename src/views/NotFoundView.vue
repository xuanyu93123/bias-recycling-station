<script setup>
import { RouterLink } from 'vue-router'
</script>

<template>
  <section class="message-view" aria-labelledby="not-found-title">
    <p class="eyebrow">偏見回收站</p>
    <h1 id="not-found-title">這一頁不在書裡。</h1>
    <p class="intro">回到首頁，重新開始這段體驗。</p>
    <RouterLink class="button button-primary" :to="{ name: 'home' }">回到首頁</RouterLink>
  </section>
</template>
