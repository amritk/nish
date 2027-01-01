// The child process of rows/garbage.mjs and rows/big-garbage.mjs: runs the scene
// of the checkout it is given on a fake device, and prints the bytes one frame
// allocates. What the scene counted goes to stderr, for a row that checks it.
//
//   node --expose-gc --single-threaded --min-semi-space-size=64 \
//        --max-semi-space-size=64 bench/realtime/garbage.mjs <checkout> <scene's folder>
//
// The device answers the same objects on every call, so what is counted is what
// the runtime makes, and not what WebGPU has to hand out new. Frames ahead of the
// count let the engine finish compiling: a compiled frame allocates less.
import { readFileSync } from "node:fs"
import path from "node:path"
import { PerformanceObserver } from "node:perf_hooks"
import { pathToFileURL } from "node:url"
import { getHeapStatistics } from "node:v8"

const WARM = 5000
const FRAMES = 2000

const [root, folder] = process.argv.slice(2)
const at = (name) => pathToFileURL(path.join(root, name)).href
const none = () => undefined

let settle = none
/** What the runtime waits on, settled by hand after the frame. A promise here would be the browser's garbage, not the runtime's. */
const work = Object.fromEntries(
  ["then"].map((name) => [
    name,
    (done) => {
      settle = done
    },
  ])
)
const pass = Object.fromEntries(
  [
    "setPipeline",
    "setBindGroup",
    "setVertexBuffer",
    "setIndexBuffer",
    "setViewport",
    "setScissorRect",
    "draw",
    "drawIndexed",
    "dispatchWorkgroups",
    "end",
  ].map((name) => [name, none])
)
const commands = {}
const encoder = {
  beginRenderPass: () => pass,
  beginComputePass: () => pass,
  copyTextureToTexture: none,
  copyBufferToBuffer: none,
  finish: () => commands,
}
const view = {}
const makeTexture = ({ size, format }) => {
  const [width, height = 1] = Array.isArray(size) ? size : [size.width, size.height]
  return { width, height, format, createView: () => view, destroy: none }
}
const pipeline = { getBindGroupLayout: () => ({}) }
const device = {
  lost: new Promise(none),
  limits: { maxTextureDimension2D: 8192 },
  features: new Set(),
  addEventListener: none,
  removeEventListener: none,
  destroy: none,
  pushErrorScope: none,
  popErrorScope: async () => null,
  createCommandEncoder: () => encoder,
  createTexture: makeTexture,
  createBuffer: ({ size }) => ({
    size,
    destroy: none,
    getMappedRange: () => new ArrayBuffer(size),
    unmap: none,
  }),
  createSampler: () => ({}),
  createShaderModule: () => ({ getCompilationInfo: async () => ({ messages: [] }) }),
  createBindGroupLayout: () => ({}),
  createPipelineLayout: () => ({}),
  createBindGroup: () => ({}),
  createRenderPipeline: () => pipeline,
  createRenderPipelineAsync: async () => pipeline,
  createComputePipelineAsync: async () => pipeline,
  queue: { writeBuffer: none, writeTexture: none, submit: none, onSubmittedWorkDone: () => work },
}
const windowTexture = makeTexture({ size: [1920, 1080], format: "bgra8unorm" })
const context = { configure: none, unconfigure: none, getCurrentTexture: () => windowTexture }
const canvas = {
  width: 1920,
  height: 1080,
  tabIndex: 0,
  style: {},
  getBoundingClientRect: () => ({ left: 0, top: 0, width: 1920, height: 1080 }),
  getContext: () => context,
  addEventListener: none,
  removeEventListener: none,
}
const gpu = {
  requestAdapter: async () => ({
    limits: {},
    features: new Set(),
    info: {},
    requestDevice: async () => device,
  }),
  getPreferredCanvasFormat: () => "bgra8unorm",
}

const wasm = readFileSync(path.join(folder, "main.wasm"))
let frame = none
Object.assign(globalThis, {
  devicePixelRatio: 1,
  fetch: async () => new Response(wasm, { headers: { "content-type": "application/wasm" } }),
  requestAnimationFrame: (callback) => {
    frame = callback
    return 1
  },
  cancelAnimationFrame: none,
})
globalThis.ResizeObserver = class {
  observe = none
  disconnect = none
}

const { startGfx } = await import(at("runtime/page-gfx.mjs"))
const loader = await import(pathToFileURL(path.join(folder, "main.mjs")).href)
const scene = await startGfx(canvas, "http://localhost/main.wasm", {
  loader,
  gpu,
  onError: (error) => {
    throw error
  },
})

let clock = 1000
const turn = (count) => {
  for (let i = 0; i < count; i++) {
    clock += 16
    frame(clock)
    settle()
  }
}
let collected = 0
const watch = new PerformanceObserver((list) => {
  collected += list.getEntries().length
})

turn(WARM)
// Lets what the start left pending finish outside the count.
await new Promise((done) => setTimeout(done, 100))
globalThis.gc()
watch.observe({ entryTypes: ["gc"] })
const drawn = scene.stats.frames
const before = getHeapStatistics().used_heap_size
turn(FRAMES)
const bytes = getHeapStatistics().used_heap_size - before
await new Promise((done) => setTimeout(done, 10))
if (collected > 0) {
  throw new Error("the heap was collected inside the count")
}
if (
  scene.stats.frames - drawn !== FRAMES ||
  !scene.module.counts().startsWith(`frames ${scene.stats.frames} unready 0 `)
) {
  throw new Error(`${scene.stats.frames - drawn} of ${FRAMES} frames drew: ${scene.module.counts()}`)
}
console.error(scene.module.counts())
console.log(bytes / FRAMES)
process.exit(0)
