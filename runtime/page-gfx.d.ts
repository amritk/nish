/**
 * `nish/page/gfx`: runs a wasm module built over `nish/gfx` on a canvas. The
 * module's `start` export calls `runApp`, which stores the app's settings; the page
 * then runs the loop `runApp` runs natively: `step`, `update` and `draw` on
 * the clock of `nish/gfx/clock`, what `draw` left drawn with the page's
 * WebGPU, and key, pointer, touch and gamepad input read into the module's
 * input ring (docs/guide/using-nish/gfx-games.md).
 */
import type { DatagramOptions } from "./page-datagram.js";
import type { FetchOptions } from "./page-fetch.js";
import type { GfxImages } from "./page-gfx-image.js";
import type { GfxMeshes } from "./page-gfx-mesh.js";
import type { PageParts } from "./page-parts.js";
import type { SocketOptions } from "./page-socket.js";

/** Draw a frame every display refresh. */
export declare const GFX_RUN_CONTINUOUS: 0;
/** Draw a frame only when an event or `requestRedraw()` asks for one. */
export declare const GFX_RUN_WAIT_EVENTS: 1;
/** The longest a frame counts as, in milliseconds: a longer gap runs as this long. */
export declare const GFX_LONGEST_FRAME_MS: number;
/** The most steps one frame runs unless the app says otherwise. */
export declare const GFX_MAX_STEPS_PER_FRAME: number;
/** The most steps a second the clock runs. */
export declare const GFX_MAX_STEPS_PER_SECOND: number;
/** The most frames the GPU may have in flight. */
export declare const GFX_MAX_FRAMES_IN_FLIGHT: number;

/** A fixed-step accumulator, `nish/gfx/clock`'s `FrameClock`. */
export declare class FrameClock {
  /**
   * A clock that has not started: its first `advance` runs no step.
   *
   * @param stepsPerSecond - the step rate, held to 1 to `GFX_MAX_STEPS_PER_SECOND`
   * @param maxSteps - the most steps one `advance` runs, at least 1
   */
  constructor(stepsPerSecond: number, maxSteps: number);
  /** The step rate in force. */
  readonly stepsPerSecond: number;
  /** The most steps one `advance` runs. */
  readonly maxSteps: number;
  /** The milliseconds not yet run as a step. */
  readonly accumulator: number;
  /** Whether a frame has been seen since the clock was made or woken. */
  readonly started: boolean;
  /** The last frame's length in milliseconds, after the clamp. */
  readonly frameMs: number;
  /** How far the last frame lies past its last step, 0 to below 1. */
  readonly alpha: number;
  /**
   * The milliseconds between two steps.
   *
   * @returns `1000 / stepsPerSecond`
   */
  interval(): number;
  /**
   * Moves the clock to `nowMs`.
   *
   * @param nowMs - the frame's time in milliseconds
   * @returns the steps the frame runs
   */
  advance(nowMs: number): number;
  /** Forgets the time before a wait: the next `advance` runs no step. */
  wake(): void;
}

/** When the loop draws, `nish/gfx/clock`'s `FrameScheduler`. */
export declare class FrameScheduler {
  /**
   * A scheduler whose first frame is due.
   *
   * @param stepsPerSecond - the clock's step rate
   * @param maxSteps - the clock's step cap
   * @param mode - `GFX_RUN_CONTINUOUS` or `GFX_RUN_WAIT_EVENTS`
   */
  constructor(stepsPerSecond: number, maxSteps: number, mode: number);
  /** The clock the frames run on. */
  readonly clock: FrameClock;
  /** The mode in force. */
  readonly mode: 0 | 1;
  /** Whether a frame has been asked for and not yet begun. */
  readonly pending: boolean;
  /** Whether the last `due` drew nothing and waited. */
  readonly idle: boolean;
  /** Asks for a frame; any number of asks before it begins are one frame. */
  request(): void;
  /**
   * Whether a frame runs now; the first after a wait wakes the clock.
   *
   * @returns true when the frame should be drawn
   */
  due(): boolean;
  /**
   * Begins a due frame at `nowMs`.
   *
   * @param nowMs - the frame's time in milliseconds
   * @returns the steps the frame runs
   */
  begin(nowMs: number): number;
}

/** The settings an app's `runApp` stored, each held to its range. */
export interface GfxSettings {
  /** Whether `runApp` ran. */
  readonly started: boolean;
  /** The step rate. */
  readonly stepsPerSecond: number;
  /** The most steps one frame runs. */
  readonly maxStepsPerFrame: number;
  /** The frames the GPU may have in flight, 1 to `GFX_MAX_FRAMES_IN_FLIGHT`. */
  readonly framesInFlight: number;
  /** `GFX_RUN_CONTINUOUS` or `GFX_RUN_WAIT_EVENTS`. */
  readonly mode: 0 | 1;
  /** Whether the canvas asks to fill the screen on its first press. */
  readonly fullscreen: boolean;
  /** The app's `keepAwake`: whether the page holds a screen wake lock while it shows. */
  readonly keepAwake: boolean;
  /** Whether the canvas is held in landscape while it fills the screen: the app's `landscape`, false without `fullscreen`. */
  readonly landscape: boolean;
  /** The canvas's backing width in pixels. */
  readonly width: number;
  /** The canvas's backing height in pixels. */
  readonly height: number;
  /** Whether the app asked for `dynamicResolution`. */
  readonly dynamicResolution: boolean;
  /** The smallest scale dynamic resolution draws at. */
  readonly minScale: number;
  /** The largest scale dynamic resolution draws at. */
  readonly maxScale: number;
  /** The app's render divisor: the game draws at 1 / `divisor` of each side, 1 for every pixel. */
  readonly divisor: number;
  /** The app's `maxPixelRatio`: the most device pixels a CSS pixel of the canvas is backed at, 0 for no cap. */
  readonly maxPixelRatio: number;
  /** The app's `windowSamples`: the samples a pass into the window draws with, any other count read as 1. */
  readonly windowSamples: 1 | 4;
  /** The app's `windowDepth`: the depth format a pass into the window has, 0 for none and for an unknown format. */
  readonly windowDepth: number;
  /** The app's `windowSrgb`: whether a pass into the window writes through an sRGB view. */
  readonly windowSrgb: boolean;
}

/**
 * Reads the settings from a module's `GFX_APP` storage.
 *
 * @param app - the `GFX_APP` view of the module's storage
 * @returns the settings, each held to its range
 */
export declare function readSettings(app: ArrayLike<number>): GfxSettings;

/** What a loaded module offers the loop: its exports and its storage views. */
export interface GfxModule {
  /**
   * The module's storage views by name.
   *
   * @returns the views, made afresh over the module's current memory
   */
  views(): { readonly storage: Record<string, ArrayLike<number> & { [i: number]: number }> };
  /** Draws a frame: called once a frame with the step fraction. */
  draw(alpha: number): void;
  /** Runs one fixed step, when exported. */
  step?(): void;
  /** Called once a frame before `draw` with the frame's seconds, when exported. */
  update?(dt: number): void;
  /** Declares the game's targets and shaders before its first frame, when exported. */
  setup?(): void;
  /** Records the frame's scene passes after `draw`, when exported. */
  scene?(alpha: number): void;
  /** Records the frame's post passes and its present, when exported. */
  post?(alpha: number): void;
  /**
   * The game's own figures for a page's stats display, as "label: value"
   * lines, when exported: asked only by `GfxGame.info()`, never by the loop.
   *
   * @returns the lines
   */
  pageInfo?(): string;
}

/** The loop's counters. */
export interface GfxStats {
  /** Frames drawn. */
  frames: number;
  /** Steps run. */
  steps: number;
  /** Callbacks that drew nothing and waited. */
  waits: number;
  /** Frame callbacks run. */
  callbacks: number;
}

/** The drawn frames' pace, as `GfxLoop.timing()` reads it. */
export interface GfxTiming {
  /** 1000 over `meanMs`: 0 before two frames. */
  readonly fps: number;
  /** An exponential mean of the intervals between frames, weighting about the last ten. */
  readonly meanMs: number;
  /** The longest interval among the frames drawn in the second up to the last one (at most 256 frames). */
  readonly worstMs: number;
  /** The fixed steps the last frame ran. */
  readonly steps: number;
}

/** What `createGfxLoop` takes: the module and the page's hooks, each with a default. */
export interface GfxLoopOptions {
  /** The loaded module. */
  readonly game: GfxModule;
  /**
   * Draws a frame from the module's storage.
   *
   * @param storage - the storage views after `draw`
   * @param part - which of the frames in flight this frame writes
   * @param active - the scene's sides this frame draws, under dynamic resolution
   * @returns true when the frame drew into the window itself, so dynamic resolution does not measure it
   */
  readonly render?: (
    storage: Record<string, ArrayLike<number>>,
    part: number,
    active: { readonly width: number; readonly height: number },
  ) => boolean | void;
  /**
   * Asked after `draw`, before `render`: a promise holds the frame until it
   * settles, drawing it then, and null draws it now. Every frame is drawn at
   * once by default.
   *
   * @param storage - the storage views after `draw`
   * @returns what the frame waits for, or null
   */
  readonly ready?: (storage: Record<string, ArrayLike<number>>) => Promise<unknown> | null;
  /** Runs at the top of every frame callback, due or not. */
  readonly poll?: () => void;
  /** Called once a frame is presented, before `after`: plays the sound the frame pushed. */
  readonly sound?: () => void;
  /** Called once a frame is presented. */
  readonly after?: () => void;
  /** Called after `after`: starts the files the frame asked for. */
  readonly load?: () => void;
  /** True keeps callbacks coming while the loop waits, as a connected gamepad does. */
  readonly keepPolling?: () => boolean;
  /**
   * Schedules a frame callback: `requestAnimationFrame` by default.
   *
   * @param f - the callback, given the frame's time in milliseconds
   * @returns a handle `cancelFrame` takes
   */
  readonly requestFrame?: (f: (nowMs: number) => void) => unknown;
  /**
   * Cancels a scheduled callback: `cancelAnimationFrame` by default.
   *
   * @param handle - what `requestFrame` returned
   */
  readonly cancelFrame?: (handle: unknown) => void;
  /**
   * Called once when the module throws; the loop has stopped. Throws by default.
   *
   * @param error - what was thrown
   */
  readonly onError?: (error: unknown) => void;
  /** True runs the module's `scene` and `post` exports after `draw`: a game that draws its own passes. */
  readonly hooks?: boolean;
  /**
   * Settles when the GPU has finished the frame's work, so dynamic resolution
   * times a frame to it, from the later of its start and the previous
   * frame's settle; without it a frame's time is its time on the CPU. With
   * it, at most `framesInFlight` frames are unsettled at once: a later turn
   * draws nothing and counts as a wait. A rejection settles the frame too.
   *
   * @returns a promise of the work's end
   */
  readonly workDone?: (() => PromiseLike<unknown>) | null;
  /** The page parts the game needs (`loadParts` of `nish/page/parts`), run once around each frame's steps and update; none by default. */
  readonly parts?: PageParts | null;
  /** Above 0, every frame's time in milliseconds, for tests: a number, or a function asked once a frame. */
  readonly frameMs?: number | (() => number);
  /**
   * The clock frames are timed by, in milliseconds: `performance.now()` by default, a fake one in tests.
   *
   * @returns the time now
   */
  readonly now?: () => number;
  /** When the app opened, on `now`'s clock: each step's moment, `input.at`, counts from it. 0 by default. */
  readonly opened?: number;
}

/** The dynamic-resolution controller, the page's twin of std/gfx/scale.ts's. */
export declare class ScaleController {
  /**
   * @param minScale - the smallest scale
   * @param maxScale - the largest scale
   * @param refreshHz - the display's rate, whose frame is the target
   */
  constructor(minScale: number, maxScale: number, refreshHz: number);
  /** The smallest scale. */
  readonly minScale: number;
  /** The largest scale. */
  readonly maxScale: number;
  /** The scale the next frame draws at. */
  readonly scale: number;
  /** The frame time it aims under, in milliseconds. */
  readonly targetMs: number;
  /** How many times the scale has moved. */
  readonly changes: number;
  /**
   * Takes a frame's time and moves the scale when frames run long or short.
   *
   * @param ms - the frame's time in milliseconds
   * @returns the scale the next frame draws at
   */
  observe(ms: number): number;
  /**
   * A side's pixels at the scale.
   *
   * @param n - the side at a scale of 1
   * @returns the side at the scale, at least 1
   */
  side(n: number): number;
}

/** A loop `createGfxLoop` started. */
export interface GfxLoop {
  /** The settings the loop runs with. */
  readonly settings: GfxSettings;
  /** The scheduler deciding which callbacks draw. */
  readonly scheduler: FrameScheduler;
  /** The loop's counters. */
  readonly stats: GfxStats;
  /** Whether the loop runs: false after `stop()` or an error. */
  readonly running: boolean;
  /** The dynamic-resolution controller, or null when the frames draw at 1. */
  readonly controller: ScaleController | null;
  /** Frames handed to the GPU whose `workDone()` has not settled. */
  readonly inFlight: number;
  /**
   * The drawn frames' pace, from the record each frame keeps in place.
   *
   * @returns the mean rate, the worst interval of the last second and the last frame's steps
   */
  timing(): GfxTiming;
  /** Asks for a frame, as an event does. */
  request(): void;
  /** Schedules a callback if none is, without asking for a frame. */
  wake(): void;
  /** Ends the loop and cancels its scheduled callback. */
  stop(): void;
}

/**
 * The page's frame loop over a loaded module, with no GPU and no DOM of its
 * own. Under `GFX_RUN_WAIT_EVENTS` no callback is scheduled until a request,
 * any number of requests before a frame are one frame, and the first frame
 * after a wait runs no step.
 *
 * @param options - the module, the renderer and the frame scheduling hooks
 * @returns the running loop
 */
export declare function createGfxLoop(options: GfxLoopOptions): GfxLoop;

/** The frame's draws: the runs worth a draw and the instance records they reach. */
export interface GfxFrameRuns {
  /** Each `[texture, first, count]` with its texture and range in bounds. */
  readonly runs: readonly (readonly [number, number, number])[];
  /** One past the last instance record a run reaches. */
  readonly instances: number;
}

/**
 * Reads the frame's runs from `GFX_RUNS`, dropping any out of bounds.
 *
 * @param runs - the `GFX_RUNS` view of the module's storage
 * @param from - the index of the first run read: 0 by default
 * @param to - one past the index of the last run read: every run by default
 * @returns the runs worth a draw
 */
export declare function frameRuns(runs: ArrayLike<number>, from?: number, to?: number): GfxFrameRuns;

/**
 * Whether the frame's recorded passes can be drawn, as `gfxPassesDrawable`
 * answers natively: the counts in bounds, every target named declared, every
 * shader drawn and compute shader dispatched built, every uniform slot in
 * the block, every draw's instances 1 to 4,194,304 and its storage one the
 * page made, every storage write 4-byte aligned, inside a storage the page
 * made and inside the staged floats, every mesh draw one `meshes` holds,
 * every shader of its target's samples, every depth bound a target's
 * declared `sampled`, and no draw sampling the target its own pass draws
 * into. A frame that draws into the window clears it first, and neither
 * draws nor samples the scene nor presents a target. A frame that cannot is
 * marked not ready in `GFX_PASS_STATE`.
 *
 * @param storage - the storage views, with `GFX_PASS_STATE`, `GFX_PASS_COMMANDS`, `GFX_PASS_SHADERS`, `GFX_PASS_TARGETS`, `GFX_PASS_COMPUTES` and `GFX_PASS_STORAGES`
 * @param storages - how many storage buffers the page made (0 by default)
 * @param meshes - what `createGfxMeshes` made, which checks each mesh draw and says which shaders take meshes; without it no mesh can be drawn
 * @param images - what `createGfxImages` made, which says which images a draw may bind; without it none
 * @returns true when the frame's passes can be drawn
 */
export declare function passesDrawable(
  storage: Record<string, ArrayLike<number>>,
  storages?: number,
  meshes?: Pick<GfxMeshes, "drawable" | "strided"> | null,
  images?: Pick<GfxImages, "made"> | null,
): boolean;

/** What `createGfxPasses` takes. */
export interface GfxPassesOptions {
  /** The `GPUDevice` to make the targets and pipelines on. */
  readonly device: unknown;
  /** The loaded module, whose `setup` export declares the targets and shaders. */
  readonly game: GfxModule;
  /** The scene's width in pixels. */
  readonly width: number;
  /** The scene's height in pixels. */
  readonly height: number;
  /** The canvas's texture format, which the upscale draws in. */
  readonly canvasFormat: string;
  /** The app's window options, as `readSettings` holds them: one sample, no depth and no sRGB view by default. */
  readonly window?: { readonly samples: 1 | 4; readonly depth: number; readonly srgb: boolean };
  /** Where the images go, for the module's imports to call: `images` is set before `setup` runs, for a game that imports `nish/gfx/image`. */
  readonly lending?: { images?: GfxImages | null };
  /** Called when a picture file has loaded or failed, for a loop that waits to run the frame that takes it. */
  readonly wake?: () => void;
}

/** The targets, pipelines and buffers a game's passes draw with, made before its first frame. */
export interface GfxPasses {
  /** The scene's format. */
  readonly sceneFormat: string;
  /** Destroys the textures and buffers it made. */
  destroy(): void;
}

/**
 * Makes what a game that draws its own passes needs before its first frame:
 * calls `setup`, then makes the scene, each declared target, each declared
 * shader's pipeline, the samplers, a 1 by 1 placeholder and the uniform
 * blocks. A game that imports `nish/gfx/mesh` has its meshes uploaded too, by
 * `page-gfx-mesh.mjs`, and one that imports `nish/gfx/image` has its images
 * made by `page-gfx-image.mjs` and the picture files of one that imports
 * `nish/gfx/picture` loaded by `page-gfx-picture.mjs`; each is imported for the game that needs it.
 *
 * @param options - the device, module, scene size and canvas format
 * @returns the resources `createGfxRenderer` takes as `passes`; a shader that does not compile is marked dead with its message, which `gfxShaderError` reads
 */
export declare function createGfxPasses(options: GfxPassesOptions): Promise<GfxPasses>;

/** A module's loader as `startGfx` reads it. */
export interface GfxLoader {
  /**
   * Instantiates the module.
   *
   * @param source - the compiled module
   * @param imports - the page's imports, passed through from `GfxOptions.imports`
   * @returns the module's exports
   */
  load(source: WebAssembly.Module, imports?: object): Promise<unknown>;
}

/** What `startGfx` takes beyond the canvas and the module's URL. */
export interface GfxOptions {
  /** The module's generated loader; the `.mjs` beside the `.wasm` is imported when absent. */
  readonly loader?: GfxLoader;
  /** The loader's URL, read against the page's base URL, when `loader` is absent. */
  readonly loaderUrl?: string | URL;
  /** Imports passed to the loader's `load`, such as `onPanic`. */
  readonly imports?: object;
  /** The WebGPU entry point, a `GPU`: `navigator.gpu` by default. */
  readonly gpu?: unknown;
  /**
   * Which GPU of a machine with two the game asks for, WebGPU's
   * `powerPreference`: `"high-performance"` by default, `"low-power"` to
   * spare a battery. The browser may answer with either.
   */
  readonly powerPreference?: "high-performance" | "low-power";
  /** Above 0, every frame's time in milliseconds for dynamic resolution, in place of the GPU's: for tests. */
  readonly frameMs?: number;
  /**
   * Above 0, the most device pixels a CSS pixel of the canvas is backed at,
   * in place of the app's `maxPixelRatio`: the backing store is sized at
   * `min(devicePixelRatio, maxPixelRatio)` at the start and on every resize.
   */
  readonly maxPixelRatio?: number;
  /**
   * The socket of a game that imports `nish/host/socket`: a URL every
   * connection goes to, and the bound on messages waiting for the game.
   */
  readonly socket?: SocketOptions;
  /**
   * True to let the game read the device's angles (`GfxInput.orientation` in
   * `nish/gfx/input`). A browser that asks the user first is asked at the
   * next press. Without it no angle reaches the game.
   */
  readonly orientation?: boolean;
  /**
   * The datagram session of a game that imports `nish/host/datagram`: a URL
   * and a certificate hash every session uses, and how long a server has to
   * answer.
   */
  readonly datagram?: DatagramOptions;
  /**
   * The requests of a game that imports `nish/host/fetch`: the URL a relative
   * one is read against, and how long an answer has to arrive.
   */
  readonly fetch?: FetchOptions;
  /**
   * The name of the save of a game that imports `nish/host/save`, kept in this
   * browser under `nish:<name>`: 1 to 64 lowercase letters, digits and `-`,
   * starting with a letter or a digit, and not a name Windows keeps for a
   * device, such as `con`. Another name rejects the start. Absent, the game has
   * nowhere to keep one.
   */
  readonly save?: string;
  /**
   * For a module linked `--threads`: how many Web Workers run its pieces
   * beside the page's thread, at most 64. The page's `?workers=N` when absent,
   * else one fewer than `navigator.hardwareConcurrency`. A page that is not
   * cross-origin isolated starts none.
   */
  readonly workers?: number;
  /**
   * Called once when the module throws (a panic); the game has already stopped.
   * Without it the error is logged.
   *
   * @param error - what was thrown
   */
  onError?(error: unknown): void;
}

/** The threads a game runs on (docs/wp89-gfx.md §21). */
export interface GfxThreads {
  /** The page's thread and each worker started: 1 for a module not linked `--threads`. */
  readonly count: number;
  /**
   * Empty with workers; otherwise why there are none: "single-threaded build",
   * "not cross-origin isolated", "no workers asked for" or "no memory for a
   * worker's stack".
   */
  readonly reason: string;
  /**
   * The address in the module's memory of the low end of each worker's
   * stack, where the runtime keeps the canary word it checks after every
   * piece: empty with no workers.
   */
  readonly stacks: readonly number[];
}

/** A labelled value a module's `pageInfo` reported. */
export interface GfxInfoValue {
  /** The text before the line's first colon, trimmed, at most 80 characters. */
  readonly label: string;
  /** The text after it, trimmed, at most 80 characters. */
  readonly value: string;
}

/** A snapshot of how a game runs, as `GfxGame.info()` reads it. */
export interface GfxInfo {
  /** Frames a second, from the mean interval between frames. */
  readonly fps: number;
  /** The longest interval between frames in the last second, in milliseconds. */
  readonly worstMs: number;
  /** The fixed steps the last frame ran. */
  readonly steps: number;
  /** The app's fixed steps a second. */
  readonly stepsPerSecond: number;
  /** The canvas's backing width in device pixels. */
  readonly width: number;
  /** The canvas's backing height in device pixels. */
  readonly height: number;
  /** The canvas's box width in CSS pixels. */
  readonly cssWidth: number;
  /** The canvas's box height in CSS pixels. */
  readonly cssHeight: number;
  /** The page's devicePixelRatio. */
  readonly ratio: number;
  /** The app's render divisor: 1 draws at every pixel. */
  readonly divisor: number;
  /** The dynamic-resolution scale, or null when the app has none. */
  readonly scale: number | null;
  /** The most frames on the GPU at once. */
  readonly framesInFlight: number;
  /** The frames on the GPU now. */
  readonly inFlight: number;
  /** The WebGPU adapter's name, or null where the browser gives none. */
  readonly adapter: string | null;
  /** The wasm threads the game runs on. */
  readonly threads: number;
  /** The module's own labelled values, from its `pageInfo` export: empty without one. */
  readonly game: readonly GfxInfoValue[];
}

/**
 * A module's `pageInfo` answer as labelled values: each "label: value" line
 * is one, cut at the first colon; a line with no colon or an empty label is
 * skipped, and past 16 lines or 80 characters is dropped.
 *
 * @param text - what the module's `pageInfo()` returned
 * @returns the pairs, in order
 */
export declare function gameInfo(text: string): GfxInfoValue[];

/**
 * A WebGPU adapter's name from its `GPUAdapterInfo`: its description, else
 * its vendor and architecture.
 *
 * @param info - the adapter's `info`, or undefined
 * @returns the name, or null where the browser gives neither
 */
export declare function adapterNameOf(info: unknown): string | null;

/** Why a page cannot run a nish/gfx game: a page served over plain http, no WebGPU, no adapter answering it, or no device opened on the adapter. */
export type GfxUnsupportedReason = "insecure" | "no-webgpu" | "no-adapter" | "no-device";

/** The browser family `gfxUnsupportedAdvice` (`nish/page/gfx-advice`) words its advice for. */
export type GfxBrowser = "firefox-linux" | "firefox-android" | "firefox" | "apple" | "chromium" | "other";

/** What `gfxSupport` answers. `advice` is "" on a refusal whose `page-gfx-advice.mjs` did not load, so a page keeps a sentence of its own to fall back on. */
export type GfxSupport =
  | { readonly ok: true; readonly reason: ""; readonly adapter: string | null; readonly advice: "" }
  | { readonly ok: false; readonly reason: GfxUnsupportedReason; readonly adapter: null; readonly advice: string };

/**
 * The browser family a page's no-WebGPU advice is worded for. It decides only
 * the wording: support is tested by asking the browser, never by family.
 *
 * @param userAgent - the page's `navigator.userAgent`
 * @returns the family
 */
export declare function gfxBrowserOf(userAgent: string): GfxBrowser;

/**
 * Whether this page can run a nish/gfx game, asked before any module is
 * fetched: it requests an adapter and a device as `startGfx` does, then
 * destroys the device.
 *
 * @param options - `gpu` for `navigator.gpu`, `userAgent` for `navigator.userAgent`, `secure` for `isSecureContext`, `powerPreference` as `startGfx` takes it
 * @returns whether it can, why not, the adapter's name, and the viewer's advice, "" when its file did not load
 */
export declare function gfxSupport(options?: {
  gpu?: unknown;
  userAgent?: string;
  secure?: boolean;
  powerPreference?: "high-performance" | "low-power";
}): Promise<GfxSupport>;

/** A game `startGfx` started. */
export interface GfxGame {
  /** The module's exports, as its loader returned them. */
  readonly module: unknown;
  /** The `GPUDevice` drawing the frames. */
  readonly device: unknown;
  /** The settings `runApp` stored. */
  readonly settings: GfxSettings;
  /** The threads that run the module's pieces, and why there is only one. */
  readonly threads: GfxThreads;
  /** The loop's counters. */
  readonly stats: GfxStats;
  /** Whether the loop runs: false after `stop()` or an error. */
  readonly running: boolean;
  /** The dynamic-resolution controller, or null when the game draws at 1. */
  readonly controller: ScaleController | null;
  /** Asks for a frame, as `requestRedraw()` does from inside the module. */
  request(): void;
  /**
   * A snapshot of how the game runs, for a page's stats display: it changes
   * nothing, and the frames pay nothing for it, so a display asks only while
   * it shows. The module's `pageInfo` export is called here, never by the loop.
   *
   * @returns the frame rate, the canvas's sizes, the scales, the GPU and the module's own figures
   */
  info(): GfxInfo;
  /** Ends the loop, removes the listeners, ends the workers and destroys the device. */
  stop(): void;
}

/**
 * Loads a game built over `nish/gfx` and runs it on `canvas`. The module must
 * export `start`, which calls `runApp`, and `draw` (a wasm32 module's loader
 * does not export `main`, so a game's `main` calls `start`); `step` and `update` are
 * called when it exports them.
 *
 * @param canvas - the canvas to draw on; its backing size becomes the app's
 * @param wasmUrl - the module's URL, read against the page's base URL
 * @param options - the loader, its imports, the GPU, the workers, the error callback
 * @returns the running game; it rejects with an error whose `code` is "no-adapter" when no WebGPU adapter or device answers (its `reason` is `gfxSupport`'s, and its `advice` what to tell the viewer, "" when that file did not load), and with a `TypeError` when the module lacks an export or storage it needs or `start` never called `runApp`
 */
export declare function startGfx(canvas: HTMLCanvasElement, wasmUrl: string | URL, options?: GfxOptions): Promise<GfxGame>;

/** What `createGfxRenderer` takes: the device, its canvas context and the module's memory. */
export interface GfxRendererOptions {
  /** The `GPUDevice` to draw with. */
  readonly device: unknown;
  /** The `GPUCanvasContext` drawn into, configured with `format`. */
  readonly context: unknown;
  /** The context's texture format. */
  readonly format: string;
  /** The module's memory. */
  readonly memory: WebAssembly.Memory;
  /** The module's storage layout by name, as its loader returns it. */
  readonly layout: Record<string, unknown>;
  /** The frames in flight: the sprites' instance buffer holds this many frames. */
  readonly framesInFlight: number;
  /** What `createGfxPasses` made, for a game that draws its own passes; null by default. */
  readonly passes?: GfxPasses | null;
}

/** The WebGPU side of the page. */
export interface GfxRenderer {
  /**
   * Draws a frame from the module's storage: `createGfxLoop`'s `render`.
   *
   * @param storage - the storage views after `draw`
   * @param part - which of the frames in flight this frame writes
   * @param active - the scene's sides this frame draws, its whole size when absent
   * @returns true when the frame drew into the window itself, with no scene pass and no upscale
   */
  render(
    storage: Record<string, ArrayLike<number>>,
    part: number,
    active?: { readonly width: number; readonly height: number } | null,
  ): boolean;
  /**
   * Imports what draws sprites once the game has made a `SpriteBatch`:
   * `createGfxLoop`'s `ready`.
   *
   * @param storage - the storage views after `draw`
   * @returns the import a frame with sprites waits for, or null for a frame that can be drawn now
   */
  ready(storage: Record<string, ArrayLike<number>>): Promise<unknown> | null;
  /** Destroys the buffers and textures it made. */
  destroy(): void;
}

/**
 * Makes the buffers, textures and pipeline `nish/gfx` draws with on `device`.
 * What draws sprites is imported once a game uses them: a `render` called
 * before it has loaded draws the frame without its sprites; once it has failed
 * to load, a `render` of a frame with sprites throws the failure. A page that runs its own `createGfxLoop`
 * passes the renderer's `ready` as the loop's, or a game that draws only on
 * request shows no sprites until its next frame.
 *
 * @param options - the device, context, format, memory, layout and frames in flight
 * @returns the renderer
 */
export declare function createGfxRenderer(options: GfxRendererOptions): GfxRenderer;

/** The ring of 32-bit words `createGfxInput` writes records to. */
export interface GfxRing {
  /**
   * The words the ring has room for.
   *
   * @returns the free words
   */
  free(): number;
  /**
   * Appends one word.
   *
   * @param word - the word
   */
  push(word: number): void;
}

/** What `createGfxInput` takes. */
export interface GfxInputOptions {
  /** The module's `GFX_INPUT` ring. */
  readonly ring: GfxRing;
  /** The canvas pointer positions are read against. */
  readonly canvas: HTMLCanvasElement;
  /**
   * The canvas's backing size, which positions are scaled to.
   *
   * @returns `[width, height]`
   */
  readonly size: () => readonly [number, number];
  /** Called after each record pushed, so a waiting loop draws. */
  readonly onEvent?: () => void;
  /**
   * The clock an event's `timeStamp` is on, in milliseconds: `performance.now()` by default, a fake one in tests.
   *
   * @returns the time now
   */
  readonly now?: () => number;
  /** When the app opened, on `now`'s clock: a record's time counts from it. 0 by default. */
  readonly opened?: number;
}

/** The page's input handlers, each taking the DOM event it is named for. */
export interface GfxInput {
  /**
   * When `e` happened, as a record's last word: its `timeStamp`, or now when
   * that is missing, is no number or is ahead of the clock.
   *
   * @returns eighths of a millisecond on the app's clock, from 1 to the largest 32-bit integer
   */
  stamp(e?: Event): number;
  /**
   * Pushes one record, after every record kept before it.
   *
   * @returns false when the ring is full, and then nothing was pushed
   */
  push(type: number, what: number, code: number, modifiers: number, action: number, x: number, y: number): boolean;
  /**
   * Pushes one record that says when it happened. Without `at` a record
   * happened now, and one `keep` holds back holds its time too.
   *
   * @param at - when it happened, as `stamp` gives it
   *
   * @returns false when the ring is full, and then nothing was pushed
   */
  push(
    type: number,
    what: number,
    code: number,
    modifiers: number,
    action: number,
    x: number,
    y: number,
    at: number,
  ): boolean;
  /** Pushes one record, or keeps it under `key` until the ring has room. */
  keep(key: string, words: readonly number[]): void;
  /**
   * A `keydown`. One with Control, Alt or Command held is left to the browser.
   *
   * @param e - the event
   * @param isText - whether a text field asks for the key, which has uses for some of those
   */
  keyDown(e: KeyboardEvent, isText?: boolean): void;
  /** A `keyup`. */
  keyUp(e: KeyboardEvent): void;
  /** Sends again the releases and the resize a full ring dropped, in order. */
  flush(): void;
  /** A `pointerdown`. */
  pointerDown(e: PointerEvent): void;
  /** A `pointerup`. */
  pointerUp(e: PointerEvent): void;
  /** A `pointermove`. */
  pointerMove(e: PointerEvent): void;
  /** A `pointercancel`. */
  pointerCancel(e: PointerEvent): void;
  /** A `wheel`. */
  wheel(e: WheelEvent): void;
  /** The canvas gained or lost focus; a loss releases every held key, button and touch. */
  focus(gained: boolean): void;
  /** The canvas's CSS box changed size. */
  resize(width: number, height: number): void;
  /** Reads every gamepad and pushes what changed. */
  pollPads(): void;
  /**
   * Whether a gamepad is connected.
   *
   * @returns true while one is
   */
  anyPad(): boolean;
}

/**
 * Feeds DOM and gamepad input into the module's input ring as `nish/gfx/input`'s records.
 *
 * @param options - the ring, the canvas, its size and the event callback
 * @returns the handlers
 */
export declare function createGfxInput(options: GfxInputOptions): GfxInput;
