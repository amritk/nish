/**
 * `nish/solid`: a Solid primitive over one signal of a `nish/store` store
 * (WP97 S13), or over the store `nish/vite` makes of an entry (WP97 S6,
 * docs/wp97-web-frameworks.md, section 6).
 */
import * as solid from "solid-js";

// Solid 2 renamed `onMount` to `onSettled`. A named import of the one that is
// missing would not link, so both are looked up on the namespace.
const { createSignal, onCleanup, onMount, onSettled, untrack } = solid;
const whenMounted = onMount ?? onSettled;

/**
 * `read(mod)`, refused when it moved the store's version: `read` then calls an
 * export that counts as a write, and each change would ask for another read.
 */
function readStore(mod, read) {
  const version = mod.version();
  const value = read(mod);
  if (mod.version() !== version) {
    throw new Error("nish/solid: `read` called an export that counts as a write. Name the exports it calls in the entry's `readOnly`.");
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

/**
 * Subscribes while the component is mounted. Neither version of Solid runs this
 * in a server render, which would leave a subscription behind on every request.
 * Subscribing reads again, so a change made before the mount is not lost.
 */
function whileMounted(subscribe) {
  let stop;
  whenMounted(() => {
    stop = subscribe();
  });
  onCleanup(() => stop?.());
}

/** An accessor of the value of a signal of a `nish/store` store, which is never a function. */
function fromSignal(signal) {
  const [value, setValue] = createSignal(signal.value);
  whileMounted(() => signal.subscribe(setValue));
  return value;
}

/** An accessor of what `read` makes of the store, set again after each change. */
function fromStore(mod, read) {
  let last = readStore(mod, read);
  // The value is boxed: a new box is always a change to Solid, and a value that
  // is a function is not taken for one that computes the signal.
  const [box, setBox] = createSignal({ value: last });
  const update = () => {
    // The change may come from inside an effect, which must not depend on what
    // `read` reads.
    const next = untrack(() => readStore(mod, read));
    if (!changed(last, next)) return;
    last = next;
    setBox({ value: next });
  };
  whileMounted(() => mod.subscribe(update));
  return () => box().value;
}

/** Whether `source` is a signal: an entry may export a `value`, but only an entry has a `version`. */
function isSignal(source) {
  return "value" in source && !("version" in source);
}

/**
 * `createNish(signal)` or `createNish(store, read)`.
 * A store without `read` is not taken for a signal: it throws.
 */
export function createNish(source, read) {
  return read === undefined && isSignal(source) ? fromSignal(source) : fromStore(source, read);
}
