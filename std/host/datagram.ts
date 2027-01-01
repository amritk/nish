/**
 * `nish/host/datagram` on a native target, where no page runs the game and so
 * nothing pumps a session: the same exports as the `wasm32` module, which is
 * the one the reference describes, and a `datagramConnect` that answers
 * `false` with `DATAGRAM_UNSUPPORTED`. A game written for both targets
 * compiles on both and finds out when it runs. The state stays
 * `DATAGRAM_IDLE`, nothing is ever sent and nothing ever arrives.
 *
 * The storage is here, at its full size, because the two files of a pair
 * export the same names with the same declarations. No page reads it and
 * nothing here writes more than one word of it, so it costs a native program
 * zeroed memory it never touches.
 */

/** State: no session has been asked for yet. */
export const DATAGRAM_IDLE: i32 = 0

/** State: the page is opening the session. */
export const DATAGRAM_CONNECTING: i32 = 1

/** State: the session is open, and `datagramSend` takes datagrams. */
export const DATAGRAM_OPEN: i32 = 2

/** State: the session ended, or never opened; `datagramCloseReason()` says why. */
export const DATAGRAM_CLOSED: i32 = 3

/** `datagramReceive`'s answer when no datagram waits. */
export const DATAGRAM_EMPTY: i32 = -1

/** `datagramReceive`'s answer when the next datagram does not fit where it was asked to go. */
export const DATAGRAM_SHORT: i32 = -2

/** `datagramLastError()`: the URL is longer than its storage, or the datagram than `datagramMaxSize()`. */
export const DATAGRAM_TOO_LONG: i32 = 1

/** `datagramLastError()`: this target has no datagrams. */
export const DATAGRAM_UNSUPPORTED: i32 = 2

/** `datagramLastError()`: the certificate hash is neither empty nor 32 bytes. */
export const DATAGRAM_BAD_HASH: i32 = 3

/** `datagramCloseReason()`: one side closed the session; `datagramCloseCode()` is the code it gave. */
export const DATAGRAM_ENDED: i32 = 1

/** `datagramCloseReason()`: this browser has no WebTransport. */
export const DATAGRAM_UNAVAILABLE: i32 = 2

/** `datagramCloseReason()`: the page refused the URL, or the server or its certificate failed the handshake. */
export const DATAGRAM_REFUSED: i32 = 3

/** `datagramCloseReason()`: the server had not answered after 8 seconds. */
export const DATAGRAM_TIMED_OUT: i32 = 4

/** `datagramCloseReason()`: an open session was lost without a close. */
export const DATAGRAM_LOST: i32 = 5

/** `datagramDropped`: datagrams `datagramSend` took that the page did not send. */
export const DATAGRAM_SENT: i32 = 0

/** `datagramDropped`: datagrams that arrived and the game never saw. */
export const DATAGRAM_RECEIVED: i32 = 1

/**
 * The control words. Natively only `lastError` (word 8) is ever written.
 */
export const DATAGRAM_CTRL = new Int32Array(16)

/** The URL's storage on `wasm32`; never written natively. */
export const DATAGRAM_URL = new Array<u8>(1024)

/** The certificate hash's storage on `wasm32`; never written natively. */
export const DATAGRAM_CERT = new Array<u8>(33)

/** The outbound ring on `wasm32`; natively nothing is ever put on it. */
export const DATAGRAM_OUT = new Array<u8>(8 + 16384)

/** The inbound ring on `wasm32`; natively nothing is ever put on it. */
export const DATAGRAM_IN = new Array<u8>(8 + 65536)

const DATAGRAM_WORD_LAST_ERROR: i32 = 8

const refuse = (ctrl: Int32Array): boolean => {
  // Never false: `DATAGRAM_CTRL` is sixteen words for the module's life. The
  // test is what proves the store.
  if (DATAGRAM_WORD_LAST_ERROR < toI32(ctrl.length)) {
    ctrl[DATAGRAM_WORD_LAST_ERROR] = DATAGRAM_UNSUPPORTED
  }
  return false
}

/**
 * Takes an argument a native build has no use for: both twins keep one
 * signature (NL3063). An array is named by its length, since passing it here
 * would refuse a caller's module storage, which the wasm32 twin takes (NL2684).
 */
const unused = <T>(_value: T): void => {
  // Nothing to do: the argument is only named.
}

/**
 * Refuses: a native build has no page to open a session.
 *
 * @param url - where a `wasm32` build would connect; not read
 * @param certHash - the certificate hash a `wasm32` build would pin; not read
 * @returns false, with `datagramLastError()` set to `DATAGRAM_UNSUPPORTED`
 */
export const datagramConnect = (url: string, certHash: readonly u8[]): boolean => {
  unused(url)
  unused(certHash.length)
  return refuse(DATAGRAM_CTRL)
}

/**
 * Refuses: no session is ever open natively.
 *
 * @param src - the array a datagram's bytes would be read from; not read
 * @param at - where in `src` the datagram starts
 * @param n - the datagram's length in bytes
 * @returns false, with `datagramLastError()` set to `DATAGRAM_UNSUPPORTED`
 */
export const datagramSend = (src: readonly u8[], at: i32, n: i32): boolean => {
  unused(src.length)
  unused(at)
  unused(n)
  return refuse(DATAGRAM_CTRL)
}

/**
 * Finds no datagram: none ever arrives natively.
 *
 * @param dst - the array a datagram would be copied into; not written
 * @param at - where in `dst` the datagram would go
 * @returns `DATAGRAM_EMPTY`
 */
export const datagramReceive = (dst: u8[], at: i32): i32 => {
  unused(dst.length)
  unused(at)
  return DATAGRAM_EMPTY
}

/**
 * The session's state, which natively never leaves `DATAGRAM_IDLE`.
 *
 * @returns `DATAGRAM_IDLE`
 */
export const datagramState = (): i32 => DATAGRAM_IDLE

/**
 * Why the last session ended; natively there is never one.
 *
 * @returns 0
 */
export const datagramCloseReason = (): i32 => 0

/**
 * The last session's close code; natively there is never one.
 *
 * @returns 0
 */
export const datagramCloseCode = (): i32 => 0

/**
 * The longest datagram a session takes; natively none is ever open.
 *
 * @returns 0
 */
export const datagramMaxSize = (): i32 => 0

/**
 * The datagrams dropped; natively none ever are.
 *
 * @param way - which way a `wasm32` build would count; not read
 * @returns 0
 */
export const datagramDropped = (way: i32): i32 => {
  unused(way)
  return 0
}

/**
 * Why the last `datagramConnect` or `datagramSend` answered `false`.
 *
 * @returns `DATAGRAM_UNSUPPORTED` once either was called, 0 before
 */
export const datagramLastError = (): i32 => {
  // Never true, as in `refuse`.
  if (DATAGRAM_WORD_LAST_ERROR >= toI32(DATAGRAM_CTRL.length)) {
    return 0
  }
  return DATAGRAM_CTRL[DATAGRAM_WORD_LAST_ERROR]
}

/**
 * Does nothing: there is no session to close.
 *
 * @param code - the close code a `wasm32` build would send; not read
 */
export const datagramClose = (code: i32): void => {
  unused(code)
}
