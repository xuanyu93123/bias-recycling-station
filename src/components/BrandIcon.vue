<script setup>
import pencil from '../assets/figma/pencil.svg'
import headphones from '../assets/figma/headphones.svg'
import recycle from '../assets/figma/recycle.svg'
import pin from '../assets/figma/pin.svg'
defineProps({ name: { type: String, required: true }, size: { type: Number, default: 24 } })
const icons = { pencil, headphones, recycle, pin }
</script>

<template>
  <span class="brand-icon" :style="{ width: size + 'px', height: size + 'px' }" aria-hidden="true">
    <img :src="icons[name]" alt="" :style="{ transform: 'scale(' + size / 24 + ')' }" />
  </span>
</template>

<style scoped>
.brand-icon { position: relative; display: inline-block; flex-shrink: 0; }
.brand-icon img { position: absolute; inset: 0; transform-origin: top left; display: block; max-width: none; }
</style>
