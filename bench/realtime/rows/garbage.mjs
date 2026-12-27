// Under Node, because a browser does not say what one frame allocated.
import { spawnSync } from "node:child_process"
import { fileURLToPath } from "node:url"
import { buildScene, commits } from "../scene.mjs"

const child = fileURLToPath(new URL("../garbage.mjs", import.meta.url))

export const rows = [
  {
    id: "garbage",
    name: "Garbage a frame",
    group: "frame",
    stage: "S5",
    timing:
      "bytes allocated over 2,000 frames under Node, on a fake device that answers the same objects each call, with collection held off",
    metrics: { frame: { unit: "B", budget: 64 } },
    candidates: commits,
    measure: ({ candidate }) => {
      const { root, folder, notMeasured } = buildScene(candidate)
      if (notMeasured !== undefined) {
        return { notMeasured }
      }
      // A young generation that 2,000 frames do not fill, so nothing is collected.
      const flags = [
        "--expose-gc",
        "--single-threaded",
        "--min-semi-space-size=64",
        "--max-semi-space-size=64",
      ]
      const ran = spawnSync(process.execPath, [...flags, child, root, folder], {
        encoding: "utf8",
        timeout: 50_000,
      })
      if (ran.status !== 0) {
        throw new Error(`garbage.mjs failed: ${ran.error?.message ?? ran.stderr}`)
      }
      return { values: { frame: Number(ran.stdout) } }
    },
  },
]
