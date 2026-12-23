// What WP97 S6 will generate for a store entry, by hand: the wasm module's
// exports, a version that moves after a call that may write, and Svelte's
// `subscribe`. `count` is marked read-only and leaves the version alone.
import * as wasm from "../nish/counter"

let moved = 0
const subscribers = new Set()

export const count = () => wasm.count()

export const increment = () => {
  try {
    return wasm.increment()
  } finally {
    moved += 1
    for (const run of [...subscribers]) {
      run(store)
    }
  }
}

export const version = () => moved

export const subscribe = (run) => {
  // One entry per call, so a function subscribed twice is told twice.
  const entry = (m) => run(m)
  subscribers.add(entry)
  run(store)
  return () => {
    subscribers.delete(entry)
  }
}

/** The module as `nish/react` and its siblings take it. */
export const store = { count, increment, version, subscribe }
