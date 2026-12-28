/**
 * The screen half of `nish/page/gfx`: filling the screen for
 * `App.fullscreen`, the wake lock `App.keepAwake` asks for, the landscape
 * lock `App.landscape` asks for, and the edges of the canvas the phone
 * covers, written as `nish/gfx/input` reads them. `startGfx` imports it for a
 * game that sets `keepAwake` or `fullscreen` or reads input; a page calls it
 * itself only to run its own loop.
 */

/** What `createGfxScreen` takes. */
export interface GfxScreenOptions {
  /** The game's canvas. */
  readonly canvas: HTMLCanvasElement;
  /**
   * The module's `GFX_SAFE_EDGES`.
   *
   * @returns its four words, the left, top, right and bottom edge, or null
   */
  readonly edges: () => Int32Array | null;
  /** Whether a press or a tap fills the screen with the canvas. */
  readonly fullscreen: boolean;
  /** Whether to hold a screen wake lock while the page shows. */
  readonly keepAwake: boolean;
  /** Whether to hold the screen in landscape while the canvas fills it. */
  readonly landscape: boolean;
  /** Called when an edge changed, so a waiting loop draws. */
  readonly onEvent: () => void;
}

/** What keeps a game's screen on, turns it and measures its edges. */
export interface GfxScreen {
  /**
   * Takes the wake lock, measures the edges, and registers the listeners that
   * do so again, fill the screen and turn it. Call it after the page's own
   * listeners for a press: filling the screen uses the gesture up.
   *
   * @param on - adds one listener, and later takes it off again
   */
  listen(on: (target: EventTarget | undefined, type: string, f: (e: never) => void) => void): void;
  /** Measures the covered edges: call it once the canvas has a new size. */
  measure(): void;
  /** Gives both locks back, one granted later included, and takes the measuring element away. */
  close(): void;
}

/**
 * Makes what looks after a game's screen.
 *
 * @param options - the canvas, the module's edges and the three settings
 * @returns the screen
 */
export declare function createGfxScreen(options: GfxScreenOptions): GfxScreen;
