<script setup>
import { RouterView } from 'vue-router'
function focusMain() { document.getElementById('main-content')?.focus() }
</script>

<template>
  <a class="skip-link" href="#main-content" @click.prevent="focusMain">跳到主要內容</a>
  <RouterView />
</template>
