// tests/gfx/touch-time-app.ts in a page, on a clock this script turns, and the
// time word a record gets. Run by tests/gfx/checks/touch-time.js in a process
// of its own, over the page-gfx.mjs at argv[2] and the module in argv[3].
// Prints one JSON line.
import fs from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"
import { fakePage, settle } from "./fake-page.mjs"
import { target } from "./input-target.mjs"

const { startGfx, createGfxInput } = await import(pathToFileURL(process.argv[2]).href)
const dir = process.argv[3]
const real = await import(pathToFileURL(path.join(dir, "main.mjs")).href)

// The page is a second old when the app opens, so a time on its clock is not one on the app's.
const OPENED = 1000
let clock = OPENED
globalThis.performance = { now: () => clock }

/** Whole records of one ring, `free` of them left to take. */
const recorder = () => {
  const words = []
  const ring = {
    room: 512,
    free: () => ring.room,
    push: (word) => words.push(word),
  }
  return { ring, words }
}

/** A finger that lands at `down` and lifts at `up`, at `now`, over a full ring when `held`: the two records' time words. */
const stamps = (down, up, held = false, now = 5000) => {
  clock = now
  const { ring, words } = recorder()
  const input = createGfxInput({
    ring,
    canvas: { getBoundingClientRect: () => ({ left: 0, top: 0, width: 64, height: 40 }) },
    size: () => [64, 40],
    opened: OPENED,
    now: () => clock,
  })
  const finger = { pointerType: "touch", pointerId: 1, clientX: 8, clientY: 8 }
  input.pointerDown({ ...finger, timeStamp: down })
  ring.room = held ? 0 : 512
  input.pointerUp({ ...finger, timeStamp: up })
  ring.room = 512
  clock = now + 100
  input.flush()
  return [words[7], words[15]]
}

const runApp = async () => {
  clock = OPENED
  const { gpu, canvas, runFrame } = fakePage()
  const wasm = fs.readFileSync(path.join(dir, "main.wasm"))
  globalThis.fetch = async () => new Response(wasm, { headers: { "content-type": "application/wasm" } })
  const doc = target({ visibilityState: "visible", activeElement: null })
  globalThis.document = doc
  globalThis.window = target()
  target(canvas)
  canvas.getRootNode = () => doc
  canvas.setPointerCapture = () => {}
  let game = null
  const loader = {
    load: async (...args) => {
      game = await real.load(...args)
      return game
    },
  }
  const app = await startGfx(canvas, "http://page.test/main.wasm", { loader, gpu })
  let last = 0
  const frame = async (ms) => {
    clock = OPENED + ms
    runFrame(ms - last)
    last = ms
    await settle()
  }
  const finger = (type, ms) =>
    canvas.fire(type, {
      pointerType: "touch",
      pointerId: 1,
      button: 0,
      clientX: 8,
      clientY: 8,
      timeStamp: OPENED + ms,
      preventDefault: () => {},
    })
  await frame(0)
  await frame(14)
  // The page hears of the tap a moment after it happened.
  clock = OPENED + 25
  finger("pointerdown", 21.5)
  finger("pointerup", 24.25)
  await frame(46)
  const view = (Type, name) => new Type(game.memory.buffer, game.layout[name].at, game.layout[name].length)
  clock = OPENED + 1041
  finger("pointerdown", 1040.125)
  await frame(1046)
  clock = OPENED + 1051
  finger("pointermove", 1050.5)
  await frame(1056)
  clock = OPENED + 1060
  finger("pointerup", 1059)
  await frame(1066)
  const count = view(Int32Array, "STEPS_LOGGED")[0]
  const log = view(Float64Array, "STEP_LOG")
  const rows = Array.from({ length: count }, (_, i) => [...log.slice(6 * i, 6 * i + 6)].join(" "))
  app.stop?.()
  return { rows, drawn: view(Float64Array, "DRAWN_AT")[0] }
}

const got = {
  ...(await runApp()),
  good: stamps(4500.25, 4600.5),
  missing: stamps(undefined, Number.NaN),
  text: stamps("4500", null),
  ahead: stamps(5000.5, Number.POSITIVE_INFINITY),
  early: stamps(12, 1000),
  late: stamps(300000000, 300000000.5, false, 400000000),
  kept: stamps(4000, 4500, true),
}
process.stdout.write(`${JSON.stringify(got)}\n`, () => process.exit(0))
