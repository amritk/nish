// loop-thread.mjs's reading, on the scene the size of a real game's.
import { openBig } from "../big.mjs"
import { percentile } from "../reading.mjs"
import { commits } from "../scene.mjs"

export const rows = [
  {
    id: "big-loop-thread",
    name: "Big scene: loop-thread time a frame",
    group: "big",
    stage: "WP114 S6",
    // 2,000 frames at 1920x1080 take minutes when the browser draws in software.
    deadline: 1_200_000,
    timing: "time inside the animation-frame callback, 1920x1080, 4 samples",
    metrics: {
      p50: { unit: "ms", budget: 1.5 },
      p99: { unit: "ms", budget: 4 },
    },
    candidates: commits,
    measure: async ({ openPage, candidate, quick }) => {
      const { page, counts, nextFrames, notMeasured } = await openBig(openPage, { candidate })
      if (notMeasured !== undefined) {
        return { notMeasured }
      }
      // Not the frames before this: the engine was still compiling.
      const times = await nextFrames(quick ? 5 : 2000)
      await page.evaluate(() => window.scene.stop())
      return {
        values: { p50: percentile(times, 0.5), p99: percentile(times, 0.99) },
        note: await counts(),
      }
    },
  },
]
