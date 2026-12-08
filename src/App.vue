<script setup>
import { RouterView } from 'vue-router'

function focusMain() {
  document.getElementById('main-content')?.focus()
}
</script>

<template>
  <a class="skip-link" href="#main-content" @click.prevent="focusMain">跳到主要內容</a>
  <div class="app-shell">
    <header class="site-header">
      <span class="wordmark" aria-label="偏見回收站">偏見回收站<span class="brand-dot" aria-hidden="true"></span></span>
      <span class="venue">清大圖書館・逗留點</span>
    </header>
    <main id="main-content" tabindex="-1">
      <RouterView />
    </main>
    <footer class="site-footer">國立清華大學圖書館</footer>
  </div>
</template>
