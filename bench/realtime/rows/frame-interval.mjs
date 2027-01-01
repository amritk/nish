// The injected work stands for a page's own: a chat box, a framework's update. It
// runs in an animation frame of the page, whichever thread the loop is on, so a
// loop that has left the page's thread stops waiting for it.
import { percentile } from "../reading.mjs"
import { LOOKED, openScene } from "../scene.mjs"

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
    metrics: { p99: { unit: "ms", budget: 44 } },
    measure: async ({ openPage, quick }) => {
      const { page, counts, nextFrames, notMeasured } = await openScene(openPage, LOOKED)
      if (notMeasured !== undefined) {
        return { notMeasured }
      }
      await nextFrames(quick ? 5 : 100)
      await page.evaluate(injectWork, WORK_MS)
      const from = await page.evaluate(() => window.nishRealtimeSubmits.length)
      await nextFrames(quick ? 20 : 1000)
      await page.evaluate(() => window.scene.stop())
      await counts()
      const submits = await page.evaluate((first) => window.nishRealtimeSubmits.slice(first), from)
      const intervals = submits.slice(1).map(({ at }, i) => at - submits[i].at)
      return {
        values: { p99: percentile(intervals, 0.99) },
        note: `${intervals.length} intervals, ${percentile(intervals, 0.5).toFixed(1)} ms at p50`,
      }
    },
  },
]
