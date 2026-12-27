// tests/gfx/screen-app.ts in a real browser's page, whose styles say what a
// phone covers. Run by tests/gfx/checks/screen.js in a process of its own:
// argv[2] is the built game's directory, argv[3] one of the page's files whose
// insets are lengths and argv[4] one with them as they are, which no desktop
// covers. Prints one JSON line: `{ skip }` with no Chromium or no WebGPU
// adapter, or what each run read.
import path from "node:path"
import { inChromium } from "./chromium.js"

const [, , app, covered, bare] = process.argv

// Runs before the page's scripts: counts the wake locks asked for and keeps
// the last one given. An observed canvas has no device-pixel box, as in
// Safari: a browser told its pixel ratio still gives that box at a ratio of 1.
const setUp = `(() => {
  delete ResizeObserverEntry.prototype.devicePixelContentBoxSize
  const locks = { asked: [], held: null }
  globalThis.__locks = locks
  const ask = WakeLock.prototype.request
  WakeLock.prototype.request = async function (type) {
    locks.asked.push(type)
    // A headless browser may refuse, which the page must bear.
    locks.held = await ask.call(this, type)
    return locks.held
  }
})()`

const page = `<!doctype html>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,viewport-fit=cover">
<style>
  body { margin: 0 }
  canvas { position: fixed; left: 0; top: 0; width: 100vw; height: 100vh }
</style>
<canvas></canvas>
<script type="module">
import { startGfx } from "/runtime/page-gfx.mjs"
import * as loader from "/app/main.mjs"
window.__done = (async () => {
  const canvas = document.querySelector("canvas")
  // A texture of the page's own: a container's headless Chromium loses the
  // device once a real canvas is configured (tests/gfx/chromium.js).
  let texture = null
  const context = {
    configure({ device, format, viewFormats = [] }) {
      const usage = GPUTextureUsage.RENDER_ATTACHMENT
      texture = device.createTexture({ size: [canvas.width, canvas.height], format, usage, viewFormats })
    },
    getCurrentTexture: () => texture,
  }
  canvas.getContext = () => context
  let game
  try {
    game = await startGfx(canvas, "/app/main.wasm", { loader })
  } catch (e) {
    if (e?.code === "no-adapter") return { adapter: false }
    throw e
  }
  const view = (name) => new Int32Array(game.module.memory.buffer, game.module.layout[name].at, game.module.layout[name].length)
  const rows = () => Array.from({ length: view("EDGES_LOGGED")[0] }, (_, i) => [...view("EDGE_LOG").slice(4 * i, 4 * i + 4)])
  const until = async (holds) => {
    const deadline = performance.now() + 10000
    while (!holds() && performance.now() < deadline) await new Promise((resolve) => setTimeout(resolve, 10))
  }
  await until(() => rows().length > 0)
  const size = [canvas.width / innerWidth, canvas.height / innerHeight]
  // The canvas moves in from the view's left and top edges.
  canvas.style.left = "10px"
  canvas.style.top = "20px"
  canvas.style.width = "calc(100vw - 10px)"
  canvas.style.height = "calc(100vh - 20px)"
  if (COVERED) await until(() => rows().length > 1)
  const { asked, held } = globalThis.__locks
  const before = held === null ? null : held.released
  const added = document.body.querySelectorAll("div").length
  game.stop()
  await until(() => held === null || held.released)
  return {
    size, rows: rows(), asked, added, left: document.body.querySelectorAll("div").length,
    lock: held === null ? null : [before, held.released],
  }
})().catch((e) => ({ error: String(e?.stack ?? e) }))
</script>`

/** What the game read over the page files in `files` at devicePixelRatio `scale`. */
const run = async (files, scale, isCovered) => {
  const got = await inChromium({
    route: (pathname) => {
      if (pathname === "/") {
        return { html: page.replace("COVERED", String(isCovered)) }
      }
      const name = path.basename(pathname)
      if (pathname === `/runtime/${name}`) {
        return { file: path.join(files, name) }
      }
      return pathname === `/app/${name}` ? { file: path.join(app, name) } : null
    },
    init: setUp,
    scale,
    expression: "window.__done",
  })
  return got.value ?? got
}

const answer = {
  one: await run(covered, 1, true),
  two: await run(covered, 2, true),
  bare: await run(bare, 1, false),
}
const runs = Object.values(answer)
const skip =
  runs.find((r) => r.skip !== undefined)?.skip ??
  (runs.some((r) => r.adapter === false) ? "Chromium answered no WebGPU adapter" : undefined)
process.stdout.write(`${JSON.stringify(skip === undefined ? answer : { skip })}\n`, () => process.exit(0))
