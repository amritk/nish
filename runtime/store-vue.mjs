/**
 * `nish/vue` (WP97 S6): a Vue composable over the store `nish/vite` makes of
 * an entry (docs/wp97-web-frameworks.md, section 6).
 */
import { onMounted, onUnmounted, shallowRef, triggerRef } from "vue";

/**
 * `read(mod)`, refused when it moved the store's version: `read` then calls an
 * export that counts as a write, and each change would ask for another read.
 */
function readStore(mod, read) {
  const version = mod.version();
  const value = read(mod);
  if (mod.version() !== version) {
    throw new Error("nish/vue: `read` called an export that counts as a write. Name the exports it calls in the entry's `readOnly`.");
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

/** A ref of what `read` makes of the store, set again after each change. */
export function useNish(mod, read) {
  let last = readStore(mod, read);
  const ref = shallowRef(last);
  const update = () => {
    const next = readStore(mod, read);
    if (!changed(last, next)) return;
    ref.value = next;
    // Vue compares by identity, so the same object has to be announced.
    if (last === next) triggerRef(ref);
    last = next;
  };
  // Neither hook runs in a server render, which would leave a subscription
  // behind on every request. Subscribing reads again, so a change made
  // between setup and mount is not lost.
  let stop;
  onMounted(() => {
    stop = mod.subscribe(update);
  });
  onUnmounted(() => stop?.());
  return ref;
}
