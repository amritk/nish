// What the report says of times: how a held Backspace came, and how evenly the
// text moved. Like the tally, it keeps times and counts and never what was typed.

/** The longest pause inside one hold. A key held on a phone waits up to half a second before it repeats. */
const PAUSE_MS = 600
/** Above this, frames and gaps are counted as this long, so that what is kept has a size. */
const LONGEST_MS = 1000

/** Counts times by the millisecond, and says which one a part of them stays within. */
const startTimes = () => {
  const counts = new Uint32Array(LONGEST_MS + 1)
  let total = 0
  return {
    add: (ms) => {
      counts[Math.max(0, Math.min(LONGEST_MS, Math.round(ms)))]++
      total++
    },
    total: () => total,
    within: (part) => {
      let left = Math.ceil(total * part)
      return counts.findIndex((count) => {
        left -= count
        return left <= 0
      })
    },
  }
}

const startRun = () => ({ deletions: 0, characters: 0, most: 0, named: 0, changed: 0, wait: 0, ms: 0, gaps: [] })

const middle = (gaps) => (gaps.length > 0 ? gaps.slice().sort((a, b) => a - b)[gaps.length >> 1] : 0)

/**
 * Watches the deletions in a `<textarea>` and keeps the longest run of them.
 * Attached before anything that writes to the box when it is told of an input,
 * so that such a write counts as the page's and not as the keyboard's.
 */
export const watchBackspace = (box) => {
  let longest = startRun()
  let run = startRun()
  // What the box held after the last event, and how much before this one.
  let held = box.value
  let length = held.length
  let last = Number.NEGATIVE_INFINITY
  let named = false
  // Whether the page has written to the box since the last input.
  let changed = false
  const before = (event) => {
    if (box.value !== held) {
      held = box.value
      changed = true
    }
    length = box.value.length
    if (event.type === "keydown") {
      named = event.key === "Backspace"
    }
  }
  box.addEventListener("keydown", before)
  box.addEventListener("beforeinput", before)
  box.addEventListener("input", (event) => {
    const taken = length - box.value.length
    held = box.value
    length = held.length
    const [byKey, byPage] = [named, changed]
    named = false
    changed = false
    if (taken <= 0) {
      last = Number.NEGATIVE_INFINITY
      return
    }
    const gap = event.timeStamp - last
    if (gap > PAUSE_MS) {
      run = startRun()
    } else {
      run.ms += gap
      run.changed += byPage ? 1 : 0
      // More of them than anyone holds the key for, and no more memory than that.
      if (run.gaps.length < 2000) {
        run.gaps.push(gap)
      }
    }
    last = event.timeStamp
    run.deletions++
    run.characters += taken
    run.most = Math.max(run.most, taken)
    run.named += byKey ? 1 : 0
    run.wait = Math.max(run.wait, performance.now() - event.timeStamp)
    if (run.deletions > longest.deletions) {
      longest = run
    }
  })
  return {
    lines: () => {
      const { deletions, characters, most, named: byKey, changed: byPage, wait, ms, gaps } = longest
      const half = gaps.length >> 1
      return Object.entries({
        deletions,
        "characters taken": characters,
        "most characters at once": most,
        "ms in all": ms,
        "ms between two at first": middle(gaps.slice(0, half)),
        "ms between two at last": middle(gaps.slice(half)),
        "with a key named Backspace": byKey,
        "changes to the box by the page": byPage,
        "longest wait for the page in ms": wait,
      }).map(([what, count]) => `  ${what}: ${Math.round(count)}`)
    },
  }
}

/** Times the frames in which the text moved, given each frame's time and where the text is. */
export const watchFrames = () => {
  const times = startTimes()
  let last = 0
  let place = 0
  return {
    see: (now, at) => {
      if (at !== place && last > 0) {
        times.add(now - last)
      }
      last = now
      place = at
    },
    /** `skipped` is the runner's count of turns that drew nothing, the last pictures not being on the screen yet. */
    lines: (skipped) => [
      `  frames: ${times.total()}`,
      `  ms for half of them: ${times.within(0.5)}`,
      `  ms for all but a twentieth: ${times.within(0.95)}`,
      `  ms for the longest: ${times.within(1)}`,
      `  turns skipped while the screen was behind: ${skipped}`,
    ],
  }
}
