/**
 * `nish/react`: a React hook over one signal of a `nish/store` store (WP97
 * S13), or over the store `nish/vite` makes of an entry (WP97 S6,
 * docs/wp97-web-frameworks.md, section 6).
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

/** The value of a signal of a `nish/store` store, and a new render when it changes. */
function useSignal(signal) {
  const snapshot = () => signal.value;
  return useSyncExternalStore(signal.subscribe, snapshot, snapshot);
}

/** What `read` makes of the store, and a new render when that changes. */
function useStore(mod, read) {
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

/** Whether `source` is a signal: an entry may export a `value`, but only an entry has a `version`. */
function isSignal(source) {
  return "value" in source && !("version" in source);
}

/**
 * `useNish(signal)` or `useNish(store, read)`. A component keeps to one of them, so its
 * hooks keep their order.
 * A store without `read` is not taken for a signal: it throws.
 */
export function useNish(source, read) {
  return read === undefined && isSignal(source) ? useSignal(source) : useStore(source, read);
}
