/**
 * `nish/vue`: a Vue composable over a signal of a `nish/store` store, or over
 * the store `nish/vite` makes of a whole entry
 * (docs/guide/using-nish/store.md). `vue` 3 is a peer.
 */
import type { ShallowRef } from "vue";
import type { PageSignal } from "./store-signal.js";
import type { NishStore } from "./vite.js";

/**
 * A ref of what the signal holds, set again while the component is mounted each
 * time a method of its store changes it. Only its type is read-only: a write to
 * it does not reach the store. Call it in a component's setup.
 */
export declare function useNish<T>(signal: PageSignal<T>): Readonly<ShallowRef<T>>;
/**
 * A ref of what `read` makes of the store, set again when a call to one of its
 * exports changes the store. Call it in a component's setup. `read` calls only
 * exports the entry's `readOnly` names, and throws otherwise. It runs at setup
 * and after each change to the store, not when a prop or a ref it reads
 * changes: read those in a `computed` over the ref.
 */
export declare function useNish<M, T>(mod: NishStore<M>, read: (m: M) => T): Readonly<ShallowRef<T>>;
