// Budgeted for the scene in scene.ts as it stands: it is not to be shrunk.
import { percentile } from "../reading.mjs"
import { commits, openScene } from "../scene.mjs"

/** The frames of a block: 40 µs is too near the clock's 5 µs step to time alone. */
const FRAMES = 100

/** Whether the scene culls with its plain loop and not with `nish:simd`. */
const PLAIN = process.env.NISH_BENCH_CULL === "plain"

export const rows = [
  {
    id: "draw-data",
    name: "Building a frame's draw data",
    group: "frame",
    stage: "S3",
    timing: "culling the scene and writing its instances, in blocks of 100 frames",
    metrics: { frame: { unit: "µs", budget: 40 } },
    candidates: commits,
    measure: async ({ openPage, candidate, quick }) => {
      const { page, notMeasured } = await openScene(openPage, { candidate })
      if (notMeasured !== undefined) {
        return { notMeasured }
      }
      const blocks = await page.evaluate(
        ({ frames, count, plain }) => {
          window.scene.stop()
          const { drawData, plainCull } = window.scene.module
          if (plain) {
            // An older checkout has no such export: it has only the plain loop.
            plainCull?.()
          }
          return Array.from({ length: count }, () => {
            const from = performance.now()
            drawData(frames)
            return ((performance.now() - from) * 1000) / frames
          })
        },
        { frames: FRAMES, count: quick ? 1 : 200, plain: PLAIN }
      )
      return { values: { frame: percentile(blocks, 0.5) } }
    },
  },
]
