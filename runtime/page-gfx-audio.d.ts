/**
 * The audio half of `nish/page/gfx`: `nish/gfx/audio`'s sounds and voices
 * played with WebAudio. `startGfx` imports it for a module that links
 * `nish/gfx/audio`; a page calls it itself only to run its own loop.
 */

/** What `createGfxAudio` takes. */
export interface GfxAudioOptions {
  /**
   * The module's storage.
   *
   * @returns the storage views by name
   */
  readonly storage: () => Record<string, ArrayLike<number>>;
  /** The `AudioContext` class: the page's own by default. */
  readonly Context?: unknown;
  /**
   * The clock a voice's length is timed by, in milliseconds: `performance.now()` by default.
   *
   * @returns the time now
   */
  readonly now?: () => number;
}

/** What plays a game's sounds. */
export interface GfxAudio {
  /** Makes or resumes the `AudioContext`: call it in a pointer, key or pad press. */
  unlock(): void;
  /** Starts and stops the voices the module asked for since the last call. */
  play(): void;
  /** Stops every voice and closes the `AudioContext`. */
  close(): void;
}

/**
 * Makes what plays `nish/gfx/audio`'s voices.
 *
 * @param options - the module's storage, and for a check the `AudioContext` class and the clock
 * @returns the player
 */
export declare function createGfxAudio(options: GfxAudioOptions): GfxAudio;
