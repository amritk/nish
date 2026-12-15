/**
 * `nish/page`: the page-side helpers for a wasm module built with
 * `--profile wasm-host` (docs/guide/using-nish/interop.md).
 */

/**
 * The objects a host module hands the program as `HostHandle<"kind">` values.
 * Slot 0 is "none" and is never handed out; `get` and `take` throw a
 * RangeError on a handle that names no object.
 */
export declare class HostTable<T> {
  /** Stores `value` and answers its handle, never 0, typed as the handle the caller returns. */
  add<H extends number = number>(value: T): H;
  /** The object `handle` names. */
  get(handle: number): T;
  /** Removes the object `handle` names and answers it. */
  take(handle: number): T;
  /** How many objects the table holds. */
  readonly size: number;
}

/** A `layout` entry the loader answers for module storage. */
export interface RingField {
  readonly at: number;
  readonly length: number;
}

/** The page's half of a `nish/host/ring` ring. */
export interface Ring {
  /** The number of slots, the storage's length less two. */
  readonly capacity: number;
  /** The words put and not yet taken. */
  size(): number;
  /** The words `push` would still take. */
  free(): number;
  /** Puts `word` (an i32) at the tail; false, and nothing changed, when full. */
  push(word: number): boolean;
  /** Takes the word at the head; 0, and nothing changed, when empty. */
  shift(): number;
  /** Empties the ring. */
  clear(): void;
}

/** The ring held in module storage `field` of the loaded module's `memory`. */
export declare function ringOver(memory: { readonly buffer: ArrayBuffer }, field: RingField): Ring;

/** The page's half of a `nish/host/ring` byte ring: whole records of bytes through a `u8[]` of module storage. */
export interface ByteRing {
  /** The number of slots, the storage's length less eight. */
  readonly capacity: number;
  /** The longest record `push` would take now, or -1 when not even an empty one fits. */
  free(): number;
  /** Puts `record` at the tail as one record; false, and nothing changed, when it does not fit. */
  push(record: Uint8Array): boolean;
  /** The next record's length; -1 when empty, -3 when what waits is not a record. Changes nothing. */
  peekLength(): number;
  /**
   * Takes the record at the head into `dst` from `at` (0 when left out) and
   * answers its length; -1 when empty, -2 when `dst` from `at` is too short
   * (the record stays queued), -3 when the ring was corrupt and has been
   * emptied.
   */
  shift(dst: Uint8Array, at?: number): number;
}

/** The byte ring held in module storage `field` (a `u8[]`) of the loaded module's `memory`. */
export declare function byteRingOver(memory: { readonly buffer: ArrayBuffer }, field: RingField): ByteRing;

/** A panic as the loader reports it. */
export interface PagePanic {
  readonly message: string;
}

/** The default `onPanic`: `console.error("nish: " + panic.message)`. */
export declare function reportPanic(panic: PagePanic): void;
