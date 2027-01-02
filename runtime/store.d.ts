/**
 * `nish/store`: a store made from a class a Nish entry exports, as an object of
 * signals and methods (docs/guide/using-nish/store.md). The class is imported
 * through `nish/vite`.
 */
import type { ListSignal, Ref, Rt, Signal, Store } from "nish/signals";

/** One signal of a store. Svelte reads it as a store: `$items`. */
export interface PageSignal<T> {
  /**
   * What the signal holds now. A list gives the same array until the list
   * changes, and after that an unchanged item is still the same object, so
   * both compare with `===`. Lists and their items are frozen. Throws once the
   * store is disposed.
   */
  readonly value: T;
  /**
   * Calls `run` with the value at once and after each method call that changed
   * it. Returns what ends the subscription.
   */
  subscribe(run: (value: T) => void): () => void;
}

/** An item of a list on the page: its public fields. Its methods stay in Nish. */
export type PageItem<T> = T extends string
  ? T
  : { readonly [K in keyof T as T[K] extends (...args: never[]) => unknown ? never : K]: T[K] };

/** What the page has for one public member of a store class. */
export type PageMember<T> =
  T extends ListSignal<infer Item>
    ? PageSignal<readonly PageItem<Item>[]>
    : T extends Ref<infer Value> | Signal<infer Value>
      ? PageSignal<Value>
      : T;

/**
 * A store of class `C`: each public signal as a `PageSignal`, each public
 * method, and `dispose`. None of them needs `this`, so they can be taken apart.
 */
export type PageStore<C> = { readonly [K in keyof C]: PageMember<C[K]> } & {
  /**
   * Frees the store and ends its subscriptions. Every later use of it throws,
   * except another `dispose`, which does nothing.
   */
  dispose(): void;
};

/**
 * Makes a store of a class that a Nish entry exports. Called once in a module,
 * it is one store for the page; each further call is a store of its own. The
 * stores of one entry share its WebAssembly instance, so a panic ends them all.
 */
export declare function createStore<C>(cls: new (rt: Rt, ...stores: Store<any>[]) => C): PageStore<C>;
