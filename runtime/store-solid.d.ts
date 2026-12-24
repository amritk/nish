/**
 * `nish/solid`: a Solid primitive over a `nish/vite` store
 * (docs/guide/using-nish/interop.md). `solid-js` 1 or 2 is a peer.
 */
import type { Accessor } from "solid-js";
import type { NishStore } from "./vite.js";

/**
 * An accessor of what `read` makes of the store, set again when a call to one
 * of its exports changes the store. Call it in a component. `read` calls only
 * exports the entry's `readOnly` names, and throws otherwise. It runs once in
 * the component and after each change to the store, not when a signal it reads
 * changes: read those in a `createMemo` over the accessor.
 *
 * Solid 1 runs an effect inside the call that changed what it reads, where the
 * store refuses a write: an effect that writes back does it in a
 * `queueMicrotask`.
 */
export declare function createNish<M, T>(mod: NishStore<M>, read: (m: M) => T): Accessor<T>;
