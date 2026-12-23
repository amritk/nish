/**
 * The page's half of `nish/host/datagram`: one WebTransport session's
 * datagrams pumped for a wasm module through its `DATAGRAM_CTRL`,
 * `DATAGRAM_URL`, `DATAGRAM_CERT`, `DATAGRAM_OUT` and `DATAGRAM_IN` storage.
 * `nish/page/game` and `nish/page/gfx` attach it to a module that has them;
 * their `datagram` option is a `DatagramOptions`
 * (docs/guide/using-nish/standard-library.md).
 */
/** What a page says about the datagram session of the game it runs. */
export interface DatagramOptions {
  /**
   * The URL every session goes to, in place of the one the module asked for:
   * a whole `https:` URL, or one read against the page's own. The module's
   * certificate hash goes with its URL, so `certHash` alone decides here.
   */
  readonly url?: string;
  /**
   * The SHA-256 of the server's certificate, 32 bytes, in place of the
   * module's. Without it a session to `url` has the browser's normal
   * certificate check.
   */
  readonly certHash?: Uint8Array;
  /** The WebTransport class: the page's own by default. For tests. */
  readonly WebTransport?: new (
    url: string,
    options: object,
  ) => unknown;
  /** How long a server has to answer before the session is given up, in milliseconds: 8,000 by default. */
  readonly timeoutMs?: number;
}

/** A module whose storage the session is pumped through. */
export interface DatagramModule {
  /** The module's memory. */
  readonly memory: WebAssembly.Memory;
  /** The generated loader's `layout`, with the five `DATAGRAM_` entries. */
  readonly layout: Readonly<Record<string, unknown>>;
}

/** The pump `attachDatagram` answers. */
export interface DatagramPump {
  /**
   * Acts on the module's request (connect, close) and moves the datagrams
   * that arrived into `DATAGRAM_IN`. Called before the module steps.
   */
  beforeStep(): void;
  /**
   * Sends what the module wrote to `DATAGRAM_OUT` while the session is open.
   * The browser holds up to 64 it has not sent (Safari before 27.3 and
   * Firefox before 160 may hold fewer); past that, older ones that have waited over 50 ms
   * are dropped for newer ones.
   * Called after the module steps.
   */
  afterStep(): void;
  /** Closes the session and drops waiting datagrams; the module's memory is not written. */
  close(): void;
}

/**
 * Pumps one WebTransport session's datagrams for `module`.
 *
 * @param module - the loaded module: its memory and its layout
 * @param options - the URL and certificate hash overrides, the WebTransport class, the timeout
 * @returns the pump: `beforeStep` and `afterStep` around each step, `close` at the end
 * @throws RangeError when a `DATAGRAM_` layout entry is not the storage `nish/host/datagram` keeps, `certHash` is not 32 bytes, or `timeoutMs` is not a number of milliseconds
 * @throws Error when the layout has `DATAGRAM_CTRL` without the other four
 */
export declare function attachDatagram(module: DatagramModule, options?: DatagramOptions): DatagramPump;
