// Rows that answer with a good number while their page goes wrong. The harness
// must fail each one: a frame that throws early is a very quick frame.
import path from "node:path"
import { fileURLToPath } from "node:url"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")

const row = (id, name, search = id) => ({
  id,
  name,
  group: "page",
  stage: "S2",
  timing: "a fixed answer",
  metrics: { time: { unit: "ms", budget: 5 } },
  measure: async ({ openPage }) => {
    const { page } = await openPage({ path: `/page.html?${search}`, root })
    await page.waitForFunction(() => globalThis.ready === true, null, { timeout: 20_000 })
    // A worker starts in its own time, and says nothing when it fails.
    await page.waitForTimeout(500)
    return { values: { time: 1 } }
  },
})

export const rows = [
  row("fine", "Fine"),
  row("frame", "Frame"),
  row("worker", "Worker", "worker=worker.mjs"),
  row("unparsable", "Unparsable", "worker=unparsable.js"),
  row("no-export", "No such export", "worker=no-such-export.mjs"),
  row("bad-import", "Bad import", "worker=imports-unparsable.mjs"),
  row("nested", "Nested", "worker=nested.mjs"),
  row("logged", "Logged"),
  row("gpu", "Refused buffer"),
  row("missing", "Missing"),
]
