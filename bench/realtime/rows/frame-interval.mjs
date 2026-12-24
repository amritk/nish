// The injected work stands for a page's own: a chat box, a framework's update. It
// runs in an animation frame of the page, whichever thread the loop is on, so a
// loop that has left the page's thread stops waiting for it.
import { percentile } from "../reading.mjs"
import { layouts, LOOKED, openScene } from "../scene.mjs"

const WORK_MS = 4

/** Keeps the page's thread busy for `ms` in every animation frame from now on. */
const injectWork = (ms) => {
  const work = () => {
    const until = performance.now() + ms
    while (performance.now() < until) {
      // Busy on purpose.
    }
    requestAnimationFrame(work)
  }
  requestAnimationFrame(work)
}

export const rows = [
  {
    id: "frame-interval",
    name: "Frame interval under page work",
    group: "latency",
    stage: "S9",
    timing: "time between submits with 4 ms of work injected on the page's thread each frame, 640x360",
    metrics: {
      p99: { unit: "ms", budget: 44 },
      idle: { unit: "ms", budget: null, budgetFrom: "the layout race" },
    },
    candidates: layouts,
    measure: async ({ candidate, openPage, quick }) => {
      const { page, counts, nextFrames, notMeasured } = await openScene(openPage, { candidate, ...LOOKED })
      if (notMeasured !== undefined) {
        return { notMeasured }
      }
      await nextFrames(quick ? 5 : 100)
      const drawn = () => page.evaluate(() => window.nishRealtimeSubmits.length)
      const idleFrom = await drawn()
      await nextFrames(quick ? 20 : 500)
      const idleTo = await drawn()
      await page.evaluate(injectWork, WORK_MS)
      const from = await drawn()
      await nextFrames(quick ? 20 : 1000)
      await page.evaluate(() => window.scene.stop())
      await counts()
      const submits = await page.evaluate(() => window.nishRealtimeSubmits)
      const between = (first, last) =>
        submits.slice(first + 1, last).map(({ at }, i) => at - submits[first + i].at)
      const intervals = between(from)
      return {
        values: { p99: percentile(intervals, 0.99), idle: percentile(between(idleFrom, idleTo), 0.99) },
        note: `${intervals.length} intervals, ${percentile(intervals, 0.5).toFixed(1)} ms at p50`,
      }
    },
  },
]
