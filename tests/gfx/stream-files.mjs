// startGfx over a stand-in game that links nish/gfx/stream, to see which of
// the page's files it asks for and when. Run by tests/gfx/checks/page-files.js
// as start-files.mjs is, over the same copies of the page; it prints one JSON
// line. argv[2] is the page module, and argv[3] what the game links: `stream`
// alone, or `both` it and nish/gfx/audio.
import { fakePage, gfxModule, settle } from "./fake-page.mjs"

const [, , pageUrl, links] = process.argv
const files = []
globalThis.pageFiles = files
const { startGfx } = await import(pageUrl)

const { device, gpu, canvas, runFrame } = fakePage()
const module = gfxModule()
// biome-ignore-start lint/style/useNamingConvention: the module's storage names
module.storage.GFX_SPRITES_USED = new Int32Array([0])
module.layout.GFX_STREAM = { at: 2048, length: 7 }
module.storage.GFX_STREAM = new Float64Array(7)
module.layout.GFX_STREAM_RING = { at: 4096, length: 16384 }
module.storage.GFX_STREAM_RING = new Float32Array(16384)
if (links === "both") {
  module.layout.GFX_AUDIO = { at: 3072, length: 8 }
}
// biome-ignore-end lint/style/useNamingConvention: the module's storage names
const game = { start: () => {}, step: () => {}, draw: () => {}, ...module }
const errors = []
const answer = {}
try {
  await startGfx(canvas, "http://page.test/main.wasm", {
    loader: { load: async () => game },
    gpu,
    onError: (e) => errors.push(String(e?.message ?? e)),
  })
  answer.started = [...files]
  runFrame()
  await settle()
} catch (e) {
  answer.threw = { message: String(e?.message ?? e), advice: e.advice ?? null }
}
answer.files = files
answer.destroyed = device.destroyed
answer.errors = errors
console.log(JSON.stringify(answer))
