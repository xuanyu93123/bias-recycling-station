<script setup>
import AppShell from './AppShell.vue'
import ExitConfirmDialog from './ExitConfirmDialog.vue'
import { useExperience } from '../composables/useExperience.js'
import { useExperienceNavigation } from '../composables/useExperienceNavigation.js'

const experience = useExperience()
const navigation = useExperienceNavigation()
defineProps({ desktopActions: Boolean, sky: Boolean })
</script>

<template>
  <AppShell :sky="sky" :desktop-actions="desktopActions" :can-exit="!['home', 'done'].includes(experience.state.currentStep)" @exit="experience.requestExit">
    <slot />
    <template v-if="$slots.actions" #actions><slot name="actions" /></template>
  </AppShell>
  <ExitConfirmDialog :open="experience.state.exitConfirmOpen"
    @cancel="experience.cancelExit" @confirm="navigation.confirmExit" />
</template>
