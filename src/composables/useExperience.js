import { createExperience } from './experience.js'

// 模組生命週期內共用，不依版面尺寸重建，也不寫入 localStorage／sessionStorage。
const experience = createExperience()
export function useExperience() { return experience }
