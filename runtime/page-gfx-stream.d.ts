/**
 * The stream half of `nish/page/gfx`: the blocks `nish/gfx/stream` queues,
 * played with WebAudio one after another. `startGfx` imports it for a module
 * that links `nish/gfx/stream`; a page calls it itself only to run its own
 * loop.
 */
import type { GfxAudioOutput } from "./page-gfx-audio.mjs";

/** Frames in a second of the stream: the `rate` to make its output with. */
export declare const STREAM_RATE: number;

/** What `createGfxStream` takes. */
export interface GfxStreamOptions {
  /**
   * The module's storage.
   *
   * @returns the storage views by name
   */
  readonly storage: () => Record<string, ArrayLike<number>>;
  /** What to play into, shared with `createGfxAudio` when the game has sounds too. */
  readonly output: GfxAudioOutput;
  /**
   * The clock blocks are dropped by while no context runs, in milliseconds: `performance.now()` by default.
   *
   * @returns the time now
   */
  readonly now?: () => number;
}

/** A game's stream, played. */
export interface GfxStream {
  /** Schedules the frames queued since the last call: call it before and after each frame. */
  play(): void;
  /** Stops what is scheduled. The output is closed by its own `close()`. */
  close(): void;
}

/**
 * Makes the player for a game's stream.
 *
 * @param options - the module's storage, the output, and for a check the clock
 * @returns the player
 */
export declare function createGfxStream(options: GfxStreamOptions): GfxStream;
