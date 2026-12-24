// A page for startGfx to run in under Node: the browser globals it reads, a
// GPU that records rather than draws, and a frame queue the script turns by
// hand. Shared by the start-*.mjs scripts that run startGfx over a stand-in
// game, each in a process of its own.
import { fakeDevice } from "./checks/web.js"

const EMPTY_WASM = new Uint8Array([0, 0x61, 0x73, 0x6d, 1, 0, 0, 0])
const STORAGE = [
  "GFX_APP",
  "GFX_INSTANCES",
  "GFX_RUNS",
  "GFX_FRAME",
  "GFX_TEXELS",
  "GFX_TEXTURES",
  "GFX_FRAMEBUFFER_WINDOW",
]

/** Memory and a layout holding nish/gfx's own storage, 64 bytes a name, all below byte 1024. */
export const gfxModule = () => {
  const memory = new WebAssembly.Memory({ initial: 1 })
  const layout = Object.fromEntries(STORAGE.map((n, i) => [n, { at: (i + 1) * 64, length: 16 }]))
  const storage = {
    // biome-ignore-start lint/style/useNamingConvention: the module's storage names
    GFX_APP: [60, 8, 2, 0, 0, 1, 0, 64, 40],
    GFX_RUNS: new Int32Array(16),
    GFX_FRAME: new Int32Array(16),
    // biome-ignore-end lint/style/useNamingConvention: the module's storage names
  }
  return { memory, layout, storage, views: () => ({ storage }) }
}

/** Installs the globals, and answers the GPU, the canvas and `runFrame`, which runs the frames now queued `ms` after the last. */
export const fakePage = () => {
  globalThis.fetch = async () => new Response(EMPTY_WASM, { headers: { "content-type": "application/wasm" } })
  globalThis.devicePixelRatio = 1
  const frames = []
  globalThis.requestAnimationFrame = (f) => {
    frames.push(f)
    return frames.length
  }
  globalThis.cancelAnimationFrame = () => {}
  globalThis.ResizeObserver = class {
    observe() {}
    disconnect() {}
  }
  const device = fakeDevice()
  // The loop waits on each frame it hands the GPU; this one is done at once.
  device.queue.onSubmittedWorkDone = () => Promise.resolve()
  const gpu = {
    requestAdapter: async () => ({ requestDevice: async () => device }),
    getPreferredCanvasFormat: () => "rgba8unorm",
  }
  const context = { configure: () => {}, getCurrentTexture: () => ({ createView: () => ({}) }) }
  const canvas = {
    width: 64,
    height: 40,
    tabIndex: 0,
    style: { width: "", height: "" },
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 64, height: 40 }),
    getContext: () => context,
    addEventListener() {},
    removeEventListener() {},
  }
  let nowMs = 1000
  const runFrame = (ms = 16) => {
    nowMs += ms
    for (const f of frames.splice(0)) {
      f(nowMs)
    }
  }
  return { device, gpu, canvas, runFrame }
}

/** Every settled promise's turn, a file's import included. */
export const settle = async () => {
  for (let i = 0; i < 20; i++) {
    await new Promise(setImmediate)
  }
}
