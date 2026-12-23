// Whichever thread the loop runs on, so the row holds when S7 moves it to a worker.
import { percentile } from "../reading.mjs"
import { openScene } from "../scene.mjs"

export const rows = [
  {
    id: "loop-thread",
    name: "Loop-thread time a frame",
    group: "frame",
    stage: "S3 to S5",
    // 2,000 frames at 1920x1080 take minutes when the browser draws in software.
    deadline: 600_000,
    timing: "time inside the animation-frame callback, 1920x1080, 4 samples",
    metrics: {
      p50: { unit: "ms", budget: 0.23 },
      p99: { unit: "ms", budget: 1.2 },
    },
    measure: async ({ openPage, quick }) => {
      const { page, counts, notMeasured } = await openScene(openPage)
      if (notMeasured !== undefined) {
        return { notMeasured }
      }
      const frames = quick ? 50 : 2000
      // Not the frames before the page was waited for: the engine was still compiling.
      await page.evaluate(() => {
        window.times.length = 0
      })
      await page.waitForFunction((wanted) => window.times.length >= wanted, frames, { timeout: 0 })
      const times = await page.evaluate((wanted) => {
        window.scene.stop()
        return window.times.slice(0, wanted)
      }, frames)
      const { draws } = await counts()
      return {
        values: { p50: percentile(times, 0.5), p99: percentile(times, 0.99) },
        note: `${draws} draws a frame, at 1 sample until S5`,
      }
    },
  },
]
