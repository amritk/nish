// startGfx over stand-ins whose canvas has no WebGPU context: the device it
// asked for is destroyed before the error reaches the caller. Run by
// tests/gfx/checks/game.js in a process of its own, as startGfx is async and
// the checks are not; it prints one JSON line.
import { startGfx } from "../../runtime/page-gfx.mjs"

const EMPTY_WASM = new Uint8Array([0, 0x61, 0x73, 0x6d, 1, 0, 0, 0])
globalThis.fetch = async () => new Response(EMPTY_WASM, { headers: { "content-type": "application/wasm" } })
const app = [60, 8, 2, 0, 0, 1, 0, 64, 64]
const layout = Object.fromEntries(
  ["GFX_APP", "GFX_INSTANCES", "GFX_RUNS", "GFX_FRAME", "GFX_TEXELS", "GFX_TEXTURES"].map((n, i) => [n, i * 64])
)
const game = { start: () => {}, draw: () => {}, layout, views: () => ({ storage: { GFX_APP: app } }) }
let destroyed = 0
const device = { destroy: () => destroyed++ }
const gpu = { requestAdapter: async () => ({ requestDevice: async () => device }) }
const canvas = {
  getContext: () => {
    throw new Error("no webgpu context")
  },
}
let message = ""
try {
  await startGfx(canvas, "http://page.test/main.wasm", { loader: { load: async () => game }, gpu })
} catch (e) {
  message = String(e?.message)
}
console.log(JSON.stringify({ destroyed, message }))
