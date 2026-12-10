import test from 'node:test'
import assert from 'node:assert/strict'
import { createMemoryHistory, createRouter } from 'vue-router'
import { createExperience } from '../src/composables/experience.js'
import { stories } from '../src/config/stories.js'
import { experienceRoutes } from '../src/router/experienceRoutes.js'
import { createExperienceNavigation, installExperienceGuard } from '../src/router/experienceNavigation.js'

test('all five enabled stories occupy equally sized random intervals, including both edges', () => {
  const catalog = stories.map(story => ({ ...story, enabled: true }))
  for (let index = 0; index < 5; index++) {
    for (const offset of [0, 0.5, 0.999999]) {
      const experience = createExperience({ catalog, random: () => (index + offset) / 5 })
      experience.startExperience()
      assert.equal(experience.selectRandomStory(), true)
      assert.equal(experience.state.selectedStoryId, stories[index].id)
      assert.equal(experience.state.currentStep, 'story-intro')
      assert.equal(experience.state.videoCompleted, false)
    }
  }
})

test('only enabled stories are candidates and empty / invalid random values do not change the step', () => {
  const catalog = stories.map((story, index) => ({ ...story, enabled: index === 1 || index === 4 }))
  for (const [sample, expected] of [[0, 'economics'], [0.499999, 'economics'], [0.5, 'foreign-languages'], [0.999999, 'foreign-languages']]) {
    const experience = createExperience({ catalog, random: () => sample })
    experience.startExperience()
    assert.equal(experience.availableStories.value.length, 2)
    experience.selectRandomStory()
    assert.equal(experience.state.selectedStoryId, expected)
  }
  for (const sample of [NaN, Infinity, -0.1, 1]) {
    const experience = createExperience({ catalog, random: () => sample })
    experience.startExperience()
    assert.equal(experience.selectRandomStory(), false)
    assert.equal(experience.state.currentStep, 'stories')
    assert.equal(experience.state.selectedStoryId, null)
  }
  const empty = createExperience({ catalog: [], random: () => { throw new Error('must not sample empty catalog') } })
  empty.startExperience()
  assert.equal(empty.selectRandomStory(), false)
})

test('random selection obeys the same navigation and duplicate / dialog guards as direct selection', async () => {
  let draws = 0
  const experience = createExperience({
    catalog: stories.map(story => ({ ...story, enabled: true })),
    random: () => { draws++; return 0.7 },
  })
  const router = createRouter({ history: createMemoryHistory(), routes: experienceRoutes.map(route => ({ ...route, component: {} })) })
  installExperienceGuard(router, experience)
  const navigation = createExperienceNavigation(router, experience)
  await router.push('/')
  assert.equal(await navigation.selectRandomStory(), false)
  await navigation.startExperience()
  experience.requestExit()
  assert.equal(await navigation.selectRandomStory(), false)
  experience.cancelExit()
  assert.deepEqual(await Promise.all([navigation.selectRandomStory(), navigation.selectRandomStory()]), [true, false])
  assert.equal(draws, 1)
  assert.equal(router.currentRoute.value.fullPath, '/stories/cs')
  assert.equal(experience.state.currentStep, 'story-intro')
})
