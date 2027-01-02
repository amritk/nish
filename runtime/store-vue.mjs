/**
 * `nish/vue`: a Vue composable over one signal of a `nish/store` store (WP97
 * S13), or over the store `nish/vite` makes of an entry (WP97 S6,
 * docs/wp97-web-frameworks.md, section 6).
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
 * Whether `next` is to be shown after `last`. The same object or function is,
 * since the call that changed the store may have changed what it holds.
 */
function changed(last, next) {
  return !Object.is(last, next) || Object(next) === next;
}

/**
 * Subscribes while the component is mounted. Neither hook runs in a server
 * render, which would leave a subscription behind on every request.
 * Subscribing reads again, so a change made between setup and mount is not lost.
 */
function whileMounted(subscribe) {
  let stop;
  onMounted(() => {
    stop = subscribe();
  });
  onUnmounted(() => stop?.());
}

/** A ref of the value of a signal of a `nish/store` store. */
function useSignal(signal) {
  const ref = shallowRef(signal.value);
  whileMounted(() =>
    signal.subscribe((value) => {
      ref.value = value;
    })
  );
  return ref;
}

/** A ref of what `read` makes of the store, set again after each change. */
function useStore(mod, read) {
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
  whileMounted(() => mod.subscribe(update));
  return ref;
}

/** Whether `source` is a signal: an entry may export a `value`, but only an entry has a `version`. */
function isSignal(source) {
  return "value" in source && !("version" in source);
}

/**
 * `useNish(signal)` or `useNish(store, read)`.
 * A store without `read` is not taken for a signal: it throws.
 */
export function useNish(source, read) {
  return read === undefined && isSignal(source) ? useSignal(source) : useStore(source, read);
}
