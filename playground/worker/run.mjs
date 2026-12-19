// The run worker: one per Run, so Stop is `terminate()` and a program that
// never returns costs nothing past it. It runs the linked module under
// `web/wasi.mjs` and streams what the program writes back to the page as it
// writes it.
//
// stdin is a SharedArrayBuffer, which is why the page is served
// cross-origin isolated (COOP and COEP): a WASI read is synchronous, so the
// worker asks the page for input and sleeps in `Atomics.wait` until the page
// has put a line in `data`, its length in `control[1]` and 1 in `control[0]`.
// A length of 0 is the end of input (Ctrl-D), after which every read answers empty.
//
// The page sends `{ wasm, control, data }` once; the worker answers
//   { type: "out", stream: "stdout" | "stderr", text }
//   { type: "stdin" }                    the program is waiting to read
//   { type: "exit", status }             the program ended: its exit status, 134 for a trap

import { runModule } from "../pipeline.mjs"

self.onmessage = async ({ data: message }) => {
  const stdout = (text) => self.postMessage({ type: "out", stream: "stdout", text })
  const stderr = (text) => self.postMessage({ type: "out", stream: "stderr", text })
  let status = 134
  try {
    const { wasm, control, data } = message
    const stdin = reader(new Int32Array(control), new Uint8Array(data))
    status = (await runModule(wasm, { stdout, stderr, stdin })).status
  } catch (error) {
    // A message the page got wrong, or a module that fails to instantiate,
    // never ran: say why, as a trap would, and still answer `exit`.
    stderr(`${error instanceof Error ? error.message : String(error)}\n`)
  }
  self.postMessage({ type: "exit", status })
}

/** The program's stdin over the page's shared `state` and `shared` buffers. */
const reader = (state, shared) => {
  let held = new Uint8Array(0)
  let ended = false
  /** At most `room` bytes of input, asking the page for more when none is held. */
  return (room) => {
    if (held.length === 0 && !ended) {
      Atomics.store(state, 0, 0)
      self.postMessage({ type: "stdin" })
      Atomics.wait(state, 0, 0)
      const length = Atomics.load(state, 1)
      ended = length === 0
      held = shared.slice(0, length)
    }
    const given = held.slice(0, room)
    held = held.subarray(given.length)
    return given
  }
}
