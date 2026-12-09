const rangeTolerance = 0.05
const sampleTolerance = 0.25

/** Native ranges join only to an already verified prefix (initially zero); buffered/seekable are not viewing evidence. */
export function continuousPlayedUntil(ranges, verifiedPrefix = 0) {
  let until = verifiedPrefix
  for (const [start, end] of ranges) {
    if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || end < start) break
    if (start > until + rangeTolerance) break
    until = Math.max(until, end)
  }
  return until
}

/** A foreground, normal-speed sample must agree with both actual played ranges and media movement. */
export function createWatchProgress(initial = 0) {
  let watchedUntil = initial
  let anchor = null
  const correction = () => { anchor = null; return { watchedUntil, correctTo: watchedUntil } }
  return Object.freeze({
    get watchedUntil() { return watchedUntil },
    stop() { anchor = null },
    begin(position, at) {
      if (!Number.isFinite(position) || position < 0 || !Number.isFinite(at)
        || position > watchedUntil + sampleTolerance) return correction()
      anchor = { position: Math.min(position, watchedUntil), at }
      return { watchedUntil, correctTo: null }
    },
    observe({ position, at, ranges }) {
      if (!anchor || !Number.isFinite(position) || position < 0 || !Number.isFinite(at) || at < anchor.at) return correction()
      const elapsed = (at - anchor.at) / 1000
      if (position - anchor.position > elapsed + sampleTolerance) return correction()
      // load() clears native played ranges. Only a previously verified prefix may bridge that reset.
      const playedUntil = continuousPlayedUntil(ranges, initial)
      if (position > watchedUntil + rangeTolerance && position > playedUntil + rangeTolerance) return correction()
      watchedUntil = Math.max(watchedUntil, Math.min(position, playedUntil))
      anchor = { position, at }
      return { watchedUntil, correctTo: null }
    },
  })
}
