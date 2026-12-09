import test from 'node:test'
import assert from 'node:assert/strict'
import { createExperience } from '../src/composables/experience.js'
import { stories } from '../src/config/stories.js'
import { storyDurationLabel } from '../src/lib/storyPresentation.js'

test('five introductions switch all selected content together and confirm only enters before', () => {
  const catalog = stories.map(story => ({ ...story, enabled: true }))
  const experience = createExperience({ catalog })
  experience.startExperience()
  for (const story of catalog) {
    assert.equal(experience.selectStory(story.id), true)
    assert.equal(experience.selectedStory.value, story)
    assert.equal(experience.selectedStory.value.studentLabel, `${story.studentName}｜${story.studentYear}`)
    assert.equal(experience.state.currentStep, 'story-intro')
    assert.equal(experience.reselectStory(), true)
    assert.equal(experience.selectedStory.value, undefined)
  }
  experience.selectStory('foreign-languages')
  assert.equal(experience.confirmStory(), true)
  assert.equal(experience.state.currentStep, 'before')
  assert.equal(experience.state.videoStatus, 'idle')
  assert.equal(experience.state.videoCompleted, false)
})

test('introduction displays actual duration when delivered and marks script timing as an estimate', () => {
  assert.equal(storyDurationLabel({ durationSeconds: 43.669333, scriptDurationSeconds: 58 }), '故事影片・約 44 秒')
  assert.equal(storyDurationLabel({ durationSeconds: 65 }), '故事影片・約 1 分 5 秒')
  assert.equal(storyDurationLabel({ durationSeconds: 120 }), '故事影片・約 2 分鐘')
  assert.equal(storyDurationLabel({ durationSeconds: null, scriptDurationSeconds: 58 }), '故事影片・約 1 分鐘（估計）')
  assert.equal(storyDurationLabel({ durationSeconds: NaN, scriptDurationSeconds: null }), '故事影片・片長確認中')
})
