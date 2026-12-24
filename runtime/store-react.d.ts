/**
 * `nish/react`: a React hook over a `nish/vite` store
 * (docs/guide/using-nish/interop.md). `react` 18 or later is a peer.
 */
import type { NishStore } from "./vite.js";

/**
 * What `read` makes of the store, rendered again when a call to one of its
 * exports changes that. `read` calls only exports the entry's `readOnly`
 * names, and throws otherwise. It runs again when the store changes or `read`
 * is a new function, so it may close over props and state, and may return a
 * new array or object each time. The server render reads the store as it is.
 */
export declare function useNish<M, T>(mod: NishStore<M>, read: (m: M) => T): T;
