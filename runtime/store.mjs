/**
 * `nish/store` (WP97 S13): a store a page makes from a class exported by a Nish
 * entry (docs/guide/using-nish/store.md). It wraps what the loader gives for
 * that class, and keeps what the loader does not: the items of a list that did
 * not change, so that reading it again copies only the ones that did.
 */

/**
 * Frees a store the page let go of without `dispose`. It is a backstop: an
 * engine may run it late or never. A panic has ended every store of the entry,
 * and then freeing one throws, which here has nobody to catch it.
 */
const forgotten = new FinalizationRegistry((dispose) => {
  try {
    dispose();
  } catch {}
});

/**
 * How a list signal is read: the array of the last read until a stamp moves.
 * Then a new array, in which an item whose stamp was there before is the same
 * object as before. Both are frozen, since the next read hands them out again.
 */
function listReader(made, name) {
  let epoch;
  let stamps = [];
  let items;
  return () => {
    const list = made.signals[name];
    const nextEpoch = list.epoch();
    const next = list.stamps();
    const size = next.length;
    // A new epoch numbers the stamps anew, so an old one says nothing.
    const kept = nextEpoch === epoch ? stamps.length : 0;
    const shared = Math.min(kept, size);
    let head = 0;
    while (head < shared && stamps[head] === next[head]) head++;
    if (items !== undefined && nextEpoch === epoch && head === size && head === kept) return items;
    let tail = 0;
    while (tail < shared - head && stamps[kept - 1 - tail] === next[size - 1 - tail]) tail++;
    // Only what lies between the two unchanged ends is looked up by stamp.
    const moved = new Map();
    for (let i = head; i < kept - tail; i++) moved.set(stamps[i], items[i]);
    const copied = new Array(size);
    for (let i = 0; i < size; i++) {
      if (i < head) copied[i] = items[i];
      else if (i >= size - tail) copied[i] = items[i - size + kept];
      else copied[i] = moved.get(next[i]) ?? Object.freeze(list.item(i));
    }
    epoch = nextEpoch;
    stamps = next;
    items = Object.freeze(copied);
    return items;
  };
}

/** One signal of the store `made`, which it keeps alive, as the page reads it. */
function pageSignal(made, name) {
  const read = "stamps" in made.signals[name] ? listReader(made, name) : () => made.signals[name].read();
  return {
    get value() {
      return read();
    },
    subscribe(run) {
      const stop = made.signals[name].watch(() => run(read()));
      // The caller never gets `stop` when the first call throws.
      try {
        run(read());
      } catch (error) {
        stop();
        throw error;
      }
      return stop;
    },
  };
}

/** A new store of `cls`: its signals, its methods and `dispose`, on one object. */
export function createStore(cls) {
  if (typeof cls?.create !== "function") {
    throw new TypeError(
      "nish/store: createStore takes a store class imported from a Nish entry that the nish/vite plugin lists in `entries`."
    );
  }
  const made = cls.create();
  const store = {};
  // Each member reaches the store through `made`, so a page that keeps only
  // one of them keeps the store: `made` is what the registry watches.
  for (const name of Object.keys(made.signals)) store[name] = pageSignal(made, name);
  for (const name of Object.keys(made.actions)) store[name] = (...args) => made.actions[name](...args);
  if ("dispose" in store) {
    made.dispose();
    throw new TypeError("nish/store: a store class has no public member called `dispose`: that is how the page frees the store.");
  }
  store.dispose = () => made.dispose();
  forgotten.register(made, made.dispose);
  return store;
}
