/**
 * The audio half of `nish/page/gfx`: `nish/gfx/audio`'s sounds and voices
 * played with WebAudio. `startGfx` imports it for a module that links
 * `nish/gfx/audio`; a page calls it itself only to run its own loop.
 */

/** What `createGfxAudioOutput` takes. */
export interface GfxAudioOutputOptions {
  /** The `AudioContext` class: the page's own by default. */
  readonly Context?: unknown;
  /** The sample rate to ask the browser for, in Hz: its own choice by default. */
  readonly rate?: number;
}

/** What a game's sounds are played into: one `AudioContext`, its master gain and its limit. */
export interface GfxAudioOutput {
  /**
   * The context every sound plays in.
   *
   * @returns the `AudioContext`, or `null` before the first `unlock()`
   */
  context(): unknown;
  /**
   * The node to connect a sound to.
   *
   * @returns the master `GainNode`, or `null` before the first `unlock()`
   */
  master(): unknown;
  /** Makes or resumes the `AudioContext`: call it in a pointer, key or pad press. */
  unlock(): void;
  /**
   * Sets the master gain from the mute and the master volume.
   *
   * @param audio - the module's `GFX_AUDIO`, or `undefined` for one that keeps none, which plays at full volume
   */
  level(audio: ArrayLike<number> | undefined): void;
  /** Closes the `AudioContext`. */
  close(): void;
}

/**
 * Makes what `nish/gfx/audio`'s voices and `nish/gfx/stream`'s blocks play into.
 *
 * @param options - the sample rate, and for a check the `AudioContext` class
 * @returns the output
 */
export declare function createGfxAudioOutput(options?: GfxAudioOutputOptions): GfxAudioOutput;

/** What `createGfxAudio` takes. */
export interface GfxAudioOptions {
  /**
   * The module's storage.
   *
   * @returns the storage views by name
   */
  readonly storage: () => Record<string, ArrayLike<number>>;
  /** The `AudioContext` class: the page's own by default. Unused with `output`. */
  readonly Context?: unknown;
  /** The output to play into: one of its own by default. */
  readonly output?: GfxAudioOutput;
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
