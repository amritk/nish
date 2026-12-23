// What page-gfx.mjs hands page-gfx-input.mjs: the option, the gestures, the
// frame's end and the stop. Run by tests/gfx/checks/input.js in a process of
// its own, as startGfx is async and the checks are not. argv[2] is the
// page-gfx.mjs to run. Prints one JSON line: each answer by name.
import { pathToFileURL } from "node:url"
import { fakePage, gfxModule } from "./fake-page.mjs"

const { startGfx } = await import(pathToFileURL(process.argv[2]).href)
const INPUT_AT = 4096
const INPUT_WORDS = 2 + 64 * 7
const EVENT_MOUSE = 2

/** A listener table to stand in for one of the page's event targets. */
const heardBy = (target) => {
  const heard = new Map()
  target.addEventListener = (type, f) => heard.set(type, [...(heard.get(type) ?? []), f])
  target.removeEventListener = (type, f) =>
    heard.set(
      type,
      (heard.get(type) ?? []).filter((g) => g !== f)
    )
  return {
    count: (type) => heard.get(type)?.length ?? 0,
    fire: (type, e) => {
      for (const f of heard.get(type) ?? []) {
        f(e)
      }
    },
  }
}

/** Starts a game that asks for the pointer, and gives what a check reads and steers. */
const start = async (options = {}) => {
  const { gpu, canvas, runFrame } = fakePage()
  const seen = { asks: 0, exits: 0 }
  const doc = { pointerLockElement: null, exitPointerLock: () => (seen.exits += 1) }
  const page = heardBy(doc)
  const events = heardBy(canvas)
  const win = heardBy(globalThis)
  globalThis.document = doc
  canvas.getRootNode = () => doc
  canvas.requestPointerLock = () => {
    seen.asks += 1
    return Promise.resolve()
  }
  const module = gfxModule()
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
  answer[name] = r.win.count("deviceorientation")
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

process.stdout.write(`${JSON.stringify(answer)}\n`, () => process.exit(0))
