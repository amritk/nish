// Rows that open a real page. Most allow a software adapter, because they check
// what the timer reaches and reports, and not the time it reads.
import path from "node:path"
import { fileURLToPath } from "node:url"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")

const base = { stage: "S2", timing: "three clears of a small texture" }
const gpu = { ...base, group: "gpu", needsGpu: true, metrics: { submits: { unit: "submits", budget: 3 } } }

const anyAdapter = { allowSoftware: true, timeout: 20_000 }

const timed =
  (page) =>
  async ({ openPage }) => {
    const { gpuTime } = await openPage({ path: page, root })
    const { ns } = await gpuTime(3, anyAdapter)
    return { values: { submits: ns.filter((each) => each >= 0).length } }
  }

export const rows = [
  { ...gpu, id: "page", name: "Page", measure: timed("/page.html") },
  { ...gpu, id: "worker", name: "Worker", measure: timed("/page.html?worker") },
  {
    ...gpu,
    id: "software",
    name: "Software",
    candidates: ["swiftshader", "llvmpipe", "Microsoft Basic Render Driver", "fallback"],
    measure: async ({ openPage, candidate }) => {
      const { gpuTime } = await openPage({ path: `/page.html?adapter=${candidate}`, root })
      const { notMeasured } = await gpuTime(3, { timeout: 20_000 })
      return notMeasured === undefined ? { values: { submits: 0 } } : { notMeasured }
    },
  },
  {
    ...gpu,
    id: "own",
    name: "Own timestamps",
    measure: async ({ openPage }) => {
      const { gpuTime } = await openPage({ path: "/page.html?own", root })
      return gpuTime(3, anyAdapter).then(
        () => ({ values: { submits: 0 } }),
        (error) => ({ notMeasured: error.message })
      )
    },
  },
  {
    ...gpu,
    id: "reset",
    name: "Clock reset",
    metrics: { unread: { unit: "submits", budget: 1 } },
    measure: async ({ openPage }) => {
      const { page, gpuTime } = await openPage({ path: "/page.html", root })
      await page.evaluate(() => new BroadcastChannel("nish-realtime-gpu").postMessage({ ns: Number.NaN }))
      await page.waitForFunction(() => globalThis.nishRealtimeGpu.unread > 0, null, { timeout: 5_000 })
      const { unread } = await gpuTime(3, anyAdapter)
      return { values: { unread } }
    },
  },
  {
    ...gpu,
    id: "copies",
    name: "Copies",
    metrics: { querySets: { unit: "sets", budget: 1 } },
    measure: async ({ openPage }) => {
      const { page, gpuTime } = await openPage({ path: "/page.html", root })
      await gpuTime(3, anyAdapter)
      await page.waitForFunction(() => globalThis.said !== undefined, null, { timeout: 20_000 })
      return { values: { querySets: await page.evaluate(() => globalThis.said.querySets) } }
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
      await page.waitForFunction(() => globalThis.said?.isolated === true, null, { timeout: 20_000 })
      const refused = await page.evaluate(() =>
        Promise.all(["/a%", "/%00", "/none"].map(async (url) => (await fetch(url)).status))
      )
      if (refused.some((status) => status !== 404)) {
        throw new Error(`a path that names no file was answered ${refused.join(", ")}`)
      }
      return { values: { files: served.length } }
    },
  },
]
