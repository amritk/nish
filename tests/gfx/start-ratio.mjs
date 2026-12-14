// startGfx over stand-ins, as tests/gfx/start-resize.mjs, for the pixel-ratio
// cap: a canvas with a 64x40 CSS box at a devicePixelRatio of 2, a fake
// device and a ResizeObserver the script fires. Run by
// tests/gfx/checks/write.js in a process of its own with the page module's
// URL as its argument, so a mutant of runtime/page-gfx.mjs is run the same
// way. It prints one JSON line: for each case, the canvas's sides and the
// game's GFX_FRAMEBUFFER_WINDOW after start and after a resize to a 75x45
// CSS box the browser reports as 150x90 device pixels, and the buffers and
// textures the fake device was asked for after start, after that resize and
// after a second report of the same size.
import { fakeDevice } from "./checks/web.js"

const { startGfx } = await import(process.argv[2] ?? "../../runtime/page-gfx.mjs")

const EMPTY_WASM = new Uint8Array([0, 0x61, 0x73, 0x6d, 1, 0, 0, 0])
globalThis.fetch = async () => new Response(EMPTY_WASM, { headers: { "content-type": "application/wasm" } })
globalThis.devicePixelRatio = 2
globalThis.requestAnimationFrame = () => 1
globalThis.cancelAnimationFrame = () => {}
let observed = null
globalThis.ResizeObserver = class {
  constructor(f) {
    observed = f
  }
  observe() {}
  disconnect() {}
}
const field = (i) => ({ at: i * 64, length: 16 })
const layout = Object.fromEntries(
  ["GFX_APP", "GFX_INSTANCES", "GFX_RUNS", "GFX_FRAME", "GFX_TEXELS", "GFX_TEXTURES", "GFX_FRAMEBUFFER_WINDOW"].map(
    (n, i) => [n, field(i + 1)]
  )
)

/** One start with GFX_APP's cap at `appCap` and startGfx's option at `optionCap` (undefined for none). */
const run = async (appCap, optionCap) => {
  const memory = new WebAssembly.Memory({ initial: 1 })
  const app = [60, 8, 2, 0, 0, 1, 0, 64, 40, 0, 0, 0, 0, 0, 0, appCap]
  const game = {
    start: () => {},
    draw: () => {},
    memory,
    layout,
    views: () => ({ storage: { GFX_APP: app, GFX_RUNS: new Int32Array(16), GFX_FRAME: new Int32Array(16) } }),
  }
  const device = fakeDevice()
  const gpu = {
    requestAdapter: async () => ({ requestDevice: async () => device }),
    getPreferredCanvasFormat: () => "rgba8unorm",
  }
  const context = { configure: () => {}, getCurrentTexture: () => ({ createView: () => ({}) }) }
  const canvas = {
    width: 0,
    height: 0,
    tabIndex: 0,
    style: { width: "", height: "" },
    getBoundingClientRect() {
      const w = Number.parseFloat(this.style.width)
      const h = Number.parseFloat(this.style.height)
      return { width: w > 0 ? w : this.width, height: h > 0 ? h : this.height }
    },
    getContext: () => context,
    addEventListener() {},
    removeEventListener() {},
  }
  const state = () => ({
    window: Array.from(new Int32Array(memory.buffer, layout.GFX_FRAMEBUFFER_WINDOW.at, 2)),
    canvas: [canvas.width, canvas.height],
    created: ["createBuffer", "createTexture"].map((kind) => device.log.filter((l) => l[0] === kind).length),
  })
  let failed = null
  const running = await startGfx(canvas, "http://page.test/main.wasm", {
    loader: { load: async () => game },
    gpu,
    ...(optionCap === undefined ? {} : { maxPixelRatio: optionCap }),
    onError: (e) => {
      failed = String(e?.message ?? e)
    },
  })
  const out = { start: state() }
  const entry = {
    devicePixelContentBoxSize: [{ inlineSize: 150, blockSize: 90 }],
    contentRect: { width: 75, height: 45 },
  }
  observed([entry])
  out.resized = state()
  observed([entry])
  out.same = state()
  running.stop()
  out.failed = failed
  return out
}

console.log(
  JSON.stringify({
    none: await run(0),
    app: await run(1),
    fraction: await run(1.5),
    above: await run(3),
    option: await run(0, 1),
    over: await run(1, 1.5),
    bad: await run(Number.NaN, Number.POSITIVE_INFINITY),
  })
)
