// The phone test page: joins the drawn text (`main.ts`), the hidden box that
// takes the keyboard (`mirror.mjs`), the checklist (`report.mjs`) and the times
// the report gives (`timing.mjs`).

import { startGfx } from "../../runtime/page-gfx.mjs"
import { stageFor } from "./keyboard.mjs"
import { startMirror } from "./mirror.mjs"
import { ANSWERS, CHECKS, reportOf, startTally } from "./report.mjs"
import { watchBackspace, watchFrames } from "./timing.mjs"

// Sizes in CSS pixels, as in main.ts.
const ROW = 22
const SLOP = 10
const FONT_URL = "./mono-subset.ttf"

const byId = (id) => document.getElementById(id)
const stage = byId("stage")
const canvas = byId("text")
const box = byId("box")
const status = byId("status")

const tally = startTally()
// Both before `startMirror`, which writes to the box when it is told of an input.
const deletions = watchBackspace(box)
const plain = byId("plain")
const plainDeletions = watchBackspace(plain)
const frames = watchFrames()
let runnerStats = { waits: 0 }
const answers = CHECKS.map(() => null)

const drawChecklist = () => {
  const list = byId("checks")
  CHECKS.forEach((check, i) => {
    const item = list.appendChild(document.createElement("li"))
    const set = item.appendChild(document.createElement("fieldset"))
    set.appendChild(document.createElement("legend")).textContent = `${i + 1}. ${check.name}`
    set.appendChild(document.createElement("p")).textContent = check.does
    const passes = set.appendChild(document.createElement("p"))
    passes.className = "passes"
    passes.textContent = `Passes when: ${check.passes}`
    for (const answer of ANSWERS) {
      const label = set.appendChild(document.createElement("label"))
      const input = label.appendChild(document.createElement("input"))
      input.type = "radio"
      input.name = `check-${i}`
      input.value = answer
      input.addEventListener("change", () => {
        answers[i] = answer
      })
      label.append(answer)
    }
  })
}

const copyReport = async () => {
  const text = reportOf(answers, {
    // Put in by the build.
    commit: PHONE_TEST_COMMIT,
    userAgent: navigator.userAgent,
    screen: { width: screen.width, height: screen.height, ratio: devicePixelRatio },
    tally: tally.lines(),
    times: [
      ["Longest held Backspace in the text above", deletions.lines()],
      ["Longest held Backspace in the browser's own box", plainDeletions.lines()],
      ["Scrolling the text by touch", frames.lines(runnerStats.waits)],
    ],
  })
  // Shown as well as copied, since a browser can refuse the clipboard.
  const shown = byId("report")
  shown.hidden = false
  shown.textContent = text
  await navigator.clipboard.writeText(text).then(
    () => {
      byId("copied").textContent = "Copied."
    },
    () => {
      byId("copied").textContent = "The browser refused the clipboard: select the report below and copy it."
    }
  )
}

/** Puts the clipboard at the cursor, for a phone that shows no Paste menu over a box nobody can see. */
const pasteInto = async (mirror) => {
  const said = byId("copied")
  await navigator.clipboard.readText().then(
    (text) => {
      // A picture alone reads as no text, and must not take the selection away.
      if (text === "") {
        said.textContent = "There is no text to paste."
        return
      }
      said.textContent = mirror.insert(text) ? "Pasted." : "That is more than this page has room for."
    },
    () => {
      said.textContent = "The browser refused the clipboard."
    }
  )
  box.focus({ preventScroll: true })
}

/** What the mirror edits: the text inside the module. */
const documentOf = (module) => ({
  bytes: () => module.views().storage.TEXT.subarray(0, module.textLength()),
  selection: () => ({ anchor: module.selectionAnchor(), head: module.selectionHead() }),
  replace: (from, to, bytes) => {
    const input = module.views().storage.INPUT
    if (bytes.length > input.length) {
      return false
    }
    input.set(bytes)
    return module.edit(from, to, bytes.length) === 1
  },
  select: (anchor, head) => module.chooseRange(anchor, head) === 1,
})

/**
 * Gives the box the focus, which opens the keyboard. A keyboard put away with
 * its own button leaves the focus where it was, and focusing the box a second
 * time then opens nothing, so the box is left first.
 */
const openKeyboard = () => {
  const away = stageFor(true, innerHeight, window.visualViewport ?? null).height === null
  if (away && document.activeElement === box) {
    box.blur()
  }
  box.focus({ preventScroll: true })
}

/** Opens the keyboard for a tap. An iPhone allows that inside `touchend` and nowhere later. */
const openOnTap = (module) => {
  let startX = 0
  let startY = 0
  let still = false
  canvas.addEventListener(
    "touchstart",
    (event) => {
      const touch = event.changedTouches[0]
      startX = touch.clientX
      startY = touch.clientY
      still = event.touches.length === 1
    },
    { passive: true }
  )
  canvas.addEventListener("touchend", (event) => {
    // The mouse events that follow a tap would take the focus from the box.
    if (event.cancelable) {
      event.preventDefault()
    }
    const touch = event.changedTouches[0]
    const moved = Math.hypot(touch.clientX - startX, touch.clientY - startY) > SLOP
    if (still && !moved && module.wantsKeyboard() === 1) {
      openKeyboard()
    }
    still = false
  })
  canvas.addEventListener("click", openKeyboard)
}

const keepAboveKeyboard = () => {
  const place = () => {
    const { top, height } = stageFor(document.activeElement === box, innerHeight, window.visualViewport ?? null)
    stage.style.transform = top > 0 ? `translateY(${top}px)` : ""
    stage.style.height = height === null ? "" : `${height}px`
  }
  for (const kind of ["resize", "scroll"]) {
    window.visualViewport?.addEventListener(kind, place)
  }
  window.addEventListener("resize", place)
  box.addEventListener("focus", place)
  box.addEventListener("blur", place)
}

/**
 * Lets the text scroll away with the page while the browser's own box is used,
 * which it would cover. It sticks to the top again once the text is used, or once
 * it is at its own place: any sooner, it would drop onto what a finger is tapping.
 */
const makeRoom = () => {
  const back = () => {
    if (document.activeElement !== plain && stage.getBoundingClientRect().top >= 0) {
      stage.classList.remove("aside")
    }
  }
  plain.addEventListener("focus", () => stage.classList.add("aside"))
  plain.addEventListener("blur", back)
  window.addEventListener("scroll", back, { passive: true })
  box.addEventListener("focus", () => stage.classList.remove("aside"))
}

const run = async () => {
  const [runner, font] = await Promise.all([
    startGfx(canvas, "./main.wasm", {
      // The CPU draws the text, so a third pixel to each side costs more than it shows.
      maxPixelRatio: 2,
      onError: (error) => {
        status.textContent = `The page stopped: ${error?.message ?? error}`
      },
    }),
    fetch(FONT_URL).then((response) => {
      if (!response.ok) {
        throw new Error(`the font answered ${response.status}`)
      }
      return response.arrayBuffer()
    }),
    // The box wraps its lines where we do only in the same font.
    document.fonts.load("16px phone-test"),
  ])
  const { module } = runner
  runnerStats = runner.stats
  // The runner focuses its canvas on every touch, and that would close the
  // keyboard; a canvas with no tab index cannot take the focus.
  canvas.removeAttribute("tabindex")

  const fontBytes = module.views().storage.FONT_BYTES
  if (font.byteLength > fontBytes.length) {
    throw new Error("the font is too large")
  }
  fontBytes.set(new Uint8Array(font))
  if (module.loadFont(font.byteLength) !== 1) {
    throw new Error("the font did not load")
  }

  const mirror = startMirror(box, documentOf(module), deletions.pointed)
  openOnTap(module)
  keepAboveKeyboard()
  makeRoom()

  let version = -1
  let width = 0
  let height = 0
  let across = canvas.clientWidth
  const frame = (now) => {
    frames.see(now, module.scrolled(), module.scrolling())
    // The runner sizes the canvas after the frame that first finds the page wider
    // or narrower. A scale from the new width and the old canvas would lay the
    // text out at a third width, and the line at the top would be lost.
    const settled = canvas.clientWidth === across
    across = canvas.clientWidth
    if (settled && across > 0) {
      const scale = canvas.width / across
      module.setScale(scale)
      module.setSight(Math.round(stage.clientHeight * scale))
    }
    if (canvas.width !== width || canvas.height !== height) {
      // Each one empties the canvas for a frame. The first is only its start.
      if (width > 0) {
        tally.add({ type: "canvas resize" })
      }
      version = -1
      width = canvas.width
      height = canvas.height
    }
    if (module.version() !== version) {
      version = module.version()
      const top = module.cursorY() * (canvas.clientWidth / Math.max(1, canvas.width))
      box.style.top = `${Math.max(0, Math.min(top, stage.clientHeight - ROW))}px`
      mirror.follow()
      runner.request()
    }
    requestAnimationFrame(frame)
  }
  frame(performance.now())
  status.textContent = ""
  document.documentElement.dataset.ready = "true"
  byId("paste").addEventListener("click", () => {
    // Beside the box's own `paste` events, it tells the report which way was used.
    tally.add({ type: "paste button" })
    pasteInto(mirror)
  })
  // For the check in tests/playground/, which has no other way in.
  globalThis.phoneTest = { module, mirror, runner }
}

const count = () => {
  const typing = ["input", "compositionstart", "compositionend", "paste", "focus", "blur"]
  for (const kind of typing) {
    box.addEventListener(kind, tally.add)
  }
  for (const kind of ["touchstart", "touchend", "touchcancel"]) {
    canvas.addEventListener(kind, tally.add, { passive: true })
  }
  document.addEventListener("selectionchange", (event) => {
    if (document.activeElement === box) {
      tally.add(event)
    }
  })
  document.addEventListener("visibilitychange", () => tally.add({ type: `page ${document.visibilityState}` }))
  window.visualViewport?.addEventListener("resize", (event) => tally.add({ type: `viewport ${event.type}` }))
}

byId("commit").textContent = PHONE_TEST_COMMIT
drawChecklist()
count()
byId("copy").addEventListener("click", copyReport)
run().catch((error) => {
  status.textContent = `The page did not start: ${error?.advice || error?.message || error}`
})
