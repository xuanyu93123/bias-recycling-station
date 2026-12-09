<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import mobileBook from '../assets/figma/book-home-mobile.svg'
import tabletBook from '../assets/figma/book-front.svg'
const stage = ref(null)
const scale = ref(1)
let observer
let media
function resize() {
  const naturalWidth = media.matches ? 515.39 : 350
  const naturalHeight = media.matches ? 388.198 : 270
  scale.value = Math.min(1, stage.value.clientWidth / naturalWidth, stage.value.clientHeight / naturalHeight)
}
onMounted(() => {
  media = window.matchMedia('(min-width: 1024px)')
  observer = new ResizeObserver(resize)
  observer.observe(stage.value)
  media.addEventListener('change', resize)
  resize()
})
onBeforeUnmount(() => { observer?.disconnect(); media?.removeEventListener('change', resize) })
</script>

<template>
  <div ref="stage" class="decorative-books" aria-hidden="true">
    <div class="decorative-books__canvas" :style="{ transform: 'translate(-50%, -50%) scale(' + scale + ')' }">
      <div v-for="color in ['yellow', 'green']" :key="color" class="decorative-book" :class="'decorative-book--' + color">
        <span class="decorative-book__label"></span>
        <img class="decorative-book__mobile" :src="mobileBook" alt="" />
        <img class="decorative-book__tablet" :src="tabletBook" alt="" />
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Keep the unscaled canvas from contributing overflow beyond its fitted artwork. */
.decorative-books { position: relative; width: min(350px, 100%); height: 270px; min-height: 0; align-self: center; flex: 0 1 270px; overflow: clip; }
.decorative-books__canvas { position: absolute; left: 50%; top: 50%; width: 350px; height: 270px; transform-origin: center; }
.decorative-book { position: absolute; width: 142.611px; height: 217.311px; border: 2.037px solid var(--color-ink); border-radius: 5.433px; }
.decorative-book--yellow { left: 33.437px; top: 26.3485px; transform: rotate(-6deg); background: var(--color-yellow); }
.decorative-book--green { left: 175.7285px; top: 26.1915px; transform: rotate(5deg); background: var(--color-green); }
.decorative-book__label { position: absolute; left: 31.24px; top: 31.92px; width: 76.059px; height: 21.731px; border: 2.037px solid var(--color-ink); border-radius: 2.037px; background: var(--color-paper); }
.decorative-book img { position: absolute; left: -2.037px; top: -2.037px; max-width: none; }
.decorative-book__tablet { display: none; }
@media (min-width: 1024px) {
  .decorative-books { width: 515.39px; height: 388.198px; flex: 0 1 515.39px; min-width: 0; }
  .decorative-books__canvas { width: 515.39px; height: 388.198px; }
  .decorative-book { width: 210px; height: 320px; border-width: 3px; border-radius: 8px; }
  .decorative-book--yellow { left: 40.1495px; top: 58.099px; }
  .decorative-book--green { left: 291.8445px; top: 58.099px; }
  .decorative-book__label { left: 46px; top: 47px; width: 112px; height: 32px; border-width: 3px; border-radius: 3px; }
  .decorative-book img { left: -3px; top: -3px; }
  .decorative-book__mobile { display: none; }
  .decorative-book__tablet { display: block; }
}
</style>
