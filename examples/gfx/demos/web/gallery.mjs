// The gallery's page side (examples/gfx/demos/build.mjs serves it as
// demos/gallery.mjs, with this import pointed at the copy of
// nish/page/gfx beside it). A card's button starts its demo full-window on a
// fresh canvas whose backing has the canvas's own shape at the screen's pixel
// density, up to PIXELS of them: the gallery calls the module's `pageSize`
// with it before `start`, so a phone held upright gets a tall, sharp frame
// rather than a wide one stretched. Turning the screen restarts the demo at
// its new shape. Close, Escape or the demo's own quit ends it. With no WebGPU adapter the
// page says so and starts nothing: the adapter is asked before any module is
// fetched.
//
// Swarm and terrain are built --threads (docs/wp89-gfx.md §21): their pieces
// run on a pool of Web Workers only on a cross-origin isolated page. Where the
// host does not isolate the page, coi-sw.js does: the page registers it and
// reloads once, and a page that is still not isolated runs those demos on one
// thread. Each threaded card says how many threads its last run had, and the
// page's ?workers=N picks the pool's size.
import { startGfx } from "../../../../runtime/page-gfx.mjs"

const body = document.body
const stage = document.getElementById("stage")
const notice = document.getElementById("notice")
const cards = [...document.querySelectorAll(".card")]

/** The most pixels a backing has: more costs a phone's GPU frames for little the eye sees. */
const PIXELS = 1280 * 720
/** The most device pixels a CSS pixel gets: past 2 a phone's screen shows no more. */
const DENSITY = 2

/** The backing for `canvas`: its CSS box at the screen's density, its shape kept within PIXELS. */
const backing = (canvas) => {
  const box = canvas.getBoundingClientRect()
  const density = Math.min(Math.max(globalThis.devicePixelRatio || 1, 1), DENSITY)
  const w = Math.max(box.width, 1) * density
  const h = Math.max(box.height, 1) * density
  const fit = Math.min(Math.sqrt(PIXELS / (w * h)), 1)
  return { width: Math.max(Math.round(w * fit), 1), height: Math.max(Math.round(h * fit), 1) }
}

/** The running demo's name and backing, or null. */
let shown = null

/** The running demo, or null. */
let game = null
/** Counts the starts, so a start that a later one replaced stops its own game. */
let starts = 0

/** Puts the page under coi-sw.js and reloads it once, when the host does not isolate it. */
const isolate = async () => {
  if (globalThis.crossOriginIsolated === true || navigator.serviceWorker === undefined || !isSecureContext) {
    return
  }
  try {
    await navigator.serviceWorker.register("coi-sw.js")
    await navigator.serviceWorker.ready
    // One reload a session: a page the worker controls and that is still not
    // isolated (a browser without the headers' support) runs on one thread.
    if (sessionStorage.getItem("nish-coi") === null && game === null) {
      sessionStorage.setItem("nish-coi", "1")
      location.reload()
    }
  } catch {
    // No service worker (a private window, storage off): one thread.
  }
}

/** What a threaded card says of its demo's last run. */
const threadText = ({ count, reason }) =>
  count > 1 ? `wasm threads: ${count} (the page and ${count - 1} workers)` : `wasm threads: 1 (${reason})`

/** Shows `text` in the notice, in `state`. */
const say = (state, text) => {
  notice.textContent = text
  body.dataset.state = state
}

/** Stops the running demo and takes its canvas off the stage. */
const end = () => {
  starts += 1
  const running = game
  game = null
  shown = null
  running?.stop()
  stage.querySelector("canvas")?.remove()
  if (body.dataset.state === "running") {
    body.dataset.state = "idle"
  }
}

/** The adapter's answer, asked once: whether this browser can draw the demos. */
const adapter = (async () => {
  try {
    return (await navigator.gpu?.requestAdapter()) != null
  } catch {
    return false
  }
})()

const NO_WEBGPU =
  "This browser has no WebGPU adapter, so the demos cannot run here. Try a recent Chrome or Edge, or Safari 26 or later, with hardware acceleration on."

/** Starts the demo `name` full-window. */
const run = async (name) => {
  end()
  // Taken before the adapter is awaited: a second click while it settles is
  // a later start, and this one must not start a game beside it.
  const mine = starts
  if (!(await adapter)) {
    say("no-webgpu", NO_WEBGPU)
    return
  }
  if (mine !== starts) {
    return
  }
  const canvas = document.createElement("canvas")
  canvas.setAttribute("aria-label", `the ${name} demo`)
  stage.prepend(canvas)
  body.dataset.state = "running"
  body.dataset.demo = name
  const size = backing(canvas)
  // The module's own loader, its load wrapped to hand the backing over before
  // startGfx calls `start`, which reads it.
  const loading = import(new URL(`${name}.mjs`, document.baseURI).href).then((module) => ({
    load: async (source, imports) => {
      const exports = await module.load(source, imports)
      exports.pageSize?.(size.width, size.height)
      return exports
    },
  }))
  try {
    const started = await startGfx(canvas, `${name}.wasm`, {
      loader: await loading,
      onError: (e) => {
        end()
        say("error", `The ${name} demo stopped: ${e?.message ?? e}`)
      },
    })
    if (mine !== starts) {
      started.stop()
      return
    }
    game = started
    shown = { name, ...size }
    const threads = document.querySelector(`.card[data-demo="${name}"] .threads`)
    if (threads !== null && started.threads !== undefined) {
      threads.textContent = threadText(started.threads)
      threads.dataset.threads = String(started.threads.count)
    }
    const watch = () => {
      if (game !== started) {
        return
      }
      if (!started.running) {
        end()
        return
      }
      requestAnimationFrame(watch)
    }
    requestAnimationFrame(watch)
  } catch (e) {
    end()
    if (e?.code === "no-adapter") {
      say("no-webgpu", NO_WEBGPU)
    } else {
      say("error", `The ${name} demo did not start: ${e?.message ?? e}`)
    }
  }
}

for (const card of cards) {
  card.addEventListener("click", () => run(card.dataset.demo))
}
document.getElementById("close").addEventListener("click", end)
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && game !== null) {
    end()
  }
})
// A turned screen restarts the running demo at its new shape; a resize that
// keeps the shape within a tenth (a browser's bar sliding away) keeps it.
let turning = 0
addEventListener("resize", () => {
  clearTimeout(turning)
  turning = setTimeout(() => {
    const canvas = stage.querySelector("canvas")
    if (shown === null || canvas === null) {
      return
    }
    const size = backing(canvas)
    const change = size.width / size.height / (shown.width / shown.height)
    if (change > 1.1 || change < 1 / 1.1) {
      run(shown.name)
    }
  }, 250)
})
isolate()
adapter.then((ok) => {
  if (!ok) {
    for (const card of cards) {
      card.disabled = true
    }
    say("no-webgpu", NO_WEBGPU)
  }
})
