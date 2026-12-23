// The event's own timestamp, not the time its handler ran: the wait to be handled
// is most of what S7 moves.
//
// The mouse is the browser's own, moved over DevTools, so each event waits its
// turn as a person's does. The lock is stood in for: headless Chromium answers a
// real one by moving its own cursor back to the middle without end, about 35
// events a millisecond, and the row would time that. tests/gfx/input-lock.mjs is
// the run that takes a real lock.
import { percentile } from "../reading.mjs"
import { openScene } from "../scene.mjs"

/** Small, because software drawing at 1920x1080 takes longer than everything this row is about. */
const VIEWPORT = { width: 640, height: 360 }

/** The most the mouse can move by a pixel at a time and stay on the canvas. */
const MOVES = 600

/** Lets the canvas have the lock without the browser, and notes each motion event and the sum so far. */
const standInForLock = () => {
  const canvas = document.getElementById("screen")
  let holder = null
  Object.defineProperty(document, "pointerLockElement", { get: () => holder })
  canvas.requestPointerLock = () => {
    holder = canvas
    document.dispatchEvent(new Event("pointerlockchange"))
    return Promise.resolve()
  }
  window.moves = []
  let sum = 0
  canvas.addEventListener("pointerrawupdate", (event) => {
    if (holder !== null && event.movementX !== 0) {
      sum += event.movementX
      window.moves.push({ at: performance.timeOrigin + event.timeStamp, sum })
    }
  })
}

/** How long each of `moves` waited for a submit whose camera had turned by it. */
const waits = (moves, submits) => {
  let next = 0
  return moves.map(({ at, sum }) => {
    while (next < submits.length && submits[next].value < sum) {
      next++
    }
    if (next === submits.length) {
      throw new Error(`no frame was drawn with the mouse at ${sum}`)
    }
    return submits[next].at - at
  })
}

export const rows = [
  {
    id: "input-to-draw",
    name: "Input to draw",
    group: "latency",
    stage: "S9",
    timing: "a mouse event's timestamp to the submit of the first frame that uses it, 640x360",
    metrics: {
      p50: { unit: "ms", budget: 14 },
      p99: { unit: "ms", budget: 38 },
    },
    measure: async ({ openPage, quick }) => {
      const { page, counts, nextFrames, notMeasured } = await openScene(openPage, {
        submits: "looked",
        viewport: VIEWPORT,
      })
      if (notMeasured !== undefined) {
        return { notMeasured }
      }
      await nextFrames(quick ? 5 : 100)
      await page.evaluate(standInForLock)
      await page.mouse.click(10, 180)
      const sent = []
      const count = quick ? 20 : MOVES
      for (let i = 1; i <= count; i++) {
        // Not awaited: the answer comes after the page has handled the event, and
        // waiting for it would move the mouse in step with the frames.
        sent.push(page.mouse.move(10 + i, 180))
        // 3 to 23 ms, spread evenly, so that an event falls anywhere in a frame.
        await new Promise((resolve) => setTimeout(resolve, 3 + ((i * 0.618034) % 1) * 20))
      }
      await Promise.all(sent)
      await page.waitForFunction(
        (wanted) => (window.nishRealtimeSubmits.at(-1)?.value ?? 0) >= wanted || !window.scene.running,
        count,
        { timeout: 0 }
      )
      await page.evaluate(() => window.scene.stop())
      await counts()
      const { moves, submits } = await page.evaluate(() => ({
        moves: window.moves,
        submits: window.nishRealtimeSubmits,
      }))
      const times = waits(moves, submits)
      return {
        values: { p50: percentile(times, 0.5), p99: percentile(times, 0.99) },
        note: `${times.length} mouse events, with a stand-in for the lock`,
      }
    },
  },
]
