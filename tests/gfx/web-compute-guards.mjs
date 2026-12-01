// The wasm32 compute twin check's host (docs/security/gfx.md): runs `<dir>/main.wasm`, built from
// tests/gfx/web-compute-guards.ts for wasm32 with `--host std/gpu/web.ts`,
// and prints one JSON line. The device, shader and buffer calls go to
// runtime/page-gpu.mjs's host over a fake device. The compute and readback
// calls go to stand-ins that record what std/gpu passed and refuse nothing,
// since nish/page/gpu refuses the same values itself: a guard std/gpu drops
// shows as a value the record holds and as an Ok where the program wanted an
// Err. tests/gfx/checks/web.js reads the line.
import fs from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"
import { createGpuHost } from "../../runtime/page-gpu.mjs"

const dir = process.argv[2]
const record = { entries: [], groups: [], bindings: [], sets: [], dispatches: [], reads: [], takes: [] }
const made = () => ({ destroy: () => undefined, createView: () => ({}), getBindGroupLayout: () => ({}) })
const device = {
  destroy: () => undefined,
  lost: new Promise(() => undefined),
  addEventListener: () => undefined,
  queue: { writeBuffer: () => undefined, writeTexture: () => undefined, submit: () => undefined },
  createBuffer: made,
  createShaderModule: made,
  createCommandEncoder: () => ({ finish: () => ({}) }),
}
const canvas = {
  width: 0,
  height: 0,
  getContext: () => ({ configure: () => undefined, getCurrentTexture: () => ({ createView: () => ({}) }) }),
}
const page = createGpuHost({ gpu: { getPreferredCanvasFormat: () => "rgba8unorm" }, adapter: {}, device, canvas })
// The stand-ins' handles: any value above 0 that std/gpu only passes back.
const PIPELINE = 1
const GROUP = 2
const PASS = 3
const host = {
  ...page.host,
  gpuComputePipelineCreate: (_d, _s, entry) => {
    record.entries.push(entry)
    return PIPELINE
  },
  gpuComputePipelineRelease: () => undefined,
  gpuComputeBindGroupCreate: (_d, _p, index) => {
    record.groups.push(index)
    return GROUP
  },
  gpuBindGroupBuffer: (_g, binding) => {
    record.bindings.push(binding)
    return 0
  },
  gpuBindGroupRelease: () => undefined,
  gpuComputePassBegin: () => PASS,
  gpuComputePassSetPipeline: () => undefined,
  gpuComputePassSetBindGroup: (_p, index) => {
    record.sets.push(index)
  },
  gpuComputePassDispatch: (_p, x, y, z) => {
    record.dispatches.push([x, y, z])
  },
  gpuComputePassEnd: () => undefined,
  gpuBufferRead: (_d, _b, offset, n) => {
    record.reads.push([offset, n])
    return 0
  },
  gpuReadTake: (_at, _n2, n) => {
    record.takes.push(n)
    return 0
  },
}
let result = null
try {
  const { loadSync } = await import(pathToFileURL(path.join(dir, "main.mjs")).href)
  result = loadSync(fs.readFileSync(path.join(dir, "main.wasm")), { host }).run()
} catch (error) {
  result = String(error)
}
const errors = page.errors.entries.map((e) => e.message)
process.stdout.write(`${JSON.stringify({ result, ...record, errors })}\n`)
