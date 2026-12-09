<script setup>
import ExperienceShell from '../components/ExperienceShell.vue'
import StoryIntroduction from '../components/StoryIntroduction.vue'
import BaseButton from '../components/BaseButton.vue'
import { useExperience } from '../composables/useExperience.js'
import { useExperienceNavigation } from '../composables/useExperienceNavigation.js'

const { selectedStory } = useExperience()
const navigation = useExperienceNavigation()
</script>

<template>
  <ExperienceShell sky>
    <StoryIntroduction v-if="selectedStory" :key="selectedStory.id" :story="selectedStory" />
    <template #actions>
      <BaseButton variant="secondary" style="--action-min-width: 160px" @click="navigation.reselectStory">重新選書</BaseButton>
      <BaseButton :disabled="!selectedStory?.enabled" @click="navigation.confirmStory">選擇這個故事</BaseButton>
    </template>
  </ExperienceShell>
</template>
