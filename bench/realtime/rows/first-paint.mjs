// openPage's `served` lists what the server answered. Weigh each file up to the
// first frame twice: gzipped as it was served, which is what a visitor waits for
// and what the budget is on, and gzipped with its comments stripped. The builds in
// this repository copy the runtime's page files as they are, so their comments are
// part of the download.
import { readFileSync } from "node:fs"
import { gzipSync } from "node:zlib"
import { commits, openScene } from "../scene.mjs"

const zipped = (bytes) => gzipSync(bytes, { level: 9 }).length / 1000

/** A script printed again without its comments; any other file as it is. */
const stripped = (file, ts) => {
  const bytes = readFileSync(file)
  if (!file.endsWith(".mjs")) {
    return bytes
  }
  const compilerOptions = { removeComments: true, target: "esnext", module: "esnext" }
  return ts.transpileModule(bytes.toString(), { compilerOptions }).outputText
}

export const rows = [
  {
    id: "first-paint",
    name: "First-paint download",
    group: "start",
    stage: "S5",
    timing: "gzipped bytes the page downloads before its first frame, as served and with comments stripped",
    metrics: {
      download: { unit: "kB", budget: 100 },
      stripped: { unit: "kB", budget: null, budgetFrom: "recorded, no budget" },
    },
    candidates: commits,
    measure: async ({ openPage, candidate }) => {
      const { served, notMeasured } = await openScene(openPage, { candidate })
      if (notMeasured !== undefined) {
        return { notMeasured }
      }
      // Loaded here, as run.mjs imports every row whichever it was asked for.
      const { default: ts } = await import("typescript")
      const files = served.map(({ file }) => file)
      return {
        values: {
          download: files.reduce((sum, file) => sum + zipped(readFileSync(file)), 0),
          stripped: files.reduce((sum, file) => sum + zipped(stripped(file, ts)), 0),
        },
        note: files.map((file) => file.slice(file.lastIndexOf("/") + 1)).join(", "),
      }
    },
  },
]
