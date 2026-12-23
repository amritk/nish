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
// Output goes the other way under the same memory: `control[2]` holds the cost
// of the output posted and not yet shown. The worker adds to it, the page
// subtracts once the terminal has taken the text, and past `OUTPUT_LIMIT` the
// worker sleeps until it does. Without that wait a program that prints in an
// endless loop posts faster than the terminal reads, and the tab runs out of
// memory. Outside a cross-origin isolated page there is no shared memory to
// wait on, so there the output is not held back.
//
// The page sends `{ wasm, control, data }` once; the worker answers
//   { type: "out", text, cost }          output, stderr in red
//   { type: "stdin" }                    the program is waiting to read
//   { type: "exit", status }             the program ended: its exit status, 134 for a trap

import { runModule } from "../pipeline.mjs"

/** The output cost that may wait to be shown before the program waits too. */
const OUTPUT_LIMIT = 256 * 1024
/** What a message costs beyond its text, so one-character writes are held back as well. */
const MESSAGE_COST = 64
/** The longest text one message carries: a longer write goes as several. */
const PIECE_LENGTH = 64 * 1024
/**
 * stderr's colour. It goes round a whole write here, not round each message in
 * the page: between two pieces it would break a character or an escape
 * sequence of the program's that the cut fell inside.
 */
const red = (text) => `\x1b[31m${text}\x1b[0m`

self.onmessage = async ({ data: message }) => {
  let status = 134
  try {
    const { wasm, control, data } = message
    const print = printer(new Int32Array(control))
    const stderr = (text) => print(red(text))
    const stdin = reader(new Int32Array(control), new Uint8Array(data))
    status = (await runModule(wasm, { stdout: print, stderr, stdin })).status
  } catch (error) {
    // A message the page got wrong, or a module that fails to instantiate,
    // never ran: say why, as a trap would, and still answer `exit`.
    const text = `${error instanceof Error ? error.message : String(error)}\n`
    self.postMessage({ type: "out", text: red(text), cost: 0 })
  }
  self.postMessage({ type: "exit", status })
}

/** Post output to the page, waiting while `OUTPUT_LIMIT` of it is still to be shown. */
const printer = (state) => (text) => {
  for (let from = 0; from < text.length; from += PIECE_LENGTH) {
    const piece = text.slice(from, from + PIECE_LENGTH)
    const cost = piece.length + MESSAGE_COST
    if (crossOriginIsolated) {
      for (let held = Atomics.load(state, 2); held >= OUTPUT_LIMIT; held = Atomics.load(state, 2)) {
        Atomics.wait(state, 2, held)
      }
      Atomics.add(state, 2, cost)
    }
    self.postMessage({ type: "out", text: piece, cost })
  }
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
