export function storyDurationLabel(story) {
  if (Number.isFinite(story.durationSeconds) && story.durationSeconds > 0) {
    const seconds = Math.ceil(story.durationSeconds)
    const minutes = Math.floor(seconds / 60)
    const remainder = seconds % 60
    const duration = minutes ? `${minutes} 分${remainder ? ` ${remainder} 秒` : '鐘'}` : `${seconds} 秒`
    return `故事影片・約 ${duration}`
  }
  if (Number.isFinite(story.scriptDurationSeconds) && story.scriptDurationSeconds > 0) {
    return `故事影片・約 ${Math.max(1, Math.round(story.scriptDurationSeconds / 60))} 分鐘（估計）`
  }
  return '故事影片・片長確認中'
}
