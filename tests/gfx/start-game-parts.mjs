// startGame with one part of the script's own on runtime/page-parts.mjs's
// table, stopped by its signal while that part is made: the page never runs,
// so its own stop() is not there to close the part. Run by
// tests/gfx/checks/parts.js in a process of its own, as startGame is async and
// the checks are not; it prints one JSON line. argv[2] and argv[3] are the
// page module and the parts module it imports.
const [, , pageUrl, partsUrl] = process.argv
const { startGame } = await import(pageUrl)
const { PARTS } = await import(partsUrl)

const log = []
const leaving = new AbortController()
PARTS.push({
  key: "TEST_one",
  option: "one",
  load: async () => () => {
    log.push("make")
    leaving.abort(new Error("the page left"))
    return "made"
  },
  close: (made) => log.push(`close ${made}`),
})
/** Four words of a 64 KiB memory each, which is all the page reads before its parts. */
const layout = Object.fromEntries(
  ["GAME_FRAME", "GAME_INFO", "GAME_INPUT", "GAME_SOUNDS", "GAME_SAMPLES", "TEST_one"].map((name, i) => [
    name,
    { at: 1024 * (i + 1), length: 16 },
  ])
)
const game = { init: () => {}, step: () => {}, draw: () => {}, memory: new WebAssembly.Memory({ initial: 1 }), layout }
let threw = null
try {
  // The smallest module there is: its header alone.
  await startGame({}, "data:application/wasm;base64,AGFzbQEAAAA=", {
    loader: { load: async () => game },
    signal: leaving.signal,
  })
} catch (e) {
  threw = String(e?.message ?? e)
}
console.log(JSON.stringify({ log, threw }))
