import { watch } from 'vue'

/** Include the pre-dialog snapshot so pausing can flush progress before the store gate closes. */
export function bindPlaybackExit(experience, controller) {
  return watch(
    () => experience.state.videoStatusBeforeExit !== null || experience.state.exitConfirmOpen,
    value => controller.setBlocked(value),
    { flush: 'sync', immediate: true },
  )
}
