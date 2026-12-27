/**
 * The page's half of `nish/host/device`: vibrates the phone and opens the
 * system's share sheet for a wasm module through its `DEVICE_CTRL`,
 * `DEVICE_TITLE` and `DEVICE_TEXT` storage. `nish/page/game` and
 * `nish/page/gfx` attach it to a module that has them; it takes no option.
 */
/** A module whose requests are acted on. */
export interface DeviceModule {
  /** The module's memory. */
  readonly memory: WebAssembly.Memory;
  /** The generated loader's `layout`, with the three `DEVICE_` entries. */
  readonly layout: Readonly<Record<string, unknown>>;
}

/** What `attachDevice` answers. */
export interface DevicePump {
  /** Acts on what the module asked for since the last call. Called before the module steps. */
  beforeStep(): void;
  /**
   * Stops waiting for a tap. A share sheet already open stays open, and how it
   * ends is not written to the module's memory.
   */
  close(): void;
}

/**
 * Vibrates and shares for `module`. Writes `DEVICE_UNSUPPORTED` into its
 * storage at once when the browser has no share sheet for this page.
 *
 * @param module - the loaded module: its memory and its layout
 * @returns the pump: `beforeStep` before each step, `close` at the end
 * @throws RangeError when a `DEVICE_` layout entry is not the storage `nish/host/device` keeps
 * @throws Error when the layout has `DEVICE_CTRL` without the other two
 */
export declare function attachDevice(module: DeviceModule): DevicePump;
