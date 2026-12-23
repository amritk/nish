// The spike's component: React renders, and the wasm module holds the number.
import { useRef, useSyncExternalStore } from "react"

import { store } from "./counter-store.mjs"

/** What `nish/react`'s `useNish` will be: the snapshot is read once per version. */
const useNish = (mod, read) => {
  const cache = useRef({ version: -1, value: undefined })
  const snapshot = () => {
    const version = mod.version()
    if (cache.current.version !== version) {
      cache.current = { version, value: read(mod) }
    }
    return cache.current.value
  }
  return useSyncExternalStore(mod.subscribe, snapshot, snapshot)
}

export const Counter = () => {
  const count = useNish(store, (m) => m.count())
  return (
    <button type="button" onClick={store.increment}>
      count is {count}
    </button>
  )
}
