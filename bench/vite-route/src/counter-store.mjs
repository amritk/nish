// What WP97 S6 will generate for a store entry, by hand: the wasm module's
// exports, a version that moves after a call that may write, and Svelte's
// `subscribe`. `count` is marked read-only and leaves the version alone. A call
// that would move the version while subscribers are being told throws, because
// telling them again would never end.
import * as wasm from "../nish/counter"

let moved = 0
let telling = false
const subscribers = new Set()

const tell = (runs) => {
  // A subscriber may subscribe another, so the outer telling outlives the inner.
  const outer = telling
  telling = true
  try {
    for (const run of runs) {
      run(store)
    }
  } finally {
    telling = outer
  }
}

export const count = () => wasm.count()

export const increment = () => {
  if (telling) {
    throw new Error("increment was called by a subscriber; if it only reads, name it in readOnly")
  }
  try {
    return wasm.increment()
  } finally {
    moved += 1
    tell([...subscribers])
  }
}

export const version = () => moved

export const subscribe = (run) => {
  // One entry per call, so a function subscribed twice is told twice.
  const entry = (m) => run(m)
  tell([entry])
  subscribers.add(entry)
  return () => {
    subscribers.delete(entry)
  }
}

/** The module as `nish/react` and its siblings take it. */
export const store = { count, increment, version, subscribe }
