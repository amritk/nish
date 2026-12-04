// GFX-9's host (docs/security/gfx.md): runs `<dir>/main.wasm`, built from
// tests/gfx/web-guards.ts for wasm32 with `--host std/gpu/web.ts`, over
// runtime/page-gpu.mjs's host and a fake device, and prints one JSON line.
// The page refuses a step outside 1 and 2 on its own, and a first index past
// U32_MAX, which still lets through the 2^32 - 1 a first of -1 arrives as. So
// this host records what std/gpu passes and forwards only a step the page
// takes and a first of 0 to 2^31 - 1 (an i32 std/gpu refused nothing of): a
// guard std/gpu drops shows as a value the record holds and as an Ok where
// the program wanted an Err. tests/gfx/checks/web.js reads the line.
import fs from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"
import { createGpuHost } from "../../runtime/page-gpu.mjs"

const STEP_VERTEX = 1
const STEP_INSTANCE = 2
// The largest first a non-negative i32 is: 2^31 - 1.
const FIRST_MAX = 0x7fffffff

const dir = process.argv[2]
const record = { steps: [], firsts: [] }
const pass = () => ({
  setPipeline: () => undefined,
  setVertexBuffer: () => undefined,
  setIndexBuffer: () => undefined,
  setBindGroup: () => undefined,
  draw: () => undefined,
  drawIndexed: () => undefined,
  end: () => undefined,
})
const made = () => ({ destroy: () => undefined, createView: () => ({}), getBindGroupLayout: () => ({}) })
const device = {
  destroy: () => undefined,
  lost: new Promise(() => undefined),
  addEventListener: () => undefined,
  queue: { writeBuffer: () => undefined, writeTexture: () => undefined, submit: () => undefined },
  createBuffer: made,
  createShaderModule: made,
  createRenderPipeline: made,
  createTexture: made,
  createSampler: made,
  createBindGroup: made,
  createCommandEncoder: () => ({ beginRenderPass: pass, finish: () => ({}) }),
}
const canvas = {
  width: 0,
  height: 0,
  getContext: () => ({ configure: () => undefined, getCurrentTexture: () => ({ createView: () => ({}) }) }),
}
const page = createGpuHost({ gpu: { getPreferredCanvasFormat: () => "rgba8unorm" }, adapter: {}, device, canvas })
const host = { ...page.host }
host.gpuPipelineCreate = (...a) => {
  record.steps.push(a[8])
  const forwarded = [...a]
  forwarded[8] = a[8] === STEP_INSTANCE ? STEP_INSTANCE : STEP_VERTEX
  return page.host.gpuPipelineCreate(...forwarded)
}
host.gpuPassDraw = (p, vertices, instances, firstVertex, firstInstance) => {
  record.firsts.push([firstVertex, firstInstance])
  const take = (first) => (first > FIRST_MAX ? 0 : first)
  return page.host.gpuPassDraw(p, vertices, instances, take(firstVertex), take(firstInstance))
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
