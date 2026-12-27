/**
 * The page's half of `nish/host/fetch`: one HTTP request at a time made for a
 * wasm module through its `FETCH_CTRL`, `FETCH_URL`, `FETCH_TYPE`,
 * `FETCH_SEND` and `FETCH_BODY` storage. `nish/page/game` and `nish/page/gfx`
 * attach it to a module that has them; their `fetch` option is a
 * `FetchOptions` (docs/guide/using-nish/standard-library.md).
 */
/** What a page says about the requests of the program it runs. */
export interface FetchOptions {
  /**
   * The whole URL a relative one is read against: the page's own address by
   * default, or the script's in a worker.
   */
  readonly base?: string;
  /** How long a request has, its body included, before it is given up, in milliseconds: 8,000 by default. */
  readonly timeoutMs?: number;
  /**
   * What makes the request: the page's own `fetch` by default. It is called
   * with the whole URL and a `RequestInit` whose `signal` ends the request.
   */
  readonly fetch?: (url: string, init: RequestInit) => Promise<Response>;
}

/** A module whose requests are made. */
export interface FetchModule {
  /** The module's memory. */
  readonly memory: WebAssembly.Memory;
  /** The generated loader's `layout`, with the five `FETCH_` entries. */
  readonly layout: Readonly<Record<string, unknown>>;
}

/** What `attachFetch` answers. */
export interface FetchPump {
  /**
   * Starts the request the module asked for, and writes how the last one ended
   * into its storage. Called before the module steps.
   */
  beforeStep(): void;
  /** Gives up the request under way, if any; the module's memory is not written. */
  close(): void;
}

/**
 * Makes `module`'s requests, one at a time.
 *
 * @param module - the loaded module: its memory and its layout
 * @param options - the base URL, the timeout, the `fetch` to use
 * @returns the pump: `beforeStep` before each step, `close` at the end
 * @throws RangeError when a `FETCH_` layout entry is not the storage `nish/host/fetch` keeps, or `timeoutMs` is not a number of milliseconds
 * @throws TypeError when `base` is not a whole `http:` or `https:` URL
 * @throws Error when the layout has `FETCH_CTRL` without the other four
 */
export declare function attachFetch(module: FetchModule, options?: FetchOptions): FetchPump;
