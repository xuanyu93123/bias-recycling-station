<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import pages from '../assets/figma/book-mobile-pages.svg'
import cover from '../assets/figma/book-front.svg'
const props = defineProps({
  index: { type: [String, Number], required: true },
  student: { type: String, required: true },
  department: { type: String, required: true },
  title: { type: String, required: true },
  color: { type: String, required: true, validator: value => ['yellow', 'sky', 'orange', 'green'].includes(value) },
  responsive: Boolean,
})
const book = ref(null)
const artScale = ref(1)
const pagesScale = ref(1)
let observer
onMounted(() => {
  if (!props.responsive) return
  observer = new ResizeObserver(() => {
    const width = book.value.getBoundingClientRect().width
    artScale.value = width / 210
    pagesScale.value = Math.max(0, width - 14.5) / 152.5
  })
  observer.observe(book.value)
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <article ref="book" class="story-book" :class="{ 'story-book--responsive': responsive }"
    :style="{ background: 'var(--color-' + color + ')', '--book-art-scale': artScale, '--book-pages-scale': pagesScale }">
    <p class="story-book__index">系所故事 {{ String(index).padStart(2, '0') }}｜{{ student }}</p>
    <h2 class="story-book__department">{{ department }}</h2>
    <p class="story-book__title">{{ title }}</p>
    <span class="story-book__tablet-art"><img :src="cover" alt="" /></span>
    <span class="story-book__mobile-spine" aria-hidden="true"></span>
    <span class="story-book__mobile-edge" aria-hidden="true"></span>
    <span class="story-book__mobile-pages"><img :src="pages" alt="" /></span>
  </article>
</template>

<style scoped>
.story-book { position: relative; width: 167px; min-height: 244px; flex-shrink: 0; padding: 18px 14px 22px 18px; border: 2px solid var(--color-ink); border-radius: 8px; white-space: pre-line; }
.story-book__index { font-size: 0.6875rem; font-weight: 700; line-height: 1.45; margin-bottom: 8px; }
.story-book__department { font-size: 1.4375rem; font-weight: 900; line-height: 1.45; margin-bottom: 8px; }
.story-book__title { font-size: 0.9375rem; font-weight: 700; line-height: 1.45; }
.story-book__tablet-art { display: none; }
.story-book__mobile-spine { position: absolute; left: 3px; top: 4px; width: 1px; bottom: 18px; background: var(--color-ink); opacity: .15; }
.story-book__mobile-edge { position: absolute; left: 2px; bottom: 15.5px; width: 159px; height: 1.5px; background: var(--color-ink); }
.story-book__mobile-pages { position: absolute; left: 3.25px; bottom: 5.25px; width: 152.5px; height: 9.5px; transform: scale(var(--book-pages-scale)); transform-origin: left bottom; }
.story-book__mobile-pages img, .story-book__tablet-art img { display: block; max-width: none; }
.story-book--responsive { width: 100%; height: 100%; }
.story-book--responsive .story-book__department { font-size: 1.25rem; }
.story-book--responsive .story-book__title { font-size: 1rem; }
.story-book--responsive .story-book__mobile-edge { width: calc(100% - 8px); }
@media (min-width: 1024px) {
  .story-book { width: 210px; min-height: 320px; padding: 24px 24px 36px 30px; border-width: 3px; }
  .story-book__index { font-size: 0.875rem; line-height: 1.55; margin-bottom: 0; }
  .story-book__department { font-size: 1.75rem; font-weight: 700; line-height: 1.55; margin-bottom: 0; }
  .story-book__title { width: 150px; font-size: 1.25rem; line-height: 1.55; }
  .story-book__tablet-art { display: block; position: absolute; left: -3px; bottom: -3px; width: 210px; height: 320px; transform: scale(var(--book-art-scale)); transform-origin: left bottom; pointer-events: none; }
  .story-book__mobile-spine, .story-book__mobile-edge, .story-book__mobile-pages { display: none; }
  .story-book--responsive { width: 100%; min-height: calc(320px * var(--book-art-scale)); padding: 22px 14px 32px 24px; }
  .story-book--responsive .story-book__index { font-size: 0.75rem; margin-bottom: 10px; }
  .story-book--responsive .story-book__department { margin-bottom: 10px; }
  .story-book--responsive .story-book__title { width: auto; }
}
@media (min-width: 1024px) and (max-width: 1100px) {
  .story-book--responsive { padding-left: 20px; padding-right: 10px; }
}
</style>
