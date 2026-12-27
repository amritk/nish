// The mouse look in a real browser. Run by tests/gfx/checks/input.js in a
// process of its own, as Chromium is driven asynchronously and the checks are
// not. argv[2] is the directory tests/gfx/input-lock.ts was built into, and
// each argument after it a page-gfx.mjs beside its siblings; for each, the
// run clicks the canvas, so that Chromium locks the pointer, moves the mouse
// right after a step, and prints what the frames after it were drawn with:
// one JSON line, `{ value: [one a page], … }` as tests/gfx/chromium.js
// answers it.
//
// The motion is an event the page dispatches. Headless Chromium locks the
// pointer but has no mouse to read raw motion from, and a move sent through
// DevTools makes it warp its cursor back for ever.
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { inChromium } from "./chromium.js"

const [dir, ...pages] = process.argv.slice(2).map((file) => path.resolve(file))

// A lock is only granted to a click the browser saw itself. inChromium keeps
// its DevTools address to itself, so the browser gets a temporary directory
// nothing else writes, and the address is read from the profile it makes there.
const temporary = fs.mkdtempSync(path.join(os.tmpdir(), "nish-input-lock-"))
process.env.TMPDIR = temporary

/** Clicks the middle of the page through the browser's own DevTools. */
const click = async () => {
  const [profile] = fs.readdirSync(temporary).filter((name) => name.startsWith("nish-chromium-"))
  const listening = fs.readFileSync(path.join(temporary, profile, "DevToolsActivePort"), "utf8")
  const port = listening.split("\n")[0]
  const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()
  const page = targets.find((t) => t.type === "page" && t.url.startsWith("http://127.0.0.1"))
  const socket = new WebSocket(page.webSocketDebuggerUrl)
  await new Promise((resolve, reject) => {
    socket.addEventListener("open", resolve, { once: true })
    socket.addEventListener("error", () => reject(new Error("DevTools did not answer")), { once: true })
  })
  const send = (id, type) => {
    const answered = new Promise((resolve) => {
      socket.addEventListener("message", (event) => JSON.parse(event.data).id === id && resolve())
    })
    const params = { type, x: 100, y: 100, button: "left", clickCount: 1 }
    socket.send(JSON.stringify({ id, method: "Input.dispatchMouseEvent", params }))
    return answered
  }
  await send(1, "mousePressed")
  await send(2, "mouseReleased")
  socket.close()
}

/** Runs in the page: plays the game over the page file at `url` and answers what its frames were drawn with. */
const play = async (url) => {
  const { startGfx } = await import(url)
  const app = "/app/main"
  const loader = await import(`${app}.mjs`)
  const canvas = document.createElement("canvas")
  canvas.style.cssText = "position:fixed;left:0;top:0;width:200px;height:200px"
  document.body.append(canvas)
  // A canvas's own textures lose the device on Chromium's software adapter
  // (see tests/gfx/chromium.js), so it presents into one the page made.
  let texture = null
  const context = {
    configure({ device, format }) {
      const usage = GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.COPY_SRC
      texture = device.createTexture({ size: [canvas.width, canvas.height], format, usage })
    },
    getCurrentTexture: () => texture,
  }
  canvas.getContext = () => context
  const failures = []
  let game = null
  // The scene's clear is the only one the game gives a red of its own.
  let red = 0
  const begin = GPUCommandEncoder.prototype.beginRenderPass
  GPUCommandEncoder.prototype.beginRenderPass = function (desc) {
    const clear = [...desc.colorAttachments][0]?.clearValue
    red = Math.max(red, clear?.r ?? clear?.[0] ?? 0)
    return begin.call(this, desc)
  }
  const until = async (done, what) => {
    const deadline = performance.now() + 15000
    while (!done()) {
      if (performance.now() > deadline) {
        throw new Error(`${what} never came; ${failures.join("; ")}`)
      }
      await new Promise((resolve) => setTimeout(resolve, 1))
    }
  }
  /** The next frame drawn: the steps run by its end, and its look in pixels. */
  const frame = async () => {
    const { frames } = game.stats
    red = 0
    await until(() => game.stats.frames > frames, "a frame")
    return { steps: game.module.steps(), look: red * 1024 }
  }
  /** Frames up to the first that ran a step. */
  const stepped = async () => {
    const { steps } = await frame()
    let next = await frame()
    while (next.steps === steps) {
      next = await frame()
    }
    return next
  }
  try {
    game = await startGfx(canvas, `${app}.wasm`, { loader, onError: (e) => failures.push(String(e)) })
    await frame()
    await fetch("/click")
    await until(() => document.pointerLockElement === canvas, "the lock")
    // Chromium moves its cursor to the middle once it has locked it, and
    // that motion is in the steps by the second one.
    await stepped()
    const before = await stepped()
    canvas.dispatchEvent(new PointerEvent("pointerrawupdate", { pointerType: "mouse", movementX: 64 }))
    const late = await frame()
    const again = await frame()
    const counted = await stepped()
    const after = await frame()
    return { before, late, again, counted, after, failures }
  } finally {
    GPUCommandEncoder.prototype.beginRenderPass = begin
    game?.stop()
    canvas.remove()
  }
}

const answer = await inChromium({
  route: (pathname) => {
    if (pathname === "/") {
      return { html: "<!doctype html><title>nish/gfx/input</title>" }
    }
    if (pathname === "/click") {
      click().catch((e) => console.error(e))
      return { html: "" }
    }
    const name = path.basename(pathname)
    if (pathname === `/app/${name}`) {
      return { file: path.join(dir, name) }
    }
    const [, page] = /^\/page-(\d+)\//.exec(pathname) ?? []
    return page === undefined ? null : { file: path.join(path.dirname(pages[Number(page)]), name) }
  },
  expression: `(async () => {
    const play = ${play.toString()}
    const played = []
    for (let i = 0; i < ${pages.length}; i++) {
      played.push(await play("/page-" + i + "/page-gfx.mjs").catch((e) => ({ noAdapter: e?.code === "no-adapter", threw: String(e?.message ?? e) })))
    }
    return played
  })()`,
  timeoutMs: 90000,
})
fs.rmSync(temporary, { recursive: true, force: true })
process.stdout.write(`${JSON.stringify(answer)}\n`, () => process.exit(0))
