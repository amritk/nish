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
import { fakePage, gfxModule } from "./fake-page.mjs"

const { startGfx } = await import(process.argv[2] ?? "../../runtime/page-gfx.mjs")

const { gpu, canvas, runFrame } = fakePage()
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
const module = gfxModule()
const { memory, layout } = module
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
  ...module,
}
const answer = { first: null, url: null, sent: null, updates: 0, closes: [], failed: null }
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
