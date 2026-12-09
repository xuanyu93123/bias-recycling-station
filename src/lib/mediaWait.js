/** One uninterrupted foreground wait; callers enable it only for loading/buffering. */
export function createMediaWait({ onTimeout, schedule = setTimeout, cancel = clearTimeout, timeoutMs = 20_000 }) {
  let active = false
  let timer = null
  function clear() { if (timer !== null) cancel(timer); timer = null }
  function arm() {
    clear()
    timer = schedule(() => {
      timer = null
      if (!active) return
      active = false
      onTimeout()
    }, timeoutMs)
    timer?.unref?.()
  }
  return Object.freeze({
    setActive(value) {
      if (value === active) return
      active = value
      if (active) arm()
      else clear()
    },
    progress() { if (active) arm() },
    dispose() { active = false; clear() },
  })
}
