/**
 * The page's half of `nish/host/save`: keeps a wasm module's save in the
 * browser's `localStorage` through its `SAVE_CTRL` and `SAVE_TEXT` storage.
 * `nish/page/game` and `nish/page/gfx` attach it to a module that has them,
 * with the page's `save` option.
 */
/** A module whose save is kept. */
export interface SaveModule {
  /** The module's memory. */
  readonly memory: WebAssembly.Memory;
  /** The generated loader's `layout`, with the two `SAVE_` entries. */
  readonly layout: Readonly<Record<string, unknown>>;
}

/** What `attachSave` answers. */
export interface SavePump {
  /** Stores the text the module wrote since the last call, if it wrote one. Called after the module steps. */
  afterStep(): void;
  /** Stores a text still waiting, and stops listening for the page being left. */
  close(): void;
}

/**
 * Reads the save called `name` into `module`'s storage, and stores what the
 * module writes there: after a step, when the page is left, and at `close`.
 * Call it before the module starts, so the module can read the save in its
 * setup. Where the browser blocks storage, the module is told that there is
 * nowhere to keep a save.
 *
 * @param module - the loaded module: its memory and its layout
 * @param name - the save's name, kept under `nish:<name>`: 1 to 64 lowercase
 *   letters, digits and `-`, starting with a letter or a digit, and not a name
 *   Windows keeps for a device. Absent, nothing is kept.
 * @returns the pump: `afterStep` after each step, `close` at the end
 * @throws RangeError when `name` breaks that rule, or a `SAVE_` layout entry is not the storage `nish/host/save` keeps
 * @throws Error when the layout has `SAVE_CTRL` without `SAVE_TEXT`
 */
export declare function attachSave(module: SaveModule, name?: string): SavePump;
