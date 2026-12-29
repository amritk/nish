// openPage's gpuTime() answers notMeasured without a GPU that has timestamps, and
// the adapter's name with them: pass that name on as the note.
import { percentile } from "../reading.mjs"
import { commits, openScene } from "../scene.mjs"

export const rows = [
  {
    id: "gpu-time",
    name: "GPU time a frame",
    group: "gpu",
    stage: "S5",
    timing: "the sum of the passes of one submit, from timestamp queries, on the GPU the note names",
    needsGpu: true,
    metrics: { frame: { unit: "ms", budget: null, budgetFrom: "recorded, no budget" } },
    candidates: commits,
    measure: async ({ openPage, candidate }) => {
      const { gpuTime, notMeasured } = await openScene(openPage, { candidate })
      if (notMeasured !== undefined) {
        return { notMeasured }
      }
      const read = await gpuTime(500)
      if (read.notMeasured !== undefined) {
        return read
      }
      return { values: { frame: percentile(read.ns, 0.5) / 1e6 }, note: read.adapter }
    },
  },
]
