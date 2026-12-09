import { useRouter } from 'vue-router'
import { useExperience } from './useExperience.js'
import { createExperienceNavigation } from '../router/experienceNavigation.js'

export function useExperienceNavigation() {
  return createExperienceNavigation(useRouter(), useExperience())
}
