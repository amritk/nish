// startGfx over a stand-in game that links nish/gfx/picture, to see which of
// the page's files it asks for and when. Run by tests/gfx/checks/page-files.js
// as start-files.mjs is, over the same copies of the page; it prints one JSON
// line. argv[2] is the page module, and argv[3] what the game does: `pictures`
// asks for one picture in `setup` and one in its second frame, `stopped` asks
// for the same and is stopped before an answer comes, `refused` asks for one in
// `setup` and then has no buffer for the page's camera, and `images` links
// nish/gfx/image alone.
import { fakePage, gfxModule, settle } from "./fake-page.mjs"

const PASSES =
  "STATE TARGETS SHADERS SHADER_BYTES SHADER_ERRORS COMPUTES STORAGES COMPUTE_ERRORS COMMANDS UNIFORMS PENDING BINDS WRITES"

const [, , pageUrl, does] = process.argv
const files = []
globalThis.pageFiles = files
const { startGfx } = await import(pageUrl)

const { device, gpu, canvas, runFrame } = fakePage()
device.pushErrorScope = () => undefined
device.popErrorScope = async () => null
device.createBindGroupLayout = () => ({})
device.createPipelineLayout = () => ({})
device.limits = { maxStorageBuffersPerShaderStage: 8 }

const module = gfxModule()
const put = (name, at, values) => {
  module.layout[name] = { at, length: values.length }
  module.storage[name] = values
}
module.storage.GFX_SPRITES_USED = new Int32Array([0])
PASSES.split(" ").forEach((name, i) => {
  put(`GFX_PASS_${name}`, 4096 + i * 512, new Float64Array(64))
})
put("GFX_IMAGE_TABLE", 16384, new Int32Array(256))
const rows = new Int32Array(512)
const paths = new Uint8Array(16384)
if (does !== "images") {
  put("GFX_PICTURES", 20480, rows)
  put("GFX_PICTURE_PATHS", 24576, paths)
}

/** Fills row `id` as gfxLoadPicture does, for a file named by one letter. */
const load = (id) => {
  paths[id] = 97 + id
  rows.set([0, 0, 1, 0, 0, 0, id, id + 1], id * 8)
}

const fetched = []
const signals = []
const moduleFetch = globalThis.fetch
globalThis.fetch = async (url, options) => {
  if (String(url).endsWith("main.wasm")) {
    return moduleFetch(url, options)
  }
  fetched.push(String(url))
  if (does === "stopped" || does === "refused") {
    signals.push(options.signal)
    return new Promise(() => {})
  }
  return new Response("", { status: 404 })
}
globalThis.document = { ...globalThis.document, baseURI: "http://page.test/game/" }

// The camera's is the first buffer the page makes once its passes are there.
const createBuffer = device.createBuffer
if (does === "refused") {
  device.createBuffer = (desc) => {
    if (desc.size === 32) {
      answer.before = signals.map((s) => s.aborted)
      throw new Error("no such buffer")
    }
    return createBuffer.call(device, desc)
  }
}

let frames = 0
const game = {
  start: () => {},
  step: () => {},
  setup: () => load(0),
  draw: () => {
    frames++
    if (frames === 2) {
      load(1)
    }
  },
  post: () => {},
  ...module,
}
const errors = []
const answer = {}
try {
  const running = await startGfx(canvas, "http://page.test/main.wasm", {
    loader: { load: async () => game },
    gpu,
    onError: (e) => errors.push(String(e?.message ?? e)),
  })
  answer.started = [...files]
  answer.atStart = [...fetched]
  for (let i = 0; i < 4; i++) {
    runFrame()
    await settle()
    if (i === 1) {
      answer.afterTwo = [...fetched]
    }
  }
  if (does === "stopped") {
    answer.before = signals.map((s) => s.aborted)
    running.stop()
    answer.aborted = signals.map((s) => s.aborted)
  }
  answer.states = [rows[2], rows[10]]
  answer.reasons = [rows[3], rows[11]]
} catch (e) {
  if (does === "refused") {
    answer.aborted = signals.map((s) => s.aborted)
  }
  answer.threw = { message: String(e?.message ?? e), advice: e.advice ?? null }
}
answer.files = files
answer.fetched = fetched
answer.destroyed = device.destroyed
answer.errors = errors
console.log(JSON.stringify(answer))
