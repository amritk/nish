/**
 * The signal of a `nish/store` store, on its own: the hooks of `nish/react`,
 * `nish/vue` and `nish/solid` name this type, and a page that uses them without
 * `"types": ["nish"]` must not get the language's declarations through it. So
 * this file imports nothing.
 */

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
