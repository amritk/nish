// The scene's meshes are about 22 MB, so what is read here says whether they stayed
// in the module after they were sent. Its two memories are counted apart: the
// page sees only the one that holds the storage and what crosses.
import { openBig } from "../big.mjs"
import { commits } from "../scene.mjs"

const MIB = 1024 * 1024
const recorded = "a reading: it shows whether the meshes are on the GPU or in the module"

export const rows = [
  {
    id: "big-memory",
    name: "Big scene: the module's memory",
    group: "big",
    stage: "WP114 S6",
    timing: "the size of the module's two memories once the first frame is drawn, left free to grow",
    metrics: {
      program: { unit: "MiB", budget: null, budgetFrom: recorded },
      page: { unit: "MiB", budget: null, budgetFrom: recorded },
    },
    candidates: commits,
    measure: async ({ openPage, candidate }) => {
      const { page, counts, notMeasured } = await openBig(openPage, { candidate })
      if (notMeasured !== undefined) {
        return { notMeasured }
      }
      const [program, seen] = await page.evaluate(() => {
        const { memory, nish_memory_bytes: bytes } = window.instance.exports
        return [Number(bytes()), memory.buffer.byteLength]
      })
      await counts()
      return { values: { program: program / MIB, page: seen / MIB } }
    },
  },
]
