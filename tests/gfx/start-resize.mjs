// startGfx over stand-ins: a canvas whose CSS box follows its attributes at a
// devicePixelRatio of 2, a fake device and a ResizeObserver the script fires.
// Run by tests/gfx/checks/native-size.js in a process of its own, as startGfx
// is async and the checks are not; it prints one JSON line: the game's
// GFX_FRAMEBUFFER_WINDOW and the canvas after start, after a resize, after a
// second report of the same size and after stop(), with what stop() tore
// down: the listeners still on the canvas, the observer and the device.
import { startGfx } from "../../runtime/page-gfx.mjs"
import { fakeDevice } from "./checks/web.js"

const EMPTY_WASM = new Uint8Array([0, 0x61, 0x73, 0x6d, 1, 0, 0, 0])
globalThis.fetch = async () => new Response(EMPTY_WASM, { headers: { "content-type": "application/wasm" } })
globalThis.devicePixelRatio = 2
globalThis.requestAnimationFrame = () => 1
globalThis.cancelAnimationFrame = () => {}
let observed = null
let disconnected = 0
globalThis.ResizeObserver = class {
  constructor(f) {
    observed = f
  }
  observe() {}
  disconnect() {
    disconnected++
  }
}
const memory = new WebAssembly.Memory({ initial: 1 })
const app = [60, 8, 2, 0, 0, 1, 0, 64, 40]
const field = (i) => ({ at: i * 64, length: 16 })
const layout = Object.fromEntries(
  ["GFX_APP", "GFX_INSTANCES", "GFX_RUNS", "GFX_FRAME", "GFX_TEXELS", "GFX_TEXTURES", "GFX_FRAMEBUFFER_WINDOW"].map(
    (n, i) => [n, field(i + 1)]
  )
)
const game = {
  start: () => {},
  draw: () => {},
  memory,
  layout,
  views: () => ({ storage: { GFX_APP: app, GFX_RUNS: new Int32Array(16), GFX_FRAME: new Int32Array(16) } }),
}
const device = fakeDevice()
const gpu = { requestAdapter: async () => ({ requestDevice: async () => device }), getPreferredCanvasFormat: () => "rgba8unorm" }
let configured = 0
const context = { configure: () => configured++, getCurrentTexture: () => ({ createView: () => ({}) }) }
// A box that follows the attributes, as a canvas no stylesheet sizes does.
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
  listening: 0,
  addEventListener() {
    this.listening++
  },
  removeEventListener() {
    this.listening--
  },
}
const windowNow = () => Array.from(new Int32Array(memory.buffer, layout.GFX_FRAMEBUFFER_WINDOW.at, 2))
const state = () => ({
  window: windowNow(),
  canvas: [canvas.width, canvas.height],
  style: [canvas.style.width, canvas.style.height],
  configured,
  listening: canvas.listening,
  disconnected,
  destroyed: device.destroyed,
})
const out = {}
let failed = null
const running = await startGfx(canvas, "http://page.test/main.wasm", {
  loader: { load: async () => game },
  gpu,
  onError: (e) => {
    failed = String(e?.message ?? e)
  },
})
out.start = state()
observed([{ devicePixelContentBoxSize: [{ inlineSize: 150, blockSize: 90 }] }])
out.resized = state()
new Int32Array(memory.buffer, layout.GFX_FRAMEBUFFER_WINDOW.at, 2).fill(0)
observed([{ devicePixelContentBoxSize: [{ inlineSize: 150, blockSize: 90 }] }])
out.same = state()
observed([{ devicePixelContentBoxSize: [{ inlineSize: 0, blockSize: 0 }], contentRect: { width: 0, height: 0 } }])
out.empty = state()
running.stop()
out.stopped = state()
out.failed = failed
console.log(JSON.stringify(out))
