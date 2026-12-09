export function experienceLocation(experience) {
  const { currentStep, selectedStoryId } = experience.state
  return currentStep === 'story-intro'
    ? { name: currentStep, params: { id: selectedStoryId } }
    : { name: currentStep }
}

export function installExperienceGuard(router, experience) {
  return router.beforeEach(to => {
    const { currentStep, selectedStoryId } = experience.state
    // 內部工具與 404 僅供未開始的首頁狀態使用，不成為體驗中途逃離的入口。
    if (currentStep === 'home' && (to.meta.internalTool || to.name === 'not-found')) return true
    if (currentStep === 'story-intro' && to.name === 'stories' && experience.reselectStory()) return true
    if (to.name === currentStep && (currentStep !== 'story-intro' || to.params.id === selectedStoryId)) return true
    return { ...experienceLocation(experience), replace: true }
  })
}

/** 狀態轉移同步完成，再導航；同一按鈕連點會因步驟已改變而被拒絕。 */
export function createExperienceNavigation(router, experience) {
  const navigate = (action, method = 'replace') => async (...args) => {
    if (!experience[action](...args)) return false
    await router[method](experienceLocation(experience))
    return true
  }
  return Object.freeze({
    startExperience: navigate('startExperience', 'push'),
    selectStory: navigate('selectStory', 'push'),
    selectRandomStory: navigate('selectRandomStory', 'push'),
    reselectStory: navigate('reselectStory'),
    confirmStory: navigate('confirmStory'),
    startWatching: navigate('startWatching'),
    writeReframe: navigate('writeReframe'),
    finishWriting: navigate('finishWriting'),
    finishExperience: navigate('finishExperience'),
    restartExperience: navigate('restartExperience'),
    returnHome: navigate('returnHome'),
    confirmExit: navigate('confirmExit'),
  })
}

/** pagehide 清理資源；從 BFCache 還原也回首頁，避免還原舊進度。 */
export function installExperienceLifecycle(target, router, experience) {
  const leave = () => experience.resetExperience()
  const restore = event => {
    if (!event.persisted) return
    experience.resetExperience()
    void router.replace({ name: 'home' })
  }
  target.addEventListener('pagehide', leave)
  target.addEventListener('pageshow', restore)
  return () => {
    target.removeEventListener('pagehide', leave)
    target.removeEventListener('pageshow', restore)
  }
}
