<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
const props = defineProps({
  variant: { type: String, default: 'primary', validator: value => ['primary', 'secondary', 'text'].includes(value) },
  disabled: Boolean,
  to: { type: [String, Object], default: undefined },
  type: { type: String, default: 'button' },
  block: Boolean,
})
const isLink = computed(() => props.to !== undefined && !props.disabled)
</script>

<template>
  <component :is="isLink ? RouterLink : 'button'" class="button"
    :class="['button--' + variant, { 'button--block': block }]"
    :to="isLink ? to : undefined" :type="isLink ? undefined : type"
    :disabled="isLink ? undefined : disabled">
    <slot />
  </component>
</template>

<style scoped>
.button { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-width: 0; min-height: 52px; padding: 8px 16px; border: var(--border-ink); border-radius: var(--radius-button); background: var(--color-yellow); color: var(--color-ink); font-size: 1.125rem; font-weight: 700; line-height: 1.4; text-align: center; text-decoration: none; overflow-wrap: anywhere; cursor: pointer; touch-action: manipulation; }
.button--secondary { background: var(--color-white); }
.button--text { min-height: 44px; padding: 8px; border: 0; border-radius: 6px; background: transparent; font-size: 0.875rem; line-height: 1.45; }
.button--block { width: 100%; }
.button:disabled { background: var(--color-white); opacity: .45; cursor: not-allowed; }
@media (min-width: 1024px) {
  .button { min-height: 60px; padding: 12px 16px; font-size: 1.25rem; }
  .button--text { min-height: 44px; padding: 8px; font-size: 1rem; }
}
</style>
