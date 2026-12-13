/**
 * `nish/host/socket` on a native target, where no page runs the game and so
 * nothing pumps a socket: the same exports as the `wasm32` module, which is
 * the one the reference describes, and a `socketConnect` that answers `false`
 * with `SOCKET_UNSUPPORTED`. A game written for both targets compiles on both
 * and finds out when it runs. The state stays `SOCKET_IDLE`, nothing is ever
 * sent and nothing ever arrives.
 *
 * The storage is here, at its full size, because the two files of a pair
 * export the same names with the same declarations. No page reads it and
 * nothing here writes more than one word of it, so it costs a native program
 * zeroed memory it never touches.
 */

/** State: no connection has been asked for yet. */
export const SOCKET_IDLE: i32 = 0

/** State: the page is opening the connection. */
export const SOCKET_CONNECTING: i32 = 1

/** State: the connection is open, and `socketSend` takes messages. */
export const SOCKET_OPEN: i32 = 2

/** State: a close was asked for and the connection has not ended yet. */
export const SOCKET_CLOSING: i32 = 3

/** State: the connection ended; `socketCloseCode()` says how. */
export const SOCKET_CLOSED: i32 = 4

/** `socketReceive`'s answer when no message waits. */
export const SOCKET_EMPTY: i32 = -1

/** `socketReceive`'s answer when the next message does not fit where it was asked to go. */
export const SOCKET_SHORT: i32 = -2

/** `socketLastError()`: the URL or the message is longer than its storage can ever hold. */
export const SOCKET_TOO_LONG: i32 = 1

/** `socketLastError()`: this target has no socket. */
export const SOCKET_UNSUPPORTED: i32 = 2

/**
 * The control words. Natively only `lastError` (word 6) is ever written.
 */
export const SOCKET_CTRL = new Int32Array(16)

/** The URL's storage on `wasm32`; never written natively. */
export const SOCKET_URL = new Array<u8>(1024)

/** The outbound ring on `wasm32`; natively nothing is ever put on it. */
export const SOCKET_OUT = new Array<u8>(8 + 262144)

/** The inbound ring on `wasm32`; natively nothing is ever put on it. */
export const SOCKET_IN = new Array<u8>(8 + 1048576)

const SOCKET_WORD_LAST_ERROR: i32 = 6

const socketRefuse = (ctrl: Int32Array): boolean => {
  // Never false: `SOCKET_CTRL` is sixteen words for the module's life. The
  // test is what proves the store.
  if (SOCKET_WORD_LAST_ERROR < toI32(ctrl.length)) {
    ctrl[SOCKET_WORD_LAST_ERROR] = SOCKET_UNSUPPORTED
  }
  return false
}

/** Takes an argument a native build has no use for: both twins keep one signature (NL3063). */
const socketUnused = <T>(_value: T): void => {
  // Nothing to do: the argument is only named.
}

/**
 * Refuses: a native build has no page to open a socket.
 *
 * @param url - where a `wasm32` build would connect; not read
 * @returns false, with `socketLastError()` set to `SOCKET_UNSUPPORTED`
 */
export const socketConnect = (url: string): boolean => {
  socketUnused(url)
  return socketRefuse(SOCKET_CTRL)
}

/**
 * Refuses: no socket is ever open natively.
 *
 * @param src - the array a message's bytes would be read from; not read
 * @param at - where in `src` the message starts
 * @param n - the message's length in bytes
 * @returns false, with `socketLastError()` set to `SOCKET_UNSUPPORTED`
 */
export const socketSend = (src: readonly u8[], at: i32, n: i32): boolean => {
  socketUnused(src)
  socketUnused(at)
  socketUnused(n)
  return socketRefuse(SOCKET_CTRL)
}

/**
 * Finds no message: none ever arrives natively.
 *
 * @param dst - the array a message would be copied into; not written
 * @param at - where in `dst` the message would go
 * @returns `SOCKET_EMPTY`
 */
export const socketReceive = (dst: u8[], at: i32): i32 => {
  socketUnused(dst)
  socketUnused(at)
  return SOCKET_EMPTY
}

/**
 * The connection's state, which natively never leaves `SOCKET_IDLE`.
 *
 * @returns `SOCKET_IDLE`
 */
export const socketState = (): i32 => SOCKET_IDLE

/**
 * The last connection's close code; natively there is never one.
 *
 * @returns 0
 */
export const socketCloseCode = (): i32 => 0

/**
 * The bytes accepted and not yet sent; natively none ever are.
 *
 * @returns 0
 */
export const socketBufferedAmount = (): i32 => 0

/**
 * Why the last `socketConnect` or `socketSend` answered `false`.
 *
 * @returns `SOCKET_UNSUPPORTED` once either was called, 0 before
 */
export const socketLastError = (): i32 => {
  // Never true, as in `socketRefuse`.
  if (SOCKET_WORD_LAST_ERROR >= toI32(SOCKET_CTRL.length)) {
    return 0
  }
  return SOCKET_CTRL[SOCKET_WORD_LAST_ERROR]
}

/**
 * Does nothing: there is no connection to close.
 *
 * @param code - the close code a `wasm32` build would send; not read
 */
export const socketClose = (code: i32): void => {
  socketUnused(code)
}
