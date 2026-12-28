// The gallery's page side (examples/gfx/demos/build.mjs serves it as
// demos/gallery.mjs, with this import pointed at the copy of
// nish/page/gfx beside it). A card's button starts its demo full-window on a
// fresh canvas, drawn at every device pixel of its box: the gallery calls the
// module's `pageSize` with that size before `start`, so a phone held upright
// gets a tall, sharp frame rather than a wide one stretched. A resize or a
// turned screen reaches the running demo as its resize event, in device
// pixels, and the demo goes on at its new shape. A card whose button carries
// data-max-pixel-ratio (gallery-list.mjs's `maxPixelRatio`) backs its canvas
// at no more than that many device pixels a CSS pixel, at its start and on
// every resize. Close, Escape or the demo's
// own quit ends it. Where nish/page/gfx's gfxSupport finds no WebGPU, no
// adapter or no device, the page shows nish/page/gfx-screen in place of its
// opening: how to turn WebGPU on in this browser, or which browsers have it.
// That file is fetched only then, and where it does not load the notice gives
// the library's advice in a sentence. Every card is greyed with a "Needs
// WebGPU" mark and starts nothing: support is asked before any module is
// fetched.
//
// The ray tracer is built --threads (docs/wp89-gfx.md §21): its pieces
// run on a pool of Web Workers only on a cross-origin isolated page. Where the
// host does not isolate the page, coi-sw.js does: the page registers it and
// reloads once, and a page that is still not isolated runs those demos on one
// thread. A threaded card says how many threads its last run had, and the
// page's ?workers=N picks the pool's size.
//
// Info, or the I key, shows how the running demo runs: its frame rate, the
// canvas's sizes, its scales, the GPU, its threads and the demo's own figures
// (a module's `pageInfo` export), read from nish/page/gfx's `info()` twice a
// second. While the display is hidden nothing reads or writes it; each
// viewer's choice is kept in localStorage.
//
// Each demo has its own address, /<name> (build.mjs writes <name>.html, which
// Cloudflare serves there): the page opens the demo its path names when it
// loads, starting a card moves the address to the demo's, and Close or Escape
// moves it back to the gallery's, so an address can be shared and the back
// button closes a demo.
import { gfxSupport, startGfx } from "../../../../runtime/page-gfx.mjs"

const body = document.body
const stage = document.getElementById("stage")
const notice = document.getElementById("notice")
const cards = [...document.querySelectorAll(".card")]
const infoButton = document.getElementById("info-button")
const infoPanel = document.getElementById("info")

/** How often the info display reads the game, in milliseconds. */
const INFO_EVERY_MS = 500
/** Where the viewer's info choice is kept. */
const INFO_KEY = "nish-demos-info"

/** The gallery's own address, which each demo's is beside. */
const base = new URL(".", document.baseURI)
/** The gallery's title, which a demo's title starts from. */
const galleryTitle = document.title.replace(/^.* · (?=Demos · )/, "")
/** Each demo's title, by name, as its card shows it. */
const titles = new Map(
  cards.map((card) => [card.dataset.demo, card.querySelector("h2")?.textContent ?? card.dataset.demo])
)

/** The demo the address names, `<name>` or `<name>.html` beside the gallery, or null. */
const routed = () => {
  if (!location.pathname.startsWith(base.pathname)) {
    return null
  }
  const name = location.pathname.slice(base.pathname.length).replace(/\.html$/, "")
  return titles.has(name) ? name : null
}

/** Moves the address and title to the demo `name`'s, or to the gallery's for null, adding a history entry. */
const route = (name) => {
  const url = name === null ? base : new URL(name, base)
  document.title = name === null ? galleryTitle : `${titles.get(name)} · ${galleryTitle}`
  if (routed() !== name) {
    history.pushState(null, "", `${url.pathname}${location.search}`)
  }
}

/**
 * The backing for `canvas`: its CSS box in device pixels, as nish/page/gfx
 * sizes it under the pixel-ratio cap `cap` (0 for none).
 */
const backing = (canvas, cap) => {
  const box = canvas.getBoundingClientRect()
  const ratio = globalThis.devicePixelRatio > 0 ? globalThis.devicePixelRatio : 1
  const density = cap > 0 && cap < ratio ? cap : ratio
  return {
    width: Math.max(Math.round(box.width * density), 1),
    height: Math.max(Math.round(box.height * density), 1),
  }
}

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

/** Whether the viewer wants the info display: "1" in localStorage, off by default. */
let infoWanted = (() => {
  try {
    return localStorage.getItem(INFO_KEY) === "1"
  } catch {
    return false
  }
})()
/** The info display's timer while it shows over a running demo, or null. */
let infoTimer = null

/** `n` with `digits` decimals, or a dash where it is not a number. */
const fixed = (n, digits) => (Number.isFinite(n) ? n.toFixed(digits) : "–")

/** The rows the info display shows for `info`, a `GfxGame.info()` snapshot. */
const infoRows = (info) => {
  const rows = [
    ["fps", `${fixed(info.fps, 1)} (worst ${fixed(info.worstMs, 1)} ms)`],
    ["canvas", `${info.width}×${info.height} px`],
    ["css", `${fixed(info.cssWidth, 0)}×${fixed(info.cssHeight, 0)} @ ${fixed(info.ratio, 2)}x`],
  ]
  if (info.divisor !== 1) {
    rows.push(["divisor", `1/${info.divisor}`])
  }
  if (info.scale !== null) {
    rows.push(["dyn. scale", fixed(info.scale, 2)])
  }
  for (const { label, value } of info.game) {
    rows.push([label, value])
  }
  if (info.stepsPerSecond > 0) {
    rows.push(["steps", `${info.steps} a frame (${fixed(info.stepsPerSecond, 0)}/s)`])
  }
  rows.push(["in flight", `${info.inFlight} of ${info.framesInFlight}`])
  rows.push(["gpu", info.adapter ?? "not named by this browser"])
  rows.push(["threads", info.threads > 1 ? `${info.threads} (threaded)` : "1 (single-threaded)"])
  return rows
}

/** Writes the running game's info into the display. */
const showInfo = () => {
  if (game === null) {
    return
  }
  const cells = []
  for (const [label, value] of infoRows(game.info())) {
    const dt = document.createElement("dt")
    dt.textContent = label
    const dd = document.createElement("dd")
    dd.textContent = value
    cells.push(dt, dd)
  }
  infoPanel.replaceChildren(...cells)
}

/**
 * Shows the info display while the viewer wants it and a demo runs, reading
 * the game every INFO_EVERY_MS; otherwise hides it and stops its timer, so a
 * hidden display costs the frames nothing.
 */
const syncInfo = () => {
  const showing = infoWanted && game !== null
  infoButton.setAttribute("aria-pressed", String(infoWanted))
  infoPanel.hidden = !showing
  if (showing && infoTimer === null) {
    showInfo()
    infoTimer = setInterval(showInfo, INFO_EVERY_MS)
  } else if (!showing && infoTimer !== null) {
    clearInterval(infoTimer)
    infoTimer = null
  }
}

/** Turns the info display on or off and keeps the choice. */
const toggleInfo = () => {
  infoWanted = !infoWanted
  try {
    localStorage.setItem(INFO_KEY, infoWanted ? "1" : "0")
  } catch {
    // No storage (a private window, storage off): the choice lasts the visit.
  }
  syncInfo()
}

/** Stops the running demo and takes its canvas off the stage. */
const end = () => {
  starts += 1
  const running = game
  game = null
  syncInfo()
  running?.stop()
  stage.querySelector("canvas")?.remove()
  if (body.dataset.state === "running") {
    body.dataset.state = "idle"
  }
}

/** nish/page/gfx's answer, asked once: whether this browser can draw the demos, and if not why. */
const support = gfxSupport()

/**
 * Says why no demo can run here: the reason on the body, for the cards' mark,
 * the advice in the notice, then the screen in the notice's place.
 */
const unsupported = async (refusal) => {
  const again = body.dataset.webgpu === refusal.reason
  body.dataset.webgpu = refusal.reason
  say("no-webgpu", refusal.advice)
  if (again) {
    return
  }
  const screen = await import("../../../../runtime/page-gfx-screen.mjs").catch(() => null)
  if (screen !== null) {
    screen.showGfxScreen(document.getElementById("screen"), refusal)
    body.dataset.screen = "shown"
  }
}

/** Starts the demo `name` full-window, its canvas backed at no more than `cap` device pixels a CSS pixel (0 for no cap). */
const run = async (name, cap) => {
  end()
  // Taken before the adapter is awaited: a second click while it settles is
  // a later start, and this one must not start a game beside it.
  const mine = starts
  const can = await support
  if (!can.ok) {
    unsupported(can)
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
  const size = backing(canvas, cap)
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
      maxPixelRatio: cap,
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
    syncInfo()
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
      unsupported(e)
    } else {
      say("error", `The ${name} demo did not start: ${e?.message ?? e}`)
    }
  }
}

/** Ends the running demo at the viewer's word and moves the address back to the gallery's. */
const close = () => {
  end()
  route(null)
}

/** Runs the named demo at its card's pixel-ratio cap, 0 for a card without one. */
const openDemo = (name) => {
  const card = cards.find((c) => c.dataset.demo === name)
  run(name, card === undefined ? 0 : Number(card.dataset.maxPixelRatio) || 0)
}

for (const card of cards) {
  card.addEventListener("click", () => {
    route(card.dataset.demo)
    openDemo(card.dataset.demo)
  })
}
document.getElementById("close").addEventListener("click", close)
// Back or forward: run the demo the address names, or none.
addEventListener("popstate", () => {
  const name = routed()
  document.title = name === null ? galleryTitle : `${titles.get(name)} · ${galleryTitle}`
  if (name === null) {
    end()
  } else if (body.dataset.demo !== name || game === null) {
    openDemo(name)
  }
})
infoButton.addEventListener("click", () => {
  toggleInfo()
  // Back to the canvas, so the demo's keys keep reaching it.
  stage.querySelector("canvas")?.focus({ preventScroll: true })
})
addEventListener("keydown", (e) => {
  if (game === null) {
    return
  }
  if (e.key === "Escape") {
    close()
  } else if ((e.key === "i" || e.key === "I") && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) {
    toggleInfo()
  }
})
syncInfo()
isolate()
// A demo's own address opens it.
const opened = routed()
if (opened !== null) {
  openDemo(opened)
}
support.then((can) => {
  if (!can.ok) {
    for (const card of cards) {
      card.disabled = true
    }
    unsupported(can)
  }
})
