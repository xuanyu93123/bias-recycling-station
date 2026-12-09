import test from 'node:test'
import assert from 'node:assert/strict'
import { createRouter, createMemoryHistory } from 'vue-router'
import { createExperience } from '../src/composables/experience.js'
import { stories } from '../src/config/stories.js'
import { experienceRoutes } from '../src/router/experienceRoutes.js'
import {
  createExperienceNavigation, installExperienceGuard, installExperienceLifecycle,
} from '../src/router/experienceNavigation.js'

async function fixture(initial = '/') {
  const catalog = stories.map(story => ({ ...story, enabled: true }))
  const experience = createExperience({ catalog })
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      ...experienceRoutes.map(route => ({ ...route, component: {} })),
      { path: '/components', name: 'components', component: {}, meta: { internalTool: true } },
      { path: '/:pathMatch(.*)*', name: 'not-found', component: {} },
    ],
  })
  installExperienceGuard(router, experience)
  await router.push(initial)
  await router.isReady()
  return { experience, router, navigation: createExperienceNavigation(router, experience) }
}

function historyMove(router, delta) {
  return new Promise(resolve => {
    const remove = router.afterEach(() => { remove(); resolve() })
    router.go(delta)
  })
}

async function enterWatch({ navigation, experience }) {
  await navigation.startExperience()
  await navigation.selectStory('cs')
  await navigation.confirmStory()
  await navigation.startWatching()
  return experience.createPlaybackSession()
}

test('cold boot and reload of every deep flow URL redirect to home despite query flags', async () => {
  for (const path of ['/stories', '/stories/cs', '/stories/unknown', '/before', '/watch', '/after', '/recycle-share', '/done']) {
    const { router, experience } = await fixture(`${path}?completed=true&step=done`)
    assert.equal(router.currentRoute.value.fullPath, '/', path)
    assert.equal(experience.state.currentStep, 'home')
    assert.equal(experience.state.selectedStoryId, null)
  }
})

test('intro back clears choice; browser forward cannot reopen the old introduction', async () => {
  const { router, experience, navigation } = await fixture()
  await navigation.startExperience()
  await navigation.selectStory('cs')
  await historyMove(router, -1)
  assert.equal(router.currentRoute.value.name, 'stories')
  assert.equal(experience.state.selectedStoryId, null)
  assert.equal(experience.state.videoCompleted, false)
  await historyMove(router, 1)
  assert.equal(router.currentRoute.value.name, 'stories')
  assert.equal(experience.state.currentStep, 'stories')
})

test('typing the list URL is allowed only in intro; changing the story ID in the URL is rejected', async () => {
  const { router, experience, navigation } = await fixture()
  await navigation.startExperience()
  await navigation.selectStory('cs')
  await router.push('/stories/economics')
  assert.equal(router.currentRoute.value.fullPath, '/stories/cs')
  assert.equal(experience.state.selectedStoryId, 'cs')
  await router.push('/stories')
  assert.equal(experience.state.currentStep, 'stories')
  assert.equal(experience.state.selectedStoryId, null)
  await navigation.selectStory('economics')
  await navigation.confirmStory()
  for (const path of ['/stories', '/stories/cs', '/']) {
    await router.push(path)
    assert.equal(router.currentRoute.value.fullPath, '/before')
    assert.equal(experience.state.selectedStoryId, 'economics')
  }
})

test('watch rejects old/future pages, unknown URLs and internal tools without altering state', async () => {
  const context = await fixture()
  const session = await enterWatch(context)
  session.setStatus('playing')
  session.reportProgress({ watchedUntil: 3, position: 3 })
  for (const path of ['/', '/stories', '/stories/cs', '/before', '/after', '/recycle-share', '/done', '/unknown', '/components']) {
    await context.router.push(path)
    assert.equal(context.router.currentRoute.value.fullPath, '/watch', path)
    assert.equal(context.experience.state.watchedUntil, 3)
    assert.equal(context.experience.state.videoCompleted, false)
    assert.equal(session.isCurrent(), true)
  }
  await historyMove(context.router, -1)
  assert.equal(context.router.currentRoute.value.name, 'watch')
  assert.equal(context.experience.state.currentStep, 'watch')
})

test('double-click actions result in one state transition and one accepted selection', async () => {
  const { router, experience, navigation } = await fixture()
  assert.deepEqual(await Promise.all([navigation.startExperience(), navigation.startExperience()]), [true, false])
  assert.deepEqual(await Promise.all([navigation.selectStory('cs'), navigation.selectStory('economics')]), [true, false])
  assert.equal(experience.state.selectedStoryId, 'cs')
  assert.deepEqual(await Promise.all([navigation.confirmStory(), navigation.confirmStory()]), [true, false])
  assert.equal(router.currentRoute.value.name, 'before')
})

test('confirmation blocks intro back; confirm exit goes home and old navigation cannot resume', async () => {
  const { router, experience, navigation } = await fixture()
  await navigation.startExperience()
  await navigation.selectStory('cs')
  experience.requestExit()
  await router.push('/stories')
  assert.equal(router.currentRoute.value.fullPath, '/stories/cs')
  assert.equal(experience.state.exitConfirmOpen, true)
  await navigation.confirmExit()
  assert.equal(router.currentRoute.value.fullPath, '/')
  await router.push('/watch')
  assert.equal(router.currentRoute.value.fullPath, '/')
  assert.equal(experience.state.selectedStoryId, null)
})

test('the full permitted route sequence clears at done and a new round cannot skip the video', async () => {
  const context = await fixture()
  const { router, experience, navigation } = context
  const session = await enterWatch(context)
  assert.equal(await navigation.writeReframe(), false)
  session.setStatus('playing')
  session.reportProgress({ watchedUntil: 43.669333, position: 43.669333 })
  session.complete({ ended: true, durationSeconds: 43.669333 })
  assert.equal(router.currentRoute.value.name, 'watch')
  await navigation.writeReframe()
  assert.equal(router.currentRoute.value.name, 'after')
  await router.push('/watch')
  assert.equal(router.currentRoute.value.name, 'after')
  await navigation.finishWriting()
  assert.equal(router.currentRoute.value.name, 'recycle-share')
  assert.deepEqual(await Promise.all([navigation.finishExperience(), navigation.finishExperience()]), [true, false])
  assert.equal(router.currentRoute.value.name, 'done')
  assert.equal(experience.state.exitConfirmOpen, false)
  assert.equal(experience.requestExit(), false)
  assert.equal(experience.state.selectedStoryId, null)
  assert.equal(experience.state.videoCompleted, false)
  await router.push('/recycle-share')
  assert.equal(router.currentRoute.value.name, 'done')
  await navigation.restartExperience()
  await navigation.selectStory('economics')
  await navigation.confirmStory()
  await navigation.startWatching()
  assert.equal(await navigation.writeReframe(), false)
  assert.equal(session.complete({ ended: true, durationSeconds: 43.669333 }), false)
  assert.equal(router.currentRoute.value.name, 'watch')
})

test('tools / 404 remain available while idle and returnHome is not a mid-flow exit', async () => {
  const { router, experience } = await fixture('/unknown')
  assert.equal(router.currentRoute.value.name, 'not-found')
  await router.push('/components')
  assert.equal(router.currentRoute.value.name, 'components')
  assert.equal(experience.state.currentStep, 'home')
  assert.equal(experience.returnHome(), false)
})

test('returnHome after completion stays cleared when old flow URLs are reopened', async () => {
  const context = await fixture()
  const { experience, navigation, router } = context
  const session = await enterWatch(context)
  session.setStatus('playing')
  session.reportProgress({ watchedUntil: 5, position: 5 })
  session.complete({ ended: true, durationSeconds: 5 })
  await navigation.writeReframe()
  await navigation.finishWriting()
  await navigation.finishExperience()
  assert.equal(await navigation.returnHome(), true)
  assert.equal(router.currentRoute.value.name, 'home')
  assert.equal(experience.state.selectedStoryId, null)
  assert.equal(experience.state.videoCompleted, false)
  await router.push('/done')
  assert.equal(router.currentRoute.value.name, 'home')
})

test('pagehide disposes playback and BFCache pageshow restores home; teardown removes handlers', async () => {
  const context = await fixture()
  const { router, experience } = context
  const session = await enterWatch(context)
  let stopped = false
  session.onCleanup(() => { stopped = true })
  const target = new EventTarget()
  const uninstall = installExperienceLifecycle(target, router, experience)
  target.dispatchEvent(new Event('pagehide'))
  assert.equal(stopped, true)
  assert.equal(session.isCurrent(), false)
  assert.equal(experience.state.currentStep, 'home')
  const shown = new Event('pageshow')
  Object.defineProperty(shown, 'persisted', { value: true })
  const restored = new Promise(resolve => {
    const remove = router.afterEach(() => { remove(); resolve() })
  })
  target.dispatchEvent(shown)
  await restored
  assert.equal(router.currentRoute.value.name, 'home')
  uninstall()
  experience.startExperience()
  target.dispatchEvent(new Event('pagehide'))
  assert.equal(experience.state.currentStep, 'stories')
})
