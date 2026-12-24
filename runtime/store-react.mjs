/**
 * `nish/react` (WP97 S6): a React hook over the store `nish/vite` makes of an
 * entry (docs/wp97-web-frameworks.md, section 6).
 */
import { useMemo, useSyncExternalStore } from "react";

/**
 * `read(mod)`, refused when it moved the store's version: `read` then calls an
 * export that counts as a write, and each change would ask for another read.
 */
function readStore(mod, read) {
  const version = mod.version();
  const value = read(mod);
  if (mod.version() !== version) {
    throw new Error("nish/react: `read` called an export that counts as a write. Name the exports it calls in the entry's `readOnly`.");
  }
  return value;
}

/** What `read` makes of the store, and a new render when that changes. */
export function useNish(mod, read) {
  // React asks for the snapshot several times a render and renders again when
  // two answers differ, so a `read` that builds an array is run once a version.
  // A new `read` is a new cache: it may close over a prop that changed.
  const snapshot = useMemo(() => {
    let seen;
    let value;
    return () => {
      const version = mod.version();
      if (seen !== version) {
        value = readStore(mod, read);
        seen = version;
      }
      return value;
    };
  }, [mod, read]);
  return useSyncExternalStore(mod.subscribe, snapshot, snapshot);
}
