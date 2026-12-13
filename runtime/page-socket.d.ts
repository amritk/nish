/**
 * The page's half of `nish/host/socket`: one WebSocket pumped for a wasm
 * module through its `SOCKET_CTRL`, `SOCKET_URL`, `SOCKET_OUT` and
 * `SOCKET_IN` storage. `nish/page/game` and `nish/page/gfx` attach it to a
 * module that has them; their `socket` option is a `SocketOptions`
 * (docs/guide/using-nish/standard-library.md).
 */
/** What a page says about the socket of the game it runs. */
export interface SocketOptions {
  /**
   * The URL every connection goes to, in place of the one the module asked
   * for: a whole `ws:` or `wss:` URL, or one read against the page's own.
   */
  readonly url?: string;
  /** The WebSocket class: the page's own by default. For tests. */
  readonly WebSocket?: new (
    url: string,
  ) => unknown;
  /**
   * The most bytes of received messages the page keeps waiting for room in
   * the module's `SOCKET_IN`, 4 MiB by default, each waiting message counted
   * as its bytes and 256 more. A message that would pass it closes the
   * connection with code 1009.
   */
  readonly maxQueuedBytes?: number;
}

/** A module whose storage the socket is pumped through. */
export interface SocketModule {
  /** The module's memory. */
  readonly memory: WebAssembly.Memory;
  /** The generated loader's `layout`, with the four `SOCKET_` entries. */
  readonly layout: Readonly<Record<string, unknown>>;
}

/** The pump `attachSocket` answers. */
export interface SocketPump {
  /**
   * Acts on the module's request (connect, close, fail) and moves waiting
   * messages into `SOCKET_IN`. Called before the module steps.
   */
  beforeStep(): void;
  /**
   * Sends what the module wrote to `SOCKET_OUT` while the connection is open,
   * and stores the browser's buffered amount. Called after the module steps.
   */
  afterStep(): void;
  /** Closes the connection and drops waiting messages; the module's memory is not written. */
  close(): void;
}

/**
 * Pumps one WebSocket for `module`.
 *
 * @param module - the loaded module: its memory and its layout
 * @param options - the URL override, the WebSocket class, the queue's bound
 * @returns the pump: `beforeStep` and `afterStep` around each step, `close` at the end
 * @throws RangeError when a `SOCKET_` layout entry is not the storage `nish/host/socket` keeps, or `maxQueuedBytes` is not a number of bytes
 * @throws Error when the layout has `SOCKET_CTRL` without the other three
 */
export declare function attachSocket(module: SocketModule, options?: SocketOptions): SocketPump;
