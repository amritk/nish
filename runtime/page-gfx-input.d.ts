/**
 * The mouse-look half of `nish/page/gfx`: the pointer lock, the locked
 * mouse's motion, keys by position and the device's orientation, written as
 * `nish/gfx/input`'s records. `startGfx` imports it for a module that reads
 * input; a page calls it itself only to run its own loop.
 */

/** What `createGfxLook` takes. */
export interface GfxLookOptions {
  /** The canvas the pointer is locked on, and whose keys and motion are read. */
  readonly canvas: HTMLCanvasElement;
  /**
   * The module's `GFX_POINTER_LOCK`.
   *
   * @returns its one word, 1 while the program asks for the pointer, or null
   */
  readonly lock: () => ArrayLike<number> | null;
  /** True when the page lets the program read the device's angles. */
  readonly orientation: boolean;
  /**
   * Gives the time word of the record `e` brings, as `GfxInput.stamp` does.
   * Without it a record says when it was written.
   *
   * @returns eighths of a millisecond on the app's clock
   */
  readonly stamp?: (e: Event) => number;
  /**
   * Writes one record after every kept one.
   *
   * @returns false when the ring is full
   */
  readonly push: (
    type: number,
    what: number,
    code: number,
    modifiers: number,
    action: number,
    x: number,
    y: number,
    at?: number,
  ) => boolean;
  /**
   * Writes one record, or keeps it until the ring has room.
   *
   * @param name - what the record replaces: a later one of the same name takes its place
   * @param record - its words: seven, and an eighth for when it happened, which is now without one
   */
  readonly keep: (name: string, record: readonly number[]) => void;
  /**
   * Reads the modifiers of a key event.
   *
   * @returns the bits a record carries
   */
  readonly modifiers: (e: KeyboardEvent) => number;
  /** Called when `poll` has something to write, so a waiting loop draws. */
  readonly onEvent: () => void;
}

/** What feeds a mouse look, physical keys and the orientation to a module. */
export interface GfxLook {
  /**
   * Registers the key, blur and lock listeners.
   *
   * @param on - adds one listener, and later takes it off again
   */
  listen(on: (target: EventTarget, type: string, f: (e: never) => void) => void): void;
  /** Asks for the lock and the orientation: call it in a pointer press or its end, or a key press. */
  gesture(e: Event): void;
  /**
   * Whether the locked mouse's motion stands in for a pointer record.
   *
   * @returns true for a mouse's event under the lock, whose record is not to be written
   */
  move(e: PointerEvent): boolean;
  /** Writes the frame's motion and angles: call it before the program reads its input. */
  poll(): void;
  /** Gives the pointer back once the program stops asking for it: call it after the program's frame. */
  after(): void;
  /** Gives the pointer back and stops listening to the device. */
  close(): void;
}

/**
 * Makes what feeds a mouse look to a module.
 *
 * @param options - the canvas, the module's lock word, and how a record is written
 * @returns the look
 */
export declare function createGfxLook(options: GfxLookOptions): GfxLook;
