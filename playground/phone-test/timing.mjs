// What the report says of times: how a held Backspace came, and how evenly the
// text moved. Like the tally, it keeps times and counts and never what was typed.

/** The longest pause inside one hold. A key held on a phone waits up to half a second before it repeats. */
const PAUSE_MS = 600
/**
 * A text that stands still this long under a finger is a finger that rests; for
 * less, nothing tells the two apart. A frame counts as at most `FRAME_MS` of it,
 * or a page that is stuck for one long frame would pass for a finger that rests.
 */
const REST_MS = 150
const FRAME_MS = 50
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

const startRun = () => ({ deletions: 0, characters: 0, most: 0, named: 0, changed: 0, wait: null, ms: 0, gaps: [] })

const middle = (gaps) => (gaps.length > 0 ? gaps.slice().sort((a, b) => a - b)[gaps.length >> 1] : 0)

/**
 * Watches the deletions in a `<textarea>` and keeps the longest run of them.
 * Attached before anything that writes to the box when it is told of an input,
 * so that such a write counts as the page's and not as the keyboard's.
 *
 * Only a `keydown` carries the time the browser got the key. An `input` carries
 * the time the page was told, which on a page that is behind is too late to show it.
 */
export const watchBackspace = (box, clock = () => performance.now()) => {
  let longest = startRun()
  let run = startRun()
  // What the box held after the last event, and how much before this one.
  let held = box.value
  let length = held.length
  let last = Number.NEGATIVE_INFINITY
  // The key since the last input: whether it had a name, when it came and how long it waited.
  let key = null
  // How long after its key the page was told of an input, by the last that had one.
  let late = 0
  // Whether the page has written to the box since the last input.
  let changed = false
  const before = (event) => {
    if (box.value !== held) {
      held = box.value
      changed = true
    }
    length = box.value.length
    if (event.type === "keydown") {
      key = { named: event.key === "Backspace", at: event.timeStamp, wait: clock() - event.timeStamp }
    }
  }
  box.addEventListener("keydown", before)
  box.addEventListener("beforeinput", before)
  box.addEventListener("input", (event) => {
    const taken = length - box.value.length
    held = box.value
    length = held.length
    const [by, byPage] = [key, changed]
    key = null
    changed = false
    if (taken <= 0) {
      last = Number.NEGATIVE_INFINITY
      return
    }
    // A key can bring more than one input, each as late as the key's first was.
    if (by !== null) {
      late = event.timeStamp - by.at
    }
    const at = event.timeStamp - late
    const gap = Math.max(0, at - last)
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
    last = at
    run.deletions++
    run.characters += taken
    run.most = Math.max(run.most, taken)
    if (by !== null) {
      run.named += by.named ? 1 : 0
      run.wait = Math.max(run.wait ?? 0, by.wait)
    }
    if (run.deletions > longest.deletions) {
      longest = run
    }
  })
  return {
    /** Told by whatever moves the box's cursor for the page: a keyboard moves it too, so it cannot be seen here. */
    pointed: () => {
      changed = true
    },
    lines: () => {
      const { deletions, characters, most, named, changed: byPage, wait, ms, gaps } = longest
      const half = gaps.length >> 1
      return Object.entries({
        deletions,
        "characters taken": characters,
        "most characters at once": most,
        "ms in all": ms,
        "ms between two at first": middle(gaps.slice(0, half)),
        "ms between two at last": middle(gaps.slice(half)),
        "with a key named Backspace": named,
        "changes to the box by the page": byPage,
        "longest wait for the page in ms": wait,
      }).map(([what, count]) => `  ${what}: ${count === null ? "not known" : Math.round(count)}`)
    },
  }
}

/**
 * Times the moves of a text scrolled by touch, each from the move before it: a
 * text that moves on only some of the frames shows as slower than the frames are.
 */
export const watchFrames = () => {
  const times = startTimes()
  let stops = 0
  let slowest = 0
  let last = 0
  let place = 0
  // When the text last moved in this scroll, or null.
  let moved = null
  let coasting = false
  // How long the text has stood still, by frames that each count for so much at most.
  let rested = 0
  return {
    /** Given at each frame its time, where the text is, and `scrolling` of main.ts. */
    see: (now, at, scrolling) => {
      // The last move of a coast comes with the end of the scrolling.
      if (last > 0 && (scrolling !== 0 || moved !== null)) {
        slowest = Math.max(slowest, now - last)
        rested += Math.min(now - last, FRAME_MS)
        if (at !== place) {
          if (!coasting && moved !== null && rested > REST_MS) {
            stops++
          } else {
            times.add(now - (moved ?? last))
          }
          moved = now
          rested = 0
        }
      }
      if (scrolling === 0) {
        moved = null
      }
      coasting = scrolling === 2
      last = now
      place = at
    },
    /** `skipped` is the runner's count of turns that drew nothing, the last pictures not being on the screen yet. */
    lines: (skipped) => [
      `  moves: ${times.total()}`,
      `  ms from one to the next for half of them: ${times.within(0.5)}`,
      `  ms for all but a twentieth: ${times.within(0.95)}`,
      `  ms for the longest: ${times.within(1)}`,
      `  ms for the longest frame: ${Math.round(slowest)}`,
      `  stops with the finger down: ${stops}`,
      `  turns skipped while the screen was behind: ${skipped}`,
    ],
  }
}
