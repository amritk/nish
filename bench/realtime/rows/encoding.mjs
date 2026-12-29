// The part of the loop-thread row that S6's recorded passes can remove.
import { percentile } from "../reading.mjs"
import { commits, openScene } from "../scene.mjs"

/**
 * The replay does the same work at any size, and on a software adapter the
 * threads that fill the pixels are on the cores that the row is timed on.
 */
const SMALL = { width: 192, height: 108 }

export const rows = [
  {
    id: "encoding",
    name: "Encoding a frame",
    group: "frame",
    stage: "S5",
    timing: "the part of the loop-thread time spent replaying the recorded frame",
    metrics: { frame: { unit: "µs", budget: 305 } },
    candidates: commits,
    measure: async ({ openPage, candidate, quick }) => {
      const { nextFrames, notMeasured } = await openScene(openPage, {
        candidate,
        viewport: SMALL,
      })
      if (notMeasured !== undefined) {
        return { notMeasured }
      }
      // Not the frames before the engine has compiled the replay.
      await nextFrames(quick ? 1 : 100)
      return { values: { frame: percentile(await nextFrames(quick ? 5 : 200, "replays"), 0.5) * 1000 } }
    },
  },
]
