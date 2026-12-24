/**
 * `nish/vue`: a Vue composable over a `nish/vite` store
 * (docs/guide/using-nish/interop.md). `vue` 3 is a peer.
 */
import type { ShallowRef } from "vue";
import type { NishStore } from "./vite.js";

/**
 * A ref of what `read` makes of the store, set again when a call to one of its
 * exports changes the store. Call it in a component's setup. `read` calls only
 * exports the entry's `readOnly` names, and throws otherwise. It runs at setup
 * and after each change to the store, not when a prop or a ref it reads
 * changes: read those in a `computed` over the ref.
 */
export declare function useNish<M, T>(mod: NishStore<M>, read: (m: M) => T): Readonly<ShallowRef<T>>;
