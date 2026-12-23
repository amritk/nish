// Rows that open a real page. The software adapter is allowed by the first two,
// because they check that the timer reaches the thread that draws, and not the
// time it reads.
import path from "node:path"
import { fileURLToPath } from "node:url"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")

const base = { stage: "S2", timing: "three clears of a small texture" }
const gpu = { ...base, group: "gpu", needsGpu: true, metrics: { submits: { unit: "submits", budget: 3 } } }

const timed =
  (page) =>
  async ({ openPage }) => {
    const { gpuTime } = await openPage({ path: page, root })
    const { ns } = await gpuTime(3, { allowSoftware: true, timeout: 20_000 })
    return { values: { submits: ns.filter((each) => each >= 0).length } }
  }

export const rows = [
  { ...gpu, id: "page", name: "Page", measure: timed("/page.html") },
  { ...gpu, id: "worker", name: "Worker", measure: timed("/page.html?worker") },
  {
    ...gpu,
    id: "software",
    name: "Software",
    measure: async ({ openPage }) => {
      const { gpuTime } = await openPage({ path: "/page.html", root })
      return gpuTime(3)
    },
  },
  {
    ...base,
    id: "isolated",
    name: "Isolated",
    group: "page",
    metrics: { files: { unit: "files", budget: 2 } },
    measure: async ({ openPage }) => {
      const { page, served } = await openPage({ path: "/page.html", root })
      await page.waitForFunction(() => globalThis.isolated === true, null, { timeout: 20_000 })
      return { values: { files: served.filter(({ path: name }) => name !== "/favicon.ico").length } }
    },
  },
]
