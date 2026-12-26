// startGfx over a stand-in game that streams, and a fake AudioContext, to see
// when the page plays what the game pushed. Run by tests/gfx/checks/stream.js,
// which passes the page module as argv[2] and edited copies of it for its
// mutants; it prints one JSON line, each case's name with whether it held.
import { fakePage, gfxModule, settle } from "./fake-page.mjs"

const RATE = 48000
const { startGfx } = await import(process.argv[2])
const { gpu, canvas, runFrame } = fakePage()
const listeners = {}
canvas.addEventListener = (type, f) => {
  listeners[type] = f
}

const sources = []
let clock = 0
const node = () => ({ connect: () => {}, gain: { value: 1 } })
class FakeAudioContext {
  state = "running"
  destination = {}
  get currentTime() {
    return clock / RATE
  }
  createWaveShaper = node
  createGain = node
  createBuffer = (sides, length) => {
    const data = Array.from({ length: sides }, () => new Float32Array(length))
    return { getChannelData: (side) => data[side] }
  }
  createBufferSource = () => {
    const source = { ...node(), start: () => {}, stopped: false }
    source.stop = () => {
      source.stopped = true
    }
    sources.push(source)
    return source
  }
  close = async () => {}
}

const module = gfxModule()
const stream = new Float64Array(7)
// biome-ignore-start lint/style/useNamingConvention: the module's storage names
module.storage.GFX_SPRITES_USED = new Int32Array([0])
module.layout.GFX_STREAM = { at: 2048, length: 7 }
module.storage.GFX_STREAM = stream
module.layout.GFX_STREAM_RING = { at: 4096, length: 16384 }
module.storage.GFX_STREAM_RING = new Float32Array(16384)
// biome-ignore-end lint/style/useNamingConvention: the module's storage names
// Each step pushes 1024 frames, and keeps the lead it found.
const leads = []
const game = {
  start: () => {},
  step: () => {
    leads.push(stream[2])
    stream[0] += 1024
    stream[3] = 1
  },
  draw: () => {},
  ...module,
}
const errors = []
const page = await startGfx(canvas, "http://page.test/main.wasm", {
  loader: { load: async () => game },
  gpu,
  AudioContext: FakeAudioContext,
  onError: (e) => errors.push(String(e?.stack ?? e)),
})
listeners.pointerup({ pointerId: 1, pointerType: "mouse", button: 0, clientX: 1, clientY: 1 })
while (leads.length === 0 && errors.length === 0) {
  runFrame()
  await settle()
}
// The clock moves on by a quarter of the block between the two frames.
const [pushed, taken, held] = stream
const played = sources.length
clock += 256
const before = leads.length
while (leads.length === before && errors.length === 0) {
  runFrame()
  await settle()
}
const lead = leads[before]
page.stop()
console.log(
  JSON.stringify({
    "a frame's sound is scheduled when the frame ends": played > 0 && taken === pushed && held > 0,
    "a step finds the lead of the clock as it is": lead === held - 256,
    "a stopped game's stream stops": sources.length > 0 && sources.every((s) => s.stopped),
    errors,
  })
)
