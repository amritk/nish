// The bytes one more draw adds to a frame's garbage, printed for the
// page-gfx.mjs at argv[2]. A device that answers the same objects on every
// call runs frames of 1 draw and of 61, every draw finding its bind group in
// the cache. checks/image.js runs it with node's heap flags.
//
//   node --expose-gc --single-threaded --no-turbo-escape \
//        --min-semi-space-size=64 --max-semi-space-size=64 \
//        tests/gfx/image-garbage.mjs <page-gfx.mjs's URL>
import { PerformanceObserver } from "node:perf_hooks"
import { getHeapStatistics } from "node:v8"
import { draw, pass, storageOf } from "./checks/passes.js"

const WARM = 5000
const FRAMES = 1000
const FEW = 1
const MANY = 61

const { createGfxRenderer } = await import(process.argv[2])

const none = () => undefined
const view = {}
const texture = { width: 128, height: 72, createView: () => view, destroy: none }
const pipeline = { getBindGroupLayout: () => view }
const passEncoder = {
  setPipeline: none,
  setBindGroup: none,
  setViewport: none,
  setScissorRect: none,
  draw: none,
  end: none,
}
const encoder = { beginRenderPass: () => passEncoder, finish: () => view }
let built = 0
const device = {
  createBuffer: () => ({ destroy: none }),
  createTexture: () => texture,
  createSampler: () => view,
  createShaderModule: () => view,
  createRenderPipeline: () => pipeline,
  createBindGroup: () => {
    built++
    return {}
  },
  createCommandEncoder: () => encoder,
  queue: { writeBuffer: none, writeTexture: none, submit: none },
}
const passes = {
  generation: 0,
  placeholder: texture,
  depthPlaceholder: texture,
  imagePlaceholder: texture,
  scene: texture,
  sceneFormat: "rgba8unorm",
  targets: [texture, texture],
  depths: [null, null],
  multisampled: [null, null],
  shaders: [new Map([[0, pipeline]])],
  storages: [],
  meshes: null,
  images: { made: () => true, view: () => view, levels: () => undefined },
  window: { samples: 1, depth: 0, srgb: false },
  upscale: pipeline,
}
const renderer = createGfxRenderer({
  device,
  context: { getCurrentTexture: () => texture },
  format: "rgba8unorm",
  memory: { buffer: new ArrayBuffer(64) },
  // biome-ignore lint/style/useNamingConvention: the module's storage name
  layout: { GFX_PASS_UNIFORMS: { at: 0 } },
  framesInFlight: 1,
  passes,
})

/** A frame of `draws` draws, each sampling image 0 at slot 0. */
const frameOf = (draws) => {
  const records = Array.from({ length: draws }, (_, slot) => [...draw(0, slot), 1])
  return {
    ...storageOf([pass(8), ...records], { draws }),
    // biome-ignore-start lint/style/useNamingConvention: the module's storage names
    GFX_FRAME: new Int32Array(64),
    GFX_RUNS: new Int32Array(8),
    GFX_INSTANCES: new Int32Array(64),
    // biome-ignore-end lint/style/useNamingConvention: the module's storage names
  }
}
const turn = (frame, count) => {
  for (let i = 0; i < count; i++) {
    renderer.render(frame, 0)
  }
}

let collected = 0
new PerformanceObserver((list) => {
  collected += list.getEntries().length
}).observe({ entryTypes: ["gc"] })
const rest = () => new Promise((done) => setTimeout(done, 20))

const few = frameOf(FEW)
const many = frameOf(MANY)
turn(few, WARM)
turn(many, WARM)
const ready = built

/** The bytes a frame of `frame` allocates. */
const bytesOf = async (frame) => {
  await rest()
  globalThis.gc()
  await rest()
  collected = 0
  const before = getHeapStatistics().used_heap_size
  turn(frame, FRAMES)
  const bytes = getHeapStatistics().used_heap_size - before
  await rest()
  if (collected > 0) {
    throw new Error("the heap was collected inside the count")
  }
  return bytes / FRAMES
}
const least = await bytesOf(few)
const most = await bytesOf(many)
if (ready === 0 || built !== ready) {
  throw new Error(`${ready} bind groups were made before the count and ${built - ready} inside it`)
}
console.log((most - least) / (MANY - FEW))
