// The gallery's page side (examples/gfx/demos/build.mjs serves it as
// docs/site/demos/gallery.mjs, with this import pointed at the copy of
// nish/page/gfx beside it). A card's button starts its demo full-window on a
// fresh canvas, which CSS stretches over the backing size the demo asks for;
// Close, Escape or the demo's own quit ends it. With no WebGPU adapter the
// page says so and starts nothing: the adapter is asked before any module is
// fetched.
import { startGfx } from "../../../../runtime/page-gfx.mjs"

const body = document.body
const stage = document.getElementById("stage")
const notice = document.getElementById("notice")
const cards = [...document.querySelectorAll(".card")]

/** The running demo, or null. */
let game = null
/** Counts the starts, so a start that a later one replaced stops its own game. */
let starts = 0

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
  try {
    const started = await startGfx(canvas, `${name}.wasm`, {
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
adapter.then((ok) => {
  if (!ok) {
    for (const card of cards) {
      card.disabled = true
    }
    say("no-webgpu", NO_WEBGPU)
  }
})
