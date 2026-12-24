/**
 * `nish/solid` (WP97 S6): a Solid primitive over the store `nish/vite` makes
 * of an entry (docs/wp97-web-frameworks.md, section 6).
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
 * Whether `next` is to be shown after `last`. The same object is, since the
 * call that changed the store may have changed what it holds.
 */
function changed(last, next) {
  return !Object.is(last, next) || (typeof next === "object" && next !== null);
}

/** An accessor of what `read` makes of the store, set again after each change. */
export function createNish(mod, read) {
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
  // Neither version runs this in a server render, which would leave a
  // subscription behind on every request. Subscribing reads again, so a change
  // made before the mount is not lost.
  let stop;
  whenMounted(() => {
    stop = mod.subscribe(update);
  });
  onCleanup(() => stop?.());
  return () => box().value;
}
