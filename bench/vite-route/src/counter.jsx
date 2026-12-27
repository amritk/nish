// The spike's component: React renders, and the wasm module holds the number.
import { useMemo, useSyncExternalStore } from "react"

import { store } from "./counter-store.mjs"

/**
 * What `nish/react`'s `useNish` will be: `read` runs once per version, and
 * again when `mod` or `read` itself changes, since `read` may close over a prop.
 * A `read` that moves the version would render without end, so it throws.
 */
const useNish = (mod, read) => {
  const snapshot = useMemo(() => {
    let seen = -1
    let value
    return () => {
      const version = mod.version()
      if (seen !== version) {
        value = read(mod)
        if (mod.version() !== version) {
          throw new Error("useNish: read moved the store's version; name the exports it calls in readOnly")
        }
        seen = version
      }
      return value
    }
  }, [mod, read])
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
