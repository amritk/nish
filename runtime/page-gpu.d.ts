/**
 * `nish/page/gpu`: the page's half of `std/gpu` on wasm32. A program built
 * with `--target wasm32 --host std/gpu/web.ts` calls these host functions,
 * one import per call; every WebGPU object stays in a `HostTable`
 * (docs/guide/using-nish/gpu.md).
 */
import type { HostTable } from "./page.js";

/** The errors a device keeps queued; one more is counted in `dropped`, not kept. */
export declare const ERROR_RING: number;
/** The UTF-8 bytes of a message `nextError` reads; a longer one is cut. */
export declare const ERROR_MESSAGE_MAX: number;
/** The entries a bind group holds. */
export declare const MAX_BINDINGS: number;
/** The vertex attributes a pipeline takes. */
export declare const MAX_ATTRIBUTES: number;
/** The longest vertex stride, in bytes. */
export declare const MAX_STRIDE: number;
/** A dispatch's largest workgroup count on each axis. */
export declare const MAX_WORKGROUPS: number;

/** What the page hands `createGpuHost`: each null where the browser gave none. */
export interface GpuHostOptions {
  /** The page's `navigator.gpu`. */
  readonly gpu?: unknown;
  /** The adapter the page requested. */
  readonly adapter?: unknown;
  /** The device the page requested; its errors are queued from the start. */
  readonly device?: unknown;
  /** The canvas a windowed context draws into; one context at a time. */
  readonly canvas?: unknown;
}

/** A device's queued errors, oldest first. */
export interface GpuErrorQueue {
  /** The errors queued and not yet read. */
  readonly entries: readonly { readonly kind: number; readonly message: string }[];
  /** The errors that found the queue full. */
  readonly dropped: number;
}

/** What `createGpuHost` answers. */
export interface GpuHost {
  /** The functions `load(bytes, { host })` takes. */
  readonly host: Record<string, (...args: never[]) => unknown>;
  /** Every object a handle names, by kind. */
  readonly tables: Readonly<Record<string, HostTable<unknown>>>;
  /** The device's queued errors. */
  readonly errors: GpuErrorQueue;
  /** The maps of the reads started that have not resolved yet. */
  readonly pending: ReadonlySet<Promise<void>>;
}

/** The host functions `std/gpu/web.ts` declares, over the objects the page opened. */
export declare function createGpuHost(options?: GpuHostOptions): GpuHost;

/** Requests an adapter and a device, the two objects a program cannot wait for. */
export declare function openGpuHost(options?: { readonly gpu?: unknown }): Promise<{
  readonly gpu: unknown;
  readonly adapter: unknown;
  readonly device: unknown;
}>;

/** What `runGpu` takes besides the loader and the bytes. */
export interface RunGpuOptions {
  /** The canvas a windowed context draws into. */
  readonly canvas?: unknown;
  /** The `(): i32` export to call; `run` by default. */
  readonly entry?: string;
  /** A second `(): i32` export, called once every read the entry started has landed, to take them. */
  readonly after?: string;
  /** The `navigator.gpu` to use instead of the page's. */
  readonly gpu?: unknown;
  /** Passed to the loader. */
  readonly onPanic?: unknown;
  /** Passed to the loader. */
  readonly sites?: unknown;
}

/** What `runGpu` answers. */
export interface GpuRun<M> {
  /** What the entry answered. */
  readonly result: number;
  /** What `after` answered, or null when no `after` was named. */
  readonly answered: number | null;
  /** The loaded module. */
  readonly module: M;
  /** The host the module ran over. */
  readonly host: GpuHost;
  /** The device, which the page owns; null when the browser gave none. */
  readonly device: unknown;
  /** Destroys the device. */
  close(): void;
}

/**
 * Opens the GPU, loads the module with its host functions, calls `entry`
 * and waits for the device to finish what the call submitted, then for every
 * read it started, then calls `after` when one is named. When any of these
 * throws, the device is destroyed before the throw is passed on.
 */
export declare function runGpu<M>(
  load: (bytes: BufferSource, options: object) => Promise<M>,
  bytes: BufferSource,
  options?: RunGpuOptions
): Promise<GpuRun<M>>;
