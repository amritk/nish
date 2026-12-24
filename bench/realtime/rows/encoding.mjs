// The part of the loop-thread row that S6's recorded passes can remove.
import { percentile } from "../reading.mjs"
import { commits, openScene } from "../scene.mjs"

export const rows = [
  {
    id: "encoding",
    name: "Encoding a frame",
    group: "frame",
    stage: "S5",
    timing: "the part of the loop-thread time spent replaying the recorded frame",
    metrics: { frame: { unit: "µs", budget: 335 } },
    candidates: commits,
    measure: async ({ openPage, candidate, quick }) => {
      const { nextFrames, notMeasured } = await openScene(openPage, candidate, true)
      if (notMeasured !== undefined) {
        return { notMeasured }
      }
      // Not the frames before the engine has compiled the replay.
      await nextFrames(quick ? 1 : 100)
      return { values: { frame: percentile(await nextFrames(quick ? 5 : 200, "replays"), 0.5) * 1000 } }
    },
  },
]
