// Types into tests/gfx/text-page.ts through runtime/page-gfx-text.mjs in
// headless Chromium. The keys, the input method, the clipboard and the finger
// are the browser's own, sent over DevTools, so what the hidden box is told is
// what a viewer's box is told.
// `node tests/gfx/text-page.mjs <app dir> <case>=<page dir>...` prints one JSON
// line: `{ value }` with what each case read, `{ skip }` with no Chromium
// installed, or `{ error }`. tests/gfx/checks/text.js spawns it.
import path from "node:path"
import { inChromium } from "./chromium.js"

const [, , app, ...asked] = process.argv
const CONTROL = 2
const SHIFT = 8

// The fields draw nothing, so the GPU is a stand-in that answers every call:
// the check needs no adapter.
const page = `<!doctype html>
<meta charset="utf-8">
<style>body { margin: 0 } canvas { display: block; width: 200px; height: 180px }</style>
CANVAS<button style="position:absolute;top:300px">other</button>
<script type="module">
import { startGfx } from "PAGE/page-gfx.mjs"
import * as main from "/app/main.mjs"
const canvas = document.querySelector("canvas") ?? document.querySelector("#host").shadowRoot.querySelector("canvas")
const stub = new Proxy(function () {}, {
  get: (_, name) => {
    if (name === "then" || name === Symbol.iterator) return undefined
    if (name === Symbol.toPrimitive) return () => 0
    if (name === "lost") return new Promise(() => {})
    if (name === "features") return new Set()
    if (name === "requestAdapter" || name === "requestDevice" || name === "popErrorScope") return async () => (name === "popErrorScope" ? null : stub)
    return stub
  },
  apply: () => stub,
  construct: () => stub,
})
const gpu = { requestAdapter: async () => stub, getPreferredCanvasFormat: () => "bgra8unorm" }
canvas.getContext = () => stub
window.failures = []
const loader = { load: async (...given) => (window.game = await main.load(...given)) }
window.ready = startGfx(canvas, "/app/main.wasm", { loader, gpu, onError: (e) => failures.push(String(e?.stack ?? e)) })
  .then((run) => { window.run = run; return "ready" }, (e) => String(e?.stack ?? e))
window.words = (name) => {
  const { at, length } = game.layout[name]
  return new Int32Array(game.memory.buffer, at, length)
}
window.tell = (i) => game.valueOf(i) + " " + game.anchorOf(i) + "-" + game.cursorOf(i)
window.frames = async (count) => {
  for (let i = 0; i < count; i++) await new Promise((done) => requestAnimationFrame(() => setTimeout(done, 12)))
}
window.box = () => canvas.getRootNode().activeElement
</script>`

const CANVAS = '<canvas width="200" height="180"></canvas>'
const canvasOf = (name) =>
  name === "shadowed"
    ? `<div id="host"><template shadowrootmode="open"><style>canvas { display: block; width: 200px; height: 180px }</style>${CANVAS}</template></div>`
    : CANVAS

/** What a case has: the browser's input, and the program's answers once it has drawn. */
const handsOn = ({ send, evaluate }) => {
  const settle = () => evaluate("frames(3)")
  const mouse = (type, x, y) =>
    send("Input.dispatchMouseEvent", { type, x, y, button: "left", buttons: type === "mouseReleased" ? 0 : 1, clickCount: 1 })
  return {
    send,
    evaluate,
    settle,
    click: async (i) => {
      await mouse("mousePressed", 150, 60 * i + 10)
      await mouse("mouseReleased", 150, 60 * i + 10)
      await settle()
    },
    key: async (key, code, modifiers = 0, extra = {}) => {
      const both = { key, code: key, windowsVirtualKeyCode: code, modifiers }
      await send("Input.dispatchKeyEvent", { type: extra.text === undefined ? "rawKeyDown" : "keyDown", ...both, ...extra })
      await send("Input.dispatchKeyEvent", { type: "keyUp", ...both })
      await settle()
    },
    type: async (text) => {
      await send("Input.insertText", { text })
      await settle()
    },
    compose: async (text, at = text.length) => {
      await send("Input.imeSetComposition", { text, selectionStart: at, selectionEnd: at })
      await settle()
    },
    paste: async (text) => {
      await evaluate(`navigator.clipboard.writeText(${text})`)
      await send("Input.dispatchKeyEvent", {
        type: "rawKeyDown",
        key: "v",
        code: "KeyV",
        windowsVirtualKeyCode: 86,
        modifiers: CONTROL,
        commands: ["paste"],
      })
      await settle()
    },
    tell: (i) => evaluate(`tell(${i})`),
  }
}

const LEFT = ["ArrowLeft", 37]
const BACK = ["Backspace", 8]

const cases = {
  typing: async ({ click, type, key, tell }) => {
    const got = []
    await click(0)
    await type("h\u00e9llo")
    got.push(await tell(0))
    await key("Enter", 13, 0, { text: "\r" })
    await type("\u{1f600}!")
    got.push(await tell(0))
    await key(...LEFT)
    await key(...BACK, 0, { commands: ["deleteBackward"] })
    got.push(await tell(0))
    await key("z", 90, CONTROL)
    got.push(await tell(0))
    return got
  },
  masked: async ({ click, type, key, tell, evaluate }) => {
    await click(2)
    await type("pass")
    await key("Enter", 13, 0, { text: "\r" })
    const box = await evaluate(
      `[box().tagName, box().type, box().autocomplete, box().spellcheck, box().getAttribute("autocorrect")].join()`
    )
    // The box has the mask, never the password.
    const got = [await tell(2), box, await evaluate("box().value")]
    // What a box still has once another field is typed into.
    await click(1)
    got.push(await evaluate("document.querySelector('input').value"))
    // The box is filled again, and an edit of it is one of the whole password.
    await click(2)
    // Clicks this quick are a double click, which selects.
    await key("ArrowRight", 39)
    await type("!")
    got.push(await tell(2), await evaluate("box().value"))
    return got
  },
  selecting: async ({ click, type, key, tell, evaluate }) => {
    const got = []
    await click(1)
    await type("one two")
    await key("a", 65, CONTROL)
    got.push(await tell(1), await evaluate("[box().selectionStart, box().selectionEnd].join()"))
    await key("ArrowRight", 39)
    await key(...LEFT, SHIFT)
    got.push(await tell(1), await evaluate("[box().selectionStart, box().selectionEnd, box().selectionDirection].join()"))
    await type("O")
    got.push(await tell(1))
    return got
  },
  // A character past U+FFFF from a key of its own, and Enter where a line cannot end.
  striking: async ({ click, type, key, tell }) => {
    await click(1)
    await key("\u{1d538}", 65, 0, { text: "\u{1d538}" })
    const got = [await tell(1)]
    await key("Enter", 13, 0, { text: "\r" })
    await type("!")
    got.push(await tell(1))
    return got
  },
  // The keys a Russian keyboard has where a Latin one has A, Z and Y.
  layout: async ({ click, type, key, tell }) => {
    const got = []
    const command = (letter, code) => key(letter, code.charCodeAt(3), CONTROL, { code })
    await click(1)
    await type("one")
    await command("\u0444", "KeyA")
    got.push(await tell(1))
    await type("two")
    await command("\u044f", "KeyZ")
    got.push(await tell(1))
    await command("\u043d", "KeyY")
    got.push(await tell(1))
    return got
  },
  // The canvas is in a shadow root, where the page has only the host as its focus.
  shadowed: async ({ click, type, compose, tell, evaluate, settle }) => {
    await click(1)
    await type("one")
    const got = [await tell(1), await evaluate("box().tagName")]
    await click(0)
    await compose("に")
    // The program takes the composition back, and the box still has the focus.
    await evaluate("(game.writeTo(0, 'new'), run.request(), 0)")
    await settle()
    await type("!")
    got.push(await tell(0), await evaluate("box().tagName"))
    return got
  },
  pasting: async ({ click, type, paste, tell }) => {
    const got = []
    await click(1)
    await type("[]")
    await paste("'one\\ntwo\\u0000\\ud83d'")
    got.push(await tell(1))
    // A byte over the cap in fewer characters than the cap, then a text at it.
    await click(0)
    await paste("'é'.repeat(32768) + 'x'")
    got.push(await tell(0))
    await paste("'x'.repeat(70000)")
    got.push(await tell(0))
    await paste("'é'.repeat(32768)")
    got.push((await tell(0)).slice(-12))
    return got
  },
  copying: async ({ click, type, key, tell, evaluate }) => {
    const got = []
    const clipboard = "navigator.clipboard.readText()"
    const command = (letter, name) =>
      key(letter, letter.toUpperCase().charCodeAt(0), CONTROL, { commands: [name] })
    await click(1)
    await type("one two")
    await key("a", 65, CONTROL)
    await command("c", "copy")
    got.push(await tell(1), await evaluate(clipboard))
    await key("ArrowRight", 39)
    await key(...LEFT, SHIFT)
    await command("x", "cut")
    got.push(await tell(1), await evaluate(clipboard))
    // Nothing is selected, then a password is: the clipboard stays.
    await command("c", "copy")
    got.push(await evaluate(clipboard))
    await click(2)
    await type("pass")
    await key("a", 65, CONTROL)
    await command("c", "copy")
    await command("x", "cut")
    got.push(await tell(2), await evaluate(clipboard))
    return got
  },
  composing: async ({ click, type, key, compose, tell, evaluate }) => {
    const got = []
    await click(0)
    await type("ab")
    await key(...LEFT)
    await compose("に")
    got.push(await tell(0))
    await compose("にほ")
    got.push(await tell(0))
    // Keys of the candidate window, which the field must not take.
    await key("Process", 229)
    await key("Escape", 27)
    got.push(await tell(0))
    await type("日本")
    await evaluate("frames(30)")
    got.push(await tell(0))
    // Safari tells of the key that ended the composition after its end.
    await key("ArrowLeft", 229)
    got.push(await tell(0))
    await key("z", 90, CONTROL)
    got.push(await tell(0))
    return got
  },
  leaving: async ({ click, type, compose, tell, evaluate, settle }) => {
    const got = []
    await click(0)
    await type("ab")
    await compose("に")
    await click(1)
    await evaluate("frames(30)")
    got.push(await tell(0), await evaluate("box().tagName"))
    await type("x")
    got.push(await tell(0), await tell(1))
    // Another part of the page takes the focus, and keeps it.
    await evaluate("document.querySelector('button').focus()")
    await settle()
    await evaluate("(game.focusOn(2), run.request(), 0)")
    await settle()
    got.push(await evaluate("[document.activeElement.tagName, words('GFX_TEXT')[2]].join()"))
    await evaluate("run.stop()")
    got.push(await evaluate("document.querySelectorAll('textarea, input').length"))
    return got
  },
  writing: async ({ click, type, tell, evaluate, settle }) => {
    const got = []
    await click(0)
    await type("abc")
    await evaluate("(game.writeTo(0, 'héllo wörld\\r\\n'), run.request(), 0)")
    await settle()
    got.push(await tell(0), await evaluate("JSON.stringify([box().value, box().selectionStart])"))
    await type("!")
    got.push(await tell(0))
    // A text longer than the box holds: only the part round the cursor is in it.
    await evaluate("(game.writeTo(0, 'x'.repeat(5000)), run.request(), 0)")
    await settle()
    got.push(await evaluate("box().value.length"))
    await type("!")
    got.push((await tell(0)).slice(5000 - 8))
    return got
  },
  interrupted: async ({ click, type, key, compose, tell, evaluate, settle }) => {
    const got = []
    await click(0)
    await type("ab")
    await compose("に")
    await evaluate("(game.writeTo(0, 'new text'), run.request(), 0)")
    await evaluate("frames(30)")
    got.push(await tell(0), await evaluate("box().value"))
    await type("!")
    await settle()
    got.push(await tell(0), await evaluate("box().value"))
    // The composition ended for the program too, which has its keys again.
    await key("z", 90, CONTROL)
    got.push(await tell(0))
    return got
  },
  overlong: async ({ click, type, send, tell, evaluate, settle }) => {
    await click(0)
    await type("ab")
    // What dictation or an extension puts in the box without a paste.
    await send("Input.insertText", { text: "x".repeat(70_000) })
    await settle()
    const got = [(await tell(0)).slice(-20), await evaluate("box().value.length")]
    await type("c")
    got.push((await tell(0)).slice(-20))
    return got
  },
  full: async ({ click, type, tell, evaluate, settle }) => {
    await click(0)
    // No frame runs, as in a program that is slow to draw, so nothing takes
    // the ring's records: 300 characters are more than its 255 events. What
    // did not fit goes with the next frame.
    await evaluate(`(() => {
      window.asked = requestAnimationFrame
      window.requestAnimationFrame = (f) => { window.held = f; return 0 }
    })()`)
    await evaluate("new Promise((done) => setTimeout(done, 50))")
    await evaluate(`(() => {
      for (const digit of "0123456789".repeat(30)) {
        document.execCommand("insertText", false, digit)
      }
    })()`)
    await evaluate("(window.requestAnimationFrame = asked, requestAnimationFrame(held), 0)")
    await settle()
    const got = [await evaluate("game.valueOf(0) === '0123456789'.repeat(30)")]
    await type("!")
    got.push((await tell(0)).slice(299))
    return got
  },
  tapping: async ({ send, type, tell, evaluate, settle }) => {
    const got = []
    const tap = async (y) => {
      await send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 100, y }] })
      await settle()
      await send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] })
      got.push(await evaluate("box().tagName"))
      await settle()
    }
    await send("Emulation.setTouchEmulationEnabled", { enabled: true })
    await tap(250)
    await tap(10)
    await type("tap")
    got.push(await tell(0))
    return got
  },
}

// Each browser has a clipboard and a focus of its own, so three of them answer
// side by side and nothing one does reaches another.
const BROWSERS = 3
const answersOf = (share) =>
  inChromium({
    route: (pathname) => {
      const [, at, name] = pathname.split("/")
      if (at === "at" && asked[Number(name)] !== undefined) {
        return { html: page.replace("PAGE", `/page-${name}`).replace("CANVAS", canvasOf(asked[Number(name)].split("=")[0])) }
      }
      const found = /^page-(\d+)$/.exec(at)
      if (found !== null) {
        return { file: path.join(asked[Number(found[1])].split("=")[1], name) }
      }
      return at === "app" ? { file: path.join(app, name) } : { html: "<!doctype html>" }
    },
    webgpu: false,
    drive: async (browser) => {
      const origin = await browser.evaluate("location.origin")
      for (const name of ["clipboard-read", "clipboard-write"]) {
        await browser.send("Browser.setPermission", { origin, permission: { name }, setting: "granted" }).catch(() => {})
      }
      await browser.send("Emulation.setFocusEmulationEnabled", { enabled: true })
      const got = []
      for (const i of share) {
        await browser.open(`/at/${i}`)
        const ready = await browser.evaluate("ready")
        if (ready !== "ready") {
          got.push([ready])
          continue
        }
        await browser.evaluate("frames(2)")
        const read = await cases[asked[i].split("=")[0]](handsOn(browser))
        got.push([...read, ...(await browser.evaluate("failures"))])
      }
      return got
    },
  })

const shares = Array.from({ length: BROWSERS }, (_, k) => asked.flatMap((_one, i) => (i % BROWSERS === k ? [i] : [])))
const answers = await Promise.all(shares.map(answersOf))
const answer = answers.find(({ value }) => value === undefined) ?? {
  value: asked.map((_one, i) => answers[i % BROWSERS].value[Math.floor(i / BROWSERS)]),
}
process.stdout.write(`${JSON.stringify(answer)}\n`, () => process.exit(0))
