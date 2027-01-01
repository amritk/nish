// startGfx over a stand-in game that links nish/gfx/text, to see that the page
// asks for its text file before the first frame. Run by
// tests/gfx/checks/page-files.js as start-files.mjs is, over the same copies of
// the page; it prints one JSON line. argv[2] is the page module.
import { fakePage, gfxModule, settle } from "./fake-page.mjs"

const [, , pageUrl] = process.argv
const files = []
globalThis.pageFiles = files
const { startGfx } = await import(pageUrl)

const { device, gpu, canvas, runFrame } = fakePage()
const module = gfxModule()
canvas.ownerDocument = { addEventListener: () => {}, removeEventListener: () => {}, activeElement: null }
canvas.getRootNode = () => canvas.ownerDocument
// biome-ignore-start lint/style/useNamingConvention: the module's storage names
module.storage.GFX_SPRITES_USED = new Int32Array([0])
module.storage.GFX_TEXT = new Int32Array(18)
module.storage.GFX_TEXT_BOX = new Uint8Array(2048)
module.storage.GFX_TEXT_CLIP = new Uint8Array(65536)
module.layout.GFX_TEXT_RING = { at: 2048, length: 4096 }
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
