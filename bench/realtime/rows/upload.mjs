// Races the ways a frame's instances can reach the GPU, on a page that does
// nothing else: queue.writeBuffer against a ring of mapped buffers, each with
// the 32 bytes of eight floats an instance and with 16 packed ones. What packing
// costs the module that writes them is not in it, so the two 16-byte figures are
// the most that packing could save.
import { mkdirSync, writeFileSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { hasPlaywright } from "../page.mjs"
import { percentile } from "../reading.mjs"

const repository = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..")

/** The most that the scene in scene.ts has in view. */
const INSTANCES = 1150
/** The frames of a block: an upload is too near the clock's 5 µs step to time alone. */
const FRAMES = 20

const CANDIDATES = {
  "writeBuffer, 32 B": { ring: false, bytes: 32 * INSTANCES },
  "ring, 32 B": { ring: true, bytes: 32 * INSTANCES },
  "writeBuffer, 16 B": { ring: false, bytes: 16 * INSTANCES },
  "ring, 16 B": { ring: true, bytes: 16 * INSTANCES },
}

/** Runs in the page, as text: the microseconds an upload took, a figure a block. */
const race = async ({ ring, bytes, frames, blocks }) => {
  const adapter = await navigator.gpu.requestAdapter()
  const device = await adapter.requestDevice()
  const { queue } = device
  const memory = new WebAssembly.Memory({ initial: 16 })
  const source = new Uint8Array(memory.buffer, 1024, bytes)
  const target = device.createBuffer({ size: bytes, usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST })
  const staged = () =>
    device.createBuffer({
      size: bytes,
      usage: GPUBufferUsage.MAP_WRITE | GPUBufferUsage.COPY_SRC,
      mappedAtCreation: true,
    })
  const mapped = ring ? [staged(), staged(), staged()] : []
  const upload = () => {
    const encoder = device.createCommandEncoder()
    if (!ring) {
      queue.writeBuffer(target, 0, memory.buffer, 1024, bytes)
      queue.submit([encoder.finish()])
      return
    }
    // A ring that runs dry grows, as one in the runtime would have to.
    const from = mapped.pop() ?? staged()
    new Uint8Array(from.getMappedRange()).set(source)
    from.unmap()
    encoder.copyBufferToBuffer(from, 0, target, 0, bytes)
    queue.submit([encoder.finish()])
    from.mapAsync(GPUMapMode.WRITE).then(() => mapped.push(from))
  }
  const times = []
  for (let block = 0; block < blocks; block++) {
    let spent = 0
    for (let frame = 0; frame < frames; frame++) {
      await new Promise(requestAnimationFrame)
      source[frame] = block
      const from = performance.now()
      upload()
      spent += performance.now() - from
    }
    times.push((spent * 1000) / frames)
  }
  return times
}

export const rows = [
  {
    id: "upload",
    name: "Uploading a frame's instances",
    group: "frame",
    stage: "S6",
    timing: `the thread's time to upload ${INSTANCES} instances and submit, in blocks of ${FRAMES} frames`,
    metrics: { frame: { unit: "µs", budget: null, budgetFrom: "recorded, no budget: it races the paths" } },
    candidates: Object.keys(CANDIDATES),
    measure: async ({ openPage, candidate, quick }) => {
      if (!hasPlaywright()) {
        return { notMeasured: "Playwright is not installed" }
      }
      const folder = path.join(repository, "build", "realtime-upload")
      mkdirSync(folder, { recursive: true })
      writeFileSync(path.join(folder, "index.html"), "<!doctype html><title>upload</title>")
      const { page } = await openPage({ path: "/build/realtime-upload/index.html" })
      const given = { ...CANDIDATES[candidate], frames: FRAMES, blocks: quick ? 5 : 100 }
      return { values: { frame: percentile(await page.evaluate(race, given), 0.5) } }
    },
  },
]
