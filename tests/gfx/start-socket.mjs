// startGfx over a stand-in game that keeps nish/host/socket's four pieces of
// storage, with a WebSocket the script counts: `start` asks to connect, and
// one `update` sends a message. Run by tests/gfx/checks/socket.js in a
// process of its own, as startGfx is async and the checks are not; it prints
// one JSON line: what the game's first step or update saw (the sockets made
// and its state word), the URL the socket was made with, what had been sent
// one frame after the update that sent, how many updates that frame ran, the
// socket's closes before and after stop(), and any error. argv[2], when
// given, is the page module to run instead of runtime/page-gfx.mjs.
import { byteRingOver } from "../../runtime/page.mjs"
import { fakeDevice } from "./checks/web.js"

const { startGfx } = await import(process.argv[2] ?? "../../runtime/page-gfx.mjs")

const EMPTY_WASM = new Uint8Array([0, 0x61, 0x73, 0x6d, 1, 0, 0, 0])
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
const made = []
class Socket {
  constructor(url) {
    this.url = url
    this.sent = []
    this.closes = 0
    made.push(this)
  }
  send(data) {
    this.sent.push(Array.from(data))
  }
  close() {
    this.closes++
  }
}
const memory = new WebAssembly.Memory({ initial: 1 })
const field = (i) => ({ at: i * 64, length: 16 })
const layout = Object.fromEntries(
  ["GFX_APP", "GFX_INSTANCES", "GFX_RUNS", "GFX_FRAME", "GFX_TEXELS", "GFX_TEXTURES", "GFX_FRAMEBUFFER_WINDOW"].map(
    (n, i) => [n, field(i + 1)]
  )
)
const SOCKET_AT = 4096
// biome-ignore-start lint/style/useNamingConvention: the module's storage names
Object.assign(layout, {
  SOCKET_CTRL: { at: SOCKET_AT, length: 8, stride: 4 },
  SOCKET_URL: { at: SOCKET_AT + 64, length: 64, stride: 1 },
  SOCKET_OUT: { at: SOCKET_AT + 128, length: 128, stride: 1 },
  SOCKET_IN: { at: SOCKET_AT + 256, length: 128, stride: 1 },
})
// biome-ignore-end lint/style/useNamingConvention: the module's storage names
const words = new Int32Array(memory.buffer, SOCKET_AT, 8)
const out = byteRingOver(memory, layout.SOCKET_OUT)
const seen = []
let say = false
let updates = 0
const look = () => seen.push(`${made.length}:${words[1]}`)
const storage = { GFX_APP: [60, 8, 2, 0, 0, 1, 0, 64, 40], GFX_RUNS: new Int32Array(16), GFX_FRAME: new Int32Array(16) }
const game = {
  // The module's socketConnect("/ws"): the URL, its length, the request.
  start: () => {
    new Uint8Array(memory.buffer, SOCKET_AT + 64, 3).set([47, 119, 115])
    words[4] = 3
    words[0] = 1
  },
  step: look,
  update: () => {
    look()
    updates++
    if (say) {
      say = false
      out.push(Uint8Array.of(9, 8, 7))
    }
  },
  draw: () => {},
  memory,
  layout,
  views: () => ({ storage }),
}
const device = fakeDevice()
// The loop waits on each frame it hands the GPU; this one is done at once.
device.queue.onSubmittedWorkDone = () => Promise.resolve()
const gpu = { requestAdapter: async () => ({ requestDevice: async () => device }), getPreferredCanvasFormat: () => "rgba8unorm" }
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
const answer = { first: null, url: null, sent: null, updates: 0, closes: [], failed: null }
let turn = 0
const runFrame = () => {
  const due = frames.splice(0)
  for (const f of due) {
    f(1000 + turn++ * 16)
  }
}
try {
  const running = await startGfx(canvas, "http://page.test/main.wasm", {
    loader: { load: async () => game },
    gpu,
    // biome-ignore lint/style/useNamingConvention: attachSocket's own option, a constructor
    socket: { WebSocket: Socket, url: "wss://page.test/play" },
    onError: (e) => {
      answer.failed = String(e?.message ?? e)
    },
  })
  for (let i = 0; i < 4 && seen.length === 0; i++) {
    runFrame()
  }
  answer.first = seen[0] ?? null
  answer.url = made[0]?.url ?? null
  made[0]?.onopen?.({})
  // One frame and no further: a send the page made before the update, not
  // after it, would leave a frame late.
  const before = updates
  say = true
  runFrame()
  answer.updates = updates - before
  answer.sent = made[0]?.sent ?? null
  answer.closes.push(made[0]?.closes ?? null)
  running.stop()
  answer.closes.push(made[0]?.closes ?? null)
} catch (e) {
  answer.failed = String(e?.stack ?? e)
}
console.log(JSON.stringify(answer))
