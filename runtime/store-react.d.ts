/**
 * `nish/react`: a React hook over a signal of a `nish/store` store, or over the
 * store `nish/vite` makes of a whole entry
 * (docs/guide/using-nish/store.md). `react` 18 or later is a peer.
 */
import type { PageSignal } from "./store-signal.js";
import type { NishStore } from "./vite.js";

/**
 * What the signal holds, rendered again when a method of its store changes it
 * and not when one changes another signal. The server render reads it as it is.
 */
export declare function useNish<T>(signal: PageSignal<T>): T;
/**
 * What `read` makes of the store, rendered again when a call to one of its
 * exports changes that. `read` calls only exports the entry's `readOnly`
 * names, and throws otherwise. It runs again when the store changes or `read`
 * is a new function, so it may close over props and state, and may return a
 * new array or object each time. The server render reads the store as it is.
 */
export declare function useNish<M, T>(mod: NishStore<M>, read: (m: M) => T): T;
