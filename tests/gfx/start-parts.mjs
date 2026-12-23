// startGfx over a stand-in game with a part of the script's own pushed onto
// runtime/page-parts.mjs's table: what S11 and S12 of WP111 each do in
// earnest. Run by tests/gfx/checks/parts.js in a process of its own, as
// startGfx is async and the checks are not; it prints one JSON line. argv[2]
// and argv[3], when given, are the page module and the parts module it
// imports, to run instead of the two in runtime/.
import { fakePage, gfxModule } from "./fake-page.mjs"

const { startGfx } = await import(process.argv[2] ?? "../../runtime/page-gfx.mjs")
const { PARTS } = await import(process.argv[3] ?? "../../runtime/page-parts.mjs")

const { gpu, canvas, runFrame } = fakePage()
let log = []
/** Logs `what`, once for a run of the same call: a frame's step count is the clock's. */
const say = (what) => {
  if (log.at(-1) !== what) {
    log.push(what)
  }
}
/** A part whose every hook logs its name, its call and what its maker answered. */
const part = (name, load) => ({
  key: `TEST_${name}`,
  option: name,
  load: load ?? (async () => (module, option) => {
    say(`${name} make ${option} ${module === game}`)
    return `made-${name}`
  }),
  beforeStep: (made) => say(`${name} before ${made}`),
  afterStep: (made) => say(`${name} after ${made}`),
  close: (made) => say(`${name} close ${made}`),
})
const module = gfxModule()
module.layout.TEST_one = { at: 2048, length: 1 }
module.layout.TEST_two = { at: 2052, length: 1 }
const game = {
  start: () => say("start"),
  step: () => say("step"),
  update: () => say("update"),
  draw: () => say("draw"),
  ...module,
}
const errors = []
/** Starts the game with `extra` pushed on the table; answers it running, or the error's message. */
const start = async (extra) => {
  const kept = PARTS.length
  PARTS.push(...extra)
  try {
    return await startGfx(canvas, "http://page.test/main.wasm", {
      loader: { load: async () => game },
      gpu,
      one: "first",
      two: "second",
      onError: (e) => errors.push(String(e?.message ?? e)),
    })
  } catch (e) {
    return String(e?.message ?? e)
  } finally {
    PARTS.length = kept
  }
}
const take = () => {
  const taken = log
  log = []
  return taken
}

const answer = {}
const running = await start([
  part("one"),
  part("two"),
  // No storage of the game's asks for this one.
  part("absent", async () => {
    say("absent load")
    return () => null
  }),
])
answer.made = take()
for (let i = 0; i < 4 && !log.includes("step"); i++) {
  take()
  // A frame the GPU has not finished holds the next one back.
  await new Promise(setImmediate)
  runFrame()
}
answer.frame = take()
running.stop?.()
running.stop?.()
answer.closed = take()
// A file that cannot be fetched.
answer.unloaded = await start([part("one"), part("two", () => Promise.reject(new TypeError("no such file")))])
answer.unloadedLog = take()
// A part that refuses the module, after one that did not.
answer.refused = await start([
  part("one"),
  part("two", async () => () => {
    throw new Error("two refuses this module")
  }),
])
answer.refusedLog = take()
answer.errors = errors
console.log(JSON.stringify(answer))
