<script setup>
import logo from '../assets/figma/bias-recycling-station.png'
defineProps({ hero: Boolean })
</script>

<template>
  <span class="brand-logo" :class="{ 'brand-logo--hero': hero }">
    <img :src="logo" alt="偏見回收站 BIAS RECYCLING STATION" width="2172" height="724" />
  </span>
</template>

<style scoped>
.brand-logo { display: block; width: 190px; height: 53.48px; overflow: hidden; flex-shrink: 0; }
.brand-logo img { display: block; width: 100%; height: 100%; object-fit: cover; }
.brand-logo--hero { width: min(326px, 100%); height: auto; aspect-ratio: 326 / 91.76; align-self: center; }
@media (min-width: 1024px) {
  .brand-logo { width: 270px; height: 76px; }
  .brand-logo--hero { width: 570px; height: 160px; align-self: flex-start; }
}
</style>
