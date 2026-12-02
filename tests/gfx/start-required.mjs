// startGfx over stand-in modules that each keep all of nish/gfx's storage
// but one: the page refuses each before it runs `start`, with the name it
// missed. Run by tests/gfx/checks/passes.js in a process of its own, as
// startGfx is async and the checks are not; it prints one JSON line, the
// message each missing name answered.
import { startGfx } from "../../runtime/page-gfx.mjs"

const EMPTY_WASM = new Uint8Array([0, 0x61, 0x73, 0x6d, 1, 0, 0, 0])
globalThis.fetch = async () => new Response(EMPTY_WASM, { headers: { "content-type": "application/wasm" } })
const REQUIRED = ["GFX_APP", "GFX_INSTANCES", "GFX_RUNS", "GFX_FRAME"]
const app = [60, 8, 2, 0, 0, 1, 0, 64, 64]
const answers = {}
for (const missing of REQUIRED) {
  const layout = Object.fromEntries(REQUIRED.filter((n) => n !== missing).map((n, i) => [n, i * 64]))
  let started = false
  const game = {
    start: () => {
      started = true
    },
    draw: () => {},
    layout,
    views: () => ({ storage: { GFX_APP: app } }),
  }
  let message = ""
  try {
    await startGfx({}, "http://page.test/main.wasm", { loader: { load: async () => game }, gpu: null })
  } catch (e) {
    message = String(e?.message)
  }
  answers[missing] = started ? `started: ${message}` : message
}
console.log(JSON.stringify(answers))
