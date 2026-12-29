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

/**
 * Whether `next` is to be shown after `last`. The same object or function is,
 * since the call that changed the store may have changed what it holds.
 */
function changed(last, next) {
  return !Object.is(last, next) || Object(next) === next;
}

/** What `read` makes of the store, and a new render when that changes. */
export function useNish(mod, read) {
  // React asks for the snapshot several times a render and renders again when
  // two answers differ, so a `read` that builds an array is run once a version.
  // A new `read` is a new cache: it may close over a prop that changed. React
  // compares by identity, so the value is boxed: a new box is a new render, also
  // for the same object with new contents.
  const snapshot = useMemo(() => {
    let seen;
    let box;
    return () => {
      const version = mod.version();
      if (seen !== version) {
        const value = readStore(mod, read);
        if (box === undefined || changed(box.value, value)) box = { value };
        seen = version;
      }
      return box;
    };
  }, [mod, read]);
  return useSyncExternalStore(mod.subscribe, snapshot, snapshot).value;
}
