// What page-gfx.mjs hands page-gfx-input.mjs: the option, the gestures, the
// frame's end and the stop. Run by tests/gfx/checks/input.js in a process of
// its own, as startGfx is async and the checks are not. argv[2] is the
// page-gfx.mjs to run. Prints one JSON line: each answer by name.
import { pathToFileURL } from "node:url"
import { fakePage, gfxModule } from "./fake-page.mjs"
import { target } from "./input-target.mjs"

const { startGfx } = await import(pathToFileURL(process.argv[2]).href)
const INPUT_AT = 4096
const INPUT_WORDS = 2 + 64 * 7
/** GFX_APP's word for the run mode, and its value for a loop that waits for events. */
const APP_MODE = 3
const GFX_RUN_WAIT_EVENTS = 1
const EVENT_MOUSE = 2

/** Starts a game that asks for the pointer, and gives what a check reads and steers. */
const start = async (options = {}, mode = 0) => {
  const { gpu, canvas, runFrame } = fakePage()
  const seen = { asks: 0, exits: 0, frames: 0 }
  const queueFrame = globalThis.requestAnimationFrame
  globalThis.requestAnimationFrame = (f) => {
    seen.frames += 1
    return queueFrame(f)
  }
  const doc = { pointerLockElement: null, exitPointerLock: () => (seen.exits += 1) }
  const page = target(doc)
  const events = target(canvas)
  const win = target(globalThis)
  globalThis.document = doc
  canvas.getRootNode = () => doc
  canvas.requestPointerLock = () => {
    seen.asks += 1
    return Promise.resolve()
  }
  const module = gfxModule()
  module.storage.GFX_APP[APP_MODE] = mode
  module.layout.GFX_POINTER_LOCK = { at: 2048, length: 1 }
  module.layout.GFX_INPUT = { at: INPUT_AT, length: INPUT_WORDS }
  const lock = new Int32Array(module.memory.buffer, 2048, 1)
  const input = new Int32Array(module.memory.buffer, INPUT_AT, INPUT_WORDS)
  lock[0] = 1
  const game = { start: () => {}, step: () => {}, draw: () => {}, ...module }
  const running = await startGfx(canvas, "http://page.test/main.wasm", {
    loader: { load: async () => game },
    gpu,
    ...options,
  })
  const holdLock = () => {
    doc.pointerLockElement = canvas
    page.fire("pointerlockchange", {})
  }
  const has = (type) => {
    for (let i = 2; i < INPUT_WORDS; i += 7) {
      if (input[i] === type) {
        return true
      }
    }
    return false
  }
  return { running, runFrame, seen, lock, events, win, holdLock, has }
}

const MOUSE = { pointerType: "mouse", pointerId: 1, button: 0, buttons: 0, clientX: 8, clientY: 8 }
const answer = {}

for (const [name, options] of [
  ["orientationOff", {}],
  ["orientationTruthy", { orientation: 1 }],
  ["orientationOn", { orientation: true }],
]) {
  const r = await start(options)
  answer[name] = r.win.heard.get("deviceorientation")?.size ?? 0
  r.running.stop()
}

for (const type of ["pointerdown", "pointerup"]) {
  const r = await start()
  r.events.fire(type, MOUSE)
  answer[type] = r.seen.asks
  r.running.stop()
}

{
  const r = await start()
  r.events.fire("pointermove", MOUSE)
  answer.freeMove = r.has(EVENT_MOUSE)
  r.running.stop()
}

{
  const r = await start()
  r.holdLock()
  r.events.fire("pointermove", MOUSE)
  answer.lockedMove = r.has(EVENT_MOUSE)
  r.runFrame()
  const asked = r.seen.exits
  r.lock[0] = 0
  r.runFrame()
  answer.after = [asked, r.seen.exits]
  r.running.stop()
}

{
  const r = await start()
  r.holdLock()
  r.running.stop()
  answer.stop = r.seen.exits
}

{
  const r = await start({}, GFX_RUN_WAIT_EVENTS)
  /** Runs the frames an input asked for, and gives how many it asked for before any ran. */
  const asked = async (input) => {
    const before = r.seen.frames
    input()
    const n = r.seen.frames - before
    for (let i = 0; i < 4; i++) {
      r.runFrame()
      await new Promise((resolve) => setImmediate(resolve))
    }
    return n
  }
  await asked(r.holdLock)
  answer.wakes = {
    still: await asked(() => {}),
    motion: await asked(() => r.events.fire("pointermove", { ...MOUSE, movementX: 4, movementY: 0 })),
  }
  r.running.stop()
}

process.stdout.write(`${JSON.stringify(answer)}\n`, () => process.exit(0))
