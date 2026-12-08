<script setup>
import { RouterLink } from 'vue-router'
import DecorativeBooks from '../components/DecorativeBooks.vue'
</script>

<template>
  <section class="home-view" aria-labelledby="home-title">
    <div class="home-copy">
      <p class="eyebrow">BIAS RECYCLING STATION</p>
      <h1 id="home-title">把舊偏見丟掉，<br />換一張<span class="highlight">新看法。</span></h1>
      <p class="intro">一本書，一個系所，一段來自學生的故事。<br />從第一個印象開始，聽見不一樣的可能。</p>
      <RouterLink class="button button-primary" :to="{ name: 'stories' }">開始體驗 <span aria-hidden="true">→</span></RouterLink>
      <p class="onsite-note">請在現場搭配桌上的紙條與筆體驗</p>
    </div>
    <DecorativeBooks />
  </section>
</template>
