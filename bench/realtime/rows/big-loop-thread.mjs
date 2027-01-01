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
    // Half of loop-thread's 2,000 frames: one takes a third of a second where the
    // browser draws in software, and five rounds of 2,000 take two hours.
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
      const times = await nextFrames(quick ? 5 : 1000)
      await page.evaluate(() => window.scene.stop())
      return {
        values: { p50: percentile(times, 0.5), p99: percentile(times, 0.99) },
        note: await counts(),
      }
    },
  },
]
