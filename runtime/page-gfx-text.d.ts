/**
 * The text half of `nish/page/gfx`: a hidden text box that has the focus while
 * a text field of the program does, and gives it what is typed, composed and
 * pasted. `startGfx` imports it for a module that links `nish/gfx/text`; a page
 * calls it itself only to run its own loop.
 */
import type { GfxInput } from "./page-gfx.mjs";

/** One edit: the text from `from` up to `to` becomes `text`. Both count UTF-16 units. */
export interface TextEdit {
  /** Where the replaced text starts. */
  readonly from: number;
  /** Where the replaced text ends. */
  readonly to: number;
  /** What takes its place. */
  readonly text: string;
}

/** What `createGfxText` takes. */
export interface GfxTextOptions {
  /** The canvas the program draws on. */
  readonly canvas: HTMLCanvasElement;
  /**
   * The module's storage.
   *
   * @returns the storage views by name
   */
  readonly storage: () => Record<string, ArrayLike<number>>;
  /** `byteRingOver` of `nish/page` over the module's `GFX_TEXT_RING`. */
  readonly ring: {
    /**
     * How long a record fits.
     *
     * @returns the bytes, or -1 for a full ring
     */
    free(): number;
    /**
     * Puts one record into the ring.
     *
     * @param record - its bytes
     * @returns whether it fit
     */
    push(record: Uint8Array): boolean;
  };
  /** What `createGfxInput` gave for the same module, whose events keep the text in its place among the keys. */
  readonly input: GfxInput;
  /** Called in each key's event, where a browser lets sound start. */
  readonly unlock: () => void;
}

/** A page's hidden text box, kept the same as the program's field. */
export interface GfxText {
  /** Tells the program what changed in the box: call it at the top of each frame. */
  poll(): void;
  /** Makes the box follow what the program did: call it once the frame is drawn. */
  after(): void;
  /**
   * Gives the box the focus while a field takes text.
   *
   * @returns whether a field does, and the canvas should not take the focus
   */
  hold(): boolean;
  /**
   * Whether the focus that the canvas lost or got went to or came from the box.
   *
   * @param e - the canvas's `blur` or `focus` event
   * @returns whether the window kept the focus
   */
  isNear(e: FocusEvent): boolean;
  /**
   * Adds the listeners the box needs.
   *
   * @param on - adds one listener, and takes it off when the game stops
   */
  listen(
    on: (target: EventTarget, type: string, listener: (e: Event) => void, options?: AddEventListenerOptions) => void,
  ): void;
  /** Takes the box off the page. */
  close(): void;
}

/**
 * The one edit that makes `was` into `now`. Where several would do, it is the
 * one that ends at the cursor, which is what was typed. It never stops between
 * the two halves of one character.
 *
 * @param was - the text before
 * @param now - the text after
 * @param cursor - where the cursor is in `now`
 * @returns the edit
 */
export declare function editBetween(was: string, now: string, cursor: number): TextEdit;

/**
 * Makes the hidden text box for a program's fields. It adds nothing to the page
 * until a field takes text.
 *
 * @param options - the canvas, the module's storage, and the rings to write to
 * @returns the box
 */
export declare function createGfxText(options: GfxTextOptions): GfxText;
