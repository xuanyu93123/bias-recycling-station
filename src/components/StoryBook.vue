<script setup>
import pages from '../assets/figma/book-mobile-pages.svg'
import cover from '../assets/figma/book-front.svg'
defineProps({
  index: { type: [String, Number], default: '01' },
  student: { type: String, default: '子安' },
  department: { type: String, default: '服務科學\n研究所' },
  title: { type: String, default: '每次介紹系所，\n都要從頭解釋的人' },
  color: { type: String, default: 'yellow', validator: value => ['yellow', 'sky', 'orange', 'green'].includes(value) },
})
</script>

<template>
  <article class="story-book" :style="{ background: 'var(--color-' + color + ')' }">
    <p class="story-book__index">系所故事 {{ String(index).padStart(2, '0') }}｜{{ student }}</p>
    <h2 class="story-book__department">{{ department }}</h2>
    <p class="story-book__title">{{ title }}</p>
    <img class="story-book__tablet-art" :src="cover" alt="" />
    <span class="story-book__mobile-spine" aria-hidden="true"></span>
    <span class="story-book__mobile-edge" aria-hidden="true"></span>
    <img class="story-book__mobile-pages" :src="pages" alt="" />
  </article>
</template>

<style scoped>
.story-book { position: relative; width: 167px; min-height: 244px; flex-shrink: 0; padding: 18px 14px 22px 18px; border: 2px solid var(--color-ink); border-radius: 8px; white-space: pre-line; }
.story-book__index { font-size: 11px; font-weight: 700; line-height: 1.45; margin-bottom: 8px; }
.story-book__department { font-size: 23px; font-weight: 900; line-height: 1.45; margin-bottom: 8px; }
.story-book__title { font-size: 15px; font-weight: 700; line-height: 1.45; }
.story-book__tablet-art { display: none; }
.story-book__mobile-spine { position: absolute; left: 3px; top: 4px; width: 1px; bottom: 18px; background: var(--color-ink); opacity: .15; }
.story-book__mobile-edge { position: absolute; left: 2px; bottom: 15.5px; width: 159px; height: 1.5px; background: var(--color-ink); }
.story-book__mobile-pages { position: absolute; left: 3.25px; bottom: 5.25px; max-width: none; }
@media (min-width: 1024px) {
  .story-book { width: 210px; min-height: 320px; padding: 24px 24px 36px 30px; border-width: 3px; }
  .story-book__index { font-size: 14px; line-height: 1.55; margin-bottom: 0; }
  .story-book__department { font-size: 28px; font-weight: 700; line-height: 1.55; margin-bottom: 0; }
  .story-book__title { width: 150px; font-size: 20px; line-height: 1.55; }
  .story-book__tablet-art { display: block; position: absolute; left: -3px; top: -3px; max-width: none; }
  .story-book__mobile-spine, .story-book__mobile-edge, .story-book__mobile-pages { display: none; }
}
</style>
