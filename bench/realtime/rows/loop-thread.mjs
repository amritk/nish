// Whichever thread the loop runs on, so the row holds when S7 moves it to a worker.
import { percentile } from "../reading.mjs"
import { commits, openScene } from "../scene.mjs"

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
    candidates: commits,
    measure: async ({ openPage, candidate, quick }) => {
      const { page, counts, nextFrames, notMeasured } = await openScene(openPage, { candidate })
      if (notMeasured !== undefined) {
        return { notMeasured }
      }
      // Not the frames before this: the engine was still compiling.
      const times = await nextFrames(quick ? 5 : 2000)
      await page.evaluate(() => window.scene.stop())
      const { draws } = await counts()
      return {
        values: { p50: percentile(times, 0.5), p99: percentile(times, 0.99) },
        note: `${draws} draws a frame, at 4 samples`,
      }
    },
  },
]
