<script setup>
import logo from '../assets/figma/nthu-library.png'
</script>

<template>
  <span class="library-logo"><span class="library-logo__crop">
    <img :src="logo" alt="國立清華大學圖書館" width="365" height="30" />
  </span></span>
</template>

<style scoped>
.library-logo { display: flex; justify-content: center; width: 220px; height: 18.03px; flex-shrink: 0; }
.library-logo__crop { position: relative; display: block; width: 183.305px; height: 18.03px; overflow: hidden; }
.library-logo img { position: absolute; left: -.32px; top: 0; width: 220px; height: 18.03px; object-fit: contain; max-width: none; }
@media (min-width: 1024px) {
  .library-logo, .library-logo__crop { width: 305px; height: 25px; }
  .library-logo img { left: 0; width: 305px; height: 25px; }
}
</style>
