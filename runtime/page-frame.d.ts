/**
 * `nish/page/frame`: puts a wasm module's 0xRRGGBB framebuffer on a canvas
 * through WebGPU, and runs a fixed-step loop that renders on every animation
 * frame (docs/guide/using-nish/interop.md). There is no other way of drawing:
 * a page whose browser offers no WebGPU shows `nish/page/gfx-help`'s screen.
 */

/** What `createPresenter` takes beyond the canvas. */
export interface PresenterOptions {
  /**
   * Called once when the GPU stops drawing for good after the presenter was
   * made: its device was lost, or the browser raised an error outside a call.
   * `present` draws nothing from then on. Without it the error goes to
   * `reportError`; an error it throws does too. `destroy()` does not call it.
   *
   * @param error - what ended it, as the browser worded it
   */
  onLost?(error: Error): void;
}

/** Draws a framebuffer on a canvas, letterboxed to keep its aspect, nearest-neighbour scaled. */
export interface Presenter {
  /** The canvas presented on, as `createPresenter` was passed it. */
  readonly canvas: HTMLCanvasElement;
  /**
   * Draws `width` by `height` pixels of `pixels`, row-major 0xRRGGBB words; the
   * top byte is ignored. Pass the view into the module's memory: it is read,
   * never kept past the call or copied first.
   *
   * @param pixels - the framebuffer, at least `width * height` words
   * @param width - its width in pixels, a whole number of at least 1
   * @param height - its height in pixels, a whole number of at least 1
   */
  present(pixels: Int32Array, width: number, height: number): void;
  /**
   * Sizes the canvas's drawing buffer to its CSS size in device pixels, at
   * least 1 by 1. A size that is not finite or is below 0, or a ratio that is
   * not above 0, is a `RangeError`.
   *
   * @param cssWidth - the canvas's width in CSS pixels
   * @param cssHeight - the canvas's height in CSS pixels
   * @param devicePixelRatio - device pixels per CSS pixel
   */
  resize(cssWidth: number, cssHeight: number, devicePixelRatio: number): void;
  /** Releases the GPU device; `present` then draws nothing. */
  destroy(): void;
}

/**
 * Makes a presenter on `canvas`, which draws through WebGPU.
 *
 * @param canvas - the canvas to present on; it keeps its "webgpu" context
 * @param options - `onLost`, for a GPU lost later
 * @returns the presenter; when the browser offers no WebGPU device it rejects
 *   with an error whose `code` is "no-adapter" and whose `reason` is
 *   `GfxSupport`'s ("insecure", "no-webgpu", "no-adapter" or "no-device"), which
 *   `showGfxHelp` takes as it is; when the canvas already holds another context,
 *   or the device does not build the pipeline, with an error that has neither
 */
export declare function createPresenter(
  canvas: HTMLCanvasElement,
  options?: PresenterOptions
): Promise<Presenter>;

/** What `runFixedStep` takes. */
export interface FixedStepOptions {
  /** How many times a second `step` runs. */
  readonly stepsPerSecond: number;
  /** The most steps one frame runs; the backlog past it is dropped. 8 by default. */
  readonly maxStepsPerFrame?: number;
  /** Advances the program one fixed step. */
  step(): void;
  /**
   * Draws a frame; called on every animation frame.
   *
   * @param alpha - how far into the next step this frame is, in [0, 1)
   * @param frameMs - the frame's length in milliseconds, at most 250; 0 on the first frame
   */
  render(alpha: number, frameMs: number): void;
}

/** A running loop. */
export interface FixedStepLoop {
  /** Ends the loop and cancels its next frame. */
  stop(): void;
  /** The display's refresh rate, read from the fastest recent frame intervals; 0 before the second frame. */
  readonly refreshHz: number;
  /** Renders per second over the last half second or so; 0 until one has passed. */
  readonly fps: number;
}

/**
 * Runs `step` at a fixed rate and `render` on every animation frame. A frame
 * longer than a quarter second counts as a quarter second.
 *
 * @param options - the step rate, the per-frame step limit and the callbacks
 * @returns the running loop
 */
export declare function runFixedStep(options: FixedStepOptions): FixedStepLoop;
