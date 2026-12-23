/**
 * `nish/host/fetch` on a native target, where no page runs the program and so
 * nothing makes its request: the same exports as the `wasm32` module, which is
 * the one the reference describes, and a `fetchGet` that answers `false` with
 * `FETCH_UNSUPPORTED`. A program written for both targets compiles on both and
 * finds out when it runs. The state stays `FETCH_IDLE`. A native program that
 * wants the answer asks with `nish/net/fetch`.
 *
 * The storage is here, at its full size, because the two files of a pair
 * export the same names with the same declarations. No page reads it and
 * nothing here writes more than one word of it, so it costs a native program
 * zeroed memory it never touches.
 */

/** State: no request has been made yet. */
export const FETCH_IDLE: i32 = 0

/** State: the page is asking, or the answer is still on its way. */
export const FETCH_PENDING: i32 = 1

/** State: an answer arrived, whatever its status; `fetchBody` reads it. The body may be incomplete. */
export const FETCH_DONE: i32 = 2

/** State: there is no answer to read; `fetchFailure()` says why. */
export const FETCH_FAILED: i32 = 3

/**
 * `fetchFailure()`: the answer is longer than `FETCH_BODY`.
 * `fetchLastError()`: the URL, the content type or the body to send is longer than its storage.
 */
export const FETCH_TOO_LONG: i32 = 1

/** `fetchLastError()`: this target has no page to ask. */
export const FETCH_UNSUPPORTED: i32 = 2

/** `fetchLastError()`: the last request has not ended. */
export const FETCH_BUSY: i32 = 3

/** `fetchLastError()`: the range to send does not lie in its array. */
export const FETCH_BAD_RANGE: i32 = 4

/** `fetchFailure()`: the URL does not parse or the page does not ask for it, or the content type is not a header's value. */
export const FETCH_REFUSED: i32 = 5

/** `fetchFailure()`: the whole answer had not arrived at the page's time limit, 8 seconds by default. */
export const FETCH_TIMED_OUT: i32 = 6

/**
 * `fetchFailure()`: the browser gave no answer, or lost it part way. It does
 * not tell a page which: a server that is down, another origin that does not
 * allow this page, and the page's own policy all read the same.
 */
export const FETCH_LOST: i32 = 7

/** The control words. Natively only `lastError` (word 9) is ever written. */
export const FETCH_CTRL = new Int32Array(16)

/** The URL's storage on `wasm32`; never written natively. */
export const FETCH_URL = new Array<u8>(1024)

/** The content type's storage on `wasm32`; never written natively. */
export const FETCH_TYPE = new Array<u8>(128)

/** The storage of the body to send on `wasm32`; never written natively. */
export const FETCH_SEND = new Array<u8>(16384)

/** The answer's storage on `wasm32`; natively no answer ever arrives. */
export const FETCH_BODY = new Array<u8>(65536)

const FETCH_WORD_LAST_ERROR: i32 = 9

const refuse = (ctrl: Int32Array): boolean => {
  // Never false: `FETCH_CTRL` is sixteen words for the module's life. The
  // test is what proves the store.
  if (FETCH_WORD_LAST_ERROR < toI32(ctrl.length)) {
    ctrl[FETCH_WORD_LAST_ERROR] = FETCH_UNSUPPORTED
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
 * Refuses: a native build has no page to ask.
 *
 * @param url - what a `wasm32` build would ask for; not read
 * @returns false, with `fetchLastError()` set to `FETCH_UNSUPPORTED`
 */
export const fetchGet = (url: string): boolean => {
  unused(url)
  return refuse(FETCH_CTRL)
}

/**
 * Refuses: a native build has no page to ask.
 *
 * @param url - where a `wasm32` build would send the body; not read
 * @param contentType - the `Content-Type` a `wasm32` build would send; not read
 * @param src - the array the body's bytes would be read from; not read
 * @param at - where in `src` the body starts
 * @param n - the body's length in bytes
 * @returns false, with `fetchLastError()` set to `FETCH_UNSUPPORTED`
 */
export const fetchPost = (url: string, contentType: string, src: readonly u8[], at: i32, n: i32): boolean => {
  unused(url)
  unused(contentType)
  unused(src.length)
  unused(at)
  unused(n)
  return refuse(FETCH_CTRL)
}

/**
 * The request's state, which natively never leaves `FETCH_IDLE`.
 *
 * @returns `FETCH_IDLE`
 */
export const fetchState = (): i32 => FETCH_IDLE

/**
 * The answer's HTTP status; natively there is never one.
 *
 * @returns 0
 */
export const fetchStatus = (): i32 => 0

/**
 * Finds no body: no answer ever arrives natively.
 *
 * @param dst - the array a body would be copied into; not written
 * @returns -1
 */
export const fetchBody = (dst: u8[]): i32 => {
  unused(dst.length)
  return -1
}

/**
 * Whether an answer came by a redirect; natively there is never one.
 *
 * @returns false
 */
export const fetchRedirected = (): boolean => false

/**
 * Why the last request failed; natively none is ever made.
 *
 * @returns 0
 */
export const fetchFailure = (): i32 => 0

/**
 * Why the last `fetchGet` or `fetchPost` answered `false`.
 *
 * @returns `FETCH_UNSUPPORTED` once either was called, 0 before
 */
export const fetchLastError = (): i32 => {
  // Never true, as in `refuse`.
  if (FETCH_WORD_LAST_ERROR >= toI32(FETCH_CTRL.length)) {
    return 0
  }
  return FETCH_CTRL[FETCH_WORD_LAST_ERROR]
}
