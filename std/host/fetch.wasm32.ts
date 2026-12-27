/**
 * `nish/host/fetch` — one small HTTP request at a time for a program built
 * for `wasm32`, made by the page that runs it: which server to join, a token,
 * a certificate hash. A `wasm32` program cannot wait, so it starts a request
 * in one step and reads the answer in a later one. The program writes the
 * request into module storage, and the page's `attachFetch` (which
 * `nish/page/game` and `nish/page/gfx` call for any module that has this
 * storage) makes it and writes the answer back between steps. A program that
 * does not import this module pays nothing.
 *
 * | Storage | Size | Written by | Holds |
 * | --- | --- | --- | --- |
 * | `FETCH_CTRL` | `Int32Array(16)` | both, by word | `[request, state, failure, status, bodyLength, redirected, urlLength, typeLength, sendLength, lastError]`, then six reserved words |
 * | `FETCH_URL` | `u8[1024]` | the program | the URL as the program gave it, UTF-8, `urlLength` bytes |
 * | `FETCH_TYPE` | `u8[128]` | the program | a POST's content type, `typeLength` bytes |
 * | `FETCH_SEND` | `u8[16 KiB]` | the program | a POST's body, `sendLength` bytes |
 * | `FETCH_BODY` | `u8[64 KiB]` | the page | the answer's body, `bodyLength` bytes |
 *
 * **The control words.** The program writes `request` (word 0) and the page
 * clears it once it has acted, before the next step: 1 is a GET, 2 a POST.
 * The page writes `state` to `redirected` (words 1 to 5), and an answer all at
 * once, before a step: a step never sees part of one. `lastError` (word 9) is
 * this module's own: why its last `fetchGet` or `fetchPost` answered `false`.
 *
 * **Bounded.** A body longer than `FETCH_BODY` ends in `FETCH_FAILED` with
 * `FETCH_TOO_LONG`, never in a cut body. The page counts the bytes as they
 * arrive, decompressed, and stops the request at the first one too many. A
 * request that has not ended at the page's time limit, 8 seconds unless its
 * `timeoutMs` option says otherwise, body included, ends in `FETCH_TIMED_OUT`.
 *
 * **What the page sends.** The browser's own headers, and `Content-Type` when
 * a POST names one. Cookies go to the page's own origin and to no other. The
 * browser follows a redirect, to another origin too, and a 307 or 308 sends a
 * POST's body on. That origin can receive it without allowing the page: CORS
 * then hides only the answer. `fetchRedirected()` says that there was one.
 *
 * **Nothing here is trusted.** The status and the body are the server's, and
 * this module interprets neither: read the body with a parser that has bounds,
 * `nish/json-tokenizer` for JSON. The page reads the control words, the URL, the type and
 * the body to send as untrusted in the same way.
 *
 *     import { FETCH_DONE, FETCH_IDLE, fetchBody, fetchGet, fetchState, fetchStatus } from "nish/host/fetch";
 *
 *     const buffer: u8[] = new Array<u8>(1024);
 *     const length = new Int32Array(1);
 *
 *     export const step = (nowMs: f64): void => {
 *       if (fetchState() === FETCH_IDLE) fetchGet("/session");
 *       if (fetchState() !== FETCH_DONE || fetchStatus() !== 200) return;
 *       length[0] = fetchBody(buffer); // the bytes of `buffer` that are the body; -1 when it does not fit
 *     };
 *
 * **Building it.** As for `nish/host/game`: `--target wasm32`, linked with
 * `--profile wasm-host`, which exports the storage above for the page. The
 * storage is about 83 KB. The `FETCH_*` names are the page's keys and are
 * reserved. On a native target the module compiles and `fetchGet` answers
 * `false` with `FETCH_UNSUPPORTED`; a native program asks with
 * `nish/net/fetch`.
 *
 * It needs no capability: the page makes the request, and what a page may ask
 * for is the browser's to decide (CORS, and its `connect-src` policy).
 */
import { textWrite } from "nish/host/text"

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

/**
 * The control words: `[request, state, failure, status, bodyLength,
 * redirected, urlLength, typeLength, sendLength, lastError]`, then six
 * reserved words. The calls below read and write them; a program reads this
 * array only to look at them.
 */
export const FETCH_CTRL = new Int32Array(16)

/** The URL, as UTF-8: 1,024 bytes. */
export const FETCH_URL = new Array<u8>(1024)

/** A POST's content type: 128 bytes. */
export const FETCH_TYPE = new Array<u8>(128)

/** A POST's body: 16 KiB. */
export const FETCH_SEND = new Array<u8>(16384)

/** The answer's body: 64 KiB. `fetchBody` copies out of it. */
export const FETCH_BODY = new Array<u8>(65536)

const FETCH_WORD_REQUEST: i32 = 0
const FETCH_WORD_STATE: i32 = 1
const FETCH_WORD_FAILURE: i32 = 2
const FETCH_WORD_STATUS: i32 = 3
const FETCH_WORD_BODY_LENGTH: i32 = 4
const FETCH_WORD_REDIRECTED: i32 = 5
const FETCH_WORD_URL_LENGTH: i32 = 6
const FETCH_WORD_TYPE_LENGTH: i32 = 7
const FETCH_WORD_SEND_LENGTH: i32 = 8
const FETCH_WORD_LAST_ERROR: i32 = 9

const FETCH_REQUEST_GET: i32 = 1
const FETCH_REQUEST_POST: i32 = 2

const readWord = (ctrl: Int32Array, word: i32): i32 => {
  // Never true: every caller names one of the words above, and `FETCH_CTRL`
  // is sixteen for the module's life. The test is what proves the read.
  if (word < 0 || word >= toI32(ctrl.length)) {
    return 0
  }
  return ctrl[word]
}

const writeWord = (ctrl: Int32Array, word: i32, value: i32): void => {
  // Never true, as in `readWord`.
  if (word < 0 || word >= toI32(ctrl.length)) {
    return
  }
  ctrl[word] = value
}

const refuse = (error: i32): boolean => {
  writeWord(FETCH_CTRL, FETCH_WORD_LAST_ERROR, error)
  return false
}

/**
 * Copies `n` bytes of `src` from `at` to the start of `dst`; false, with
 * nothing copied, when they do not lie in both. It is the forward walk of
 * `nish/bytes`'s `tryCopyBytes`, kept here so a game that asks a server links
 * no module it does not need.
 */
const copyBytes = (dst: u8[], src: readonly u8[], at: i32, n: i32): boolean => {
  if (n < 0 || at < 0 || n > toI32(dst.length) || at > toI32(src.length) - n) {
    return false
  }
  // `from` runs from `at` to `at + n`, which the test above holds inside
  // `src`; the loop ends on `i`, and the other two halves prove the accesses.
  let from: i32 = at
  for (let i: i32 = 0; i < n && i < toI32(dst.length) && from < toI32(src.length); i++) {
    dst[i] = src[from]
    from = from + 1
  }
  return true
}

/**
 * Asks the page to GET `url`. The page acts before the next step. The state
 * reads `FETCH_PENDING` from this call on, and then `FETCH_DONE` or
 * `FETCH_FAILED`. The answer before it, read or not, is gone.
 *
 * A URL that is not whole is read against the page's own address:
 * `/path` is the page's own host, `path` is beside the page, and
 * `//host/path` is another host. Browsers read other spellings as `//` too,
 * such as `/\host`, so a URL is not safe to build from untrusted text because
 * its start was checked. The page refuses any scheme but `http:` and
 * `https:`, and a URL with a user name or a password in it.
 *
 * @param url - what to ask for: `/path`, or a whole URL
 * @returns true when the request was made; false when the last one has not
 *   ended (`fetchLastError()` is then `FETCH_BUSY`), or `url` is longer than
 *   `FETCH_URL` (`FETCH_TOO_LONG`)
 */
export const fetchGet = (url: string): boolean => {
  // `FETCH_PENDING` while the page has yet to read the last request, so that
  // one is not written over.
  if (fetchState() === FETCH_PENDING) {
    return refuse(FETCH_BUSY)
  }
  const length: i32 = textWrite(FETCH_URL, 0, url)
  if (length < 0) {
    return refuse(FETCH_TOO_LONG)
  }
  writeWord(FETCH_CTRL, FETCH_WORD_LAST_ERROR, 0)
  writeWord(FETCH_CTRL, FETCH_WORD_URL_LENGTH, length)
  writeWord(FETCH_CTRL, FETCH_WORD_REQUEST, FETCH_REQUEST_GET)
  return true
}

/**
 * Asks the page to POST the `n` bytes of `src` from `at` to `url`, which is
 * read as `fetchGet` reads it. The bytes are copied, so `src` is the
 * program's again at once.
 *
 * To another origin a browser first asks that server's leave for most content
 * types, `application/json` among them.
 *
 * @param url - where to send it: `/path`, or a whole URL
 * @param contentType - the `Content-Type` header, such as `application/json`;
 *   empty sends none
 * @param src - the array the body's bytes are read from
 * @param at - where in `src` the body starts
 * @param n - the body's length in bytes
 * @returns true when the request was made; false when the last one has not
 *   ended (`fetchLastError()` is then `FETCH_BUSY`), the range does not lie in
 *   `src` (`FETCH_BAD_RANGE`), or `url`, `contentType` or the body is longer
 *   than its storage (`FETCH_TOO_LONG`)
 */
export const fetchPost = (url: string, contentType: string, src: readonly u8[], at: i32, n: i32): boolean => {
  if (fetchState() === FETCH_PENDING) {
    return refuse(FETCH_BUSY)
  }
  if (n < 0 || at < 0 || at > toI32(src.length) - n) {
    return refuse(FETCH_BAD_RANGE)
  }
  const urlLength: i32 = textWrite(FETCH_URL, 0, url)
  const typeLength: i32 = textWrite(FETCH_TYPE, 0, contentType)
  // The range lies in `src` by the test above, so the copy refuses only a
  // body longer than its storage.
  if (urlLength < 0 || typeLength < 0 || !copyBytes(FETCH_SEND, src, at, n)) {
    return refuse(FETCH_TOO_LONG)
  }
  writeWord(FETCH_CTRL, FETCH_WORD_LAST_ERROR, 0)
  writeWord(FETCH_CTRL, FETCH_WORD_URL_LENGTH, urlLength)
  writeWord(FETCH_CTRL, FETCH_WORD_TYPE_LENGTH, typeLength)
  writeWord(FETCH_CTRL, FETCH_WORD_SEND_LENGTH, n)
  writeWord(FETCH_CTRL, FETCH_WORD_REQUEST, FETCH_REQUEST_POST)
  return true
}

/**
 * The request's state: what the page last wrote, or `FETCH_PENDING` once
 * `fetchGet` or `fetchPost` has answered `true` and the page has yet to act.
 *
 * @returns `FETCH_IDLE`, `FETCH_PENDING`, `FETCH_DONE` or `FETCH_FAILED`
 */
export const fetchState = (): i32 =>
  readWord(FETCH_CTRL, FETCH_WORD_REQUEST) !== 0 ? FETCH_PENDING : readWord(FETCH_CTRL, FETCH_WORD_STATE)

/**
 * The answer's HTTP status. An error status such as 404 is an answer like any
 * other: the state is `FETCH_DONE`, and the body is what the server sent.
 *
 * @returns the status, 0 unless the state is `FETCH_DONE`
 */
export const fetchStatus = (): i32 =>
  fetchState() === FETCH_DONE ? readWord(FETCH_CTRL, FETCH_WORD_STATUS) : 0

/**
 * Copies the answer's body to the start of `dst`. It can be read again,
 * into a larger array too, until the next request.
 *
 * @param dst - the array the body is copied into
 * @returns the body's length in bytes, 0 for an empty one; -1, with nothing
 *   copied, when `dst` has no room for it or the state is not `FETCH_DONE`
 */
export const fetchBody = (dst: u8[]): i32 => {
  if (fetchState() !== FETCH_DONE) {
    return -1
  }
  const n: i32 = readWord(FETCH_CTRL, FETCH_WORD_BODY_LENGTH)
  return copyBytes(dst, FETCH_BODY, 0, n) ? n : -1
}

/**
 * Whether the browser followed a redirect to the answer, so that a server
 * other than the one asked may have written it.
 *
 * @returns true after at least one redirect; false unless the state is
 *   `FETCH_DONE`
 */
export const fetchRedirected = (): boolean =>
  fetchState() === FETCH_DONE && readWord(FETCH_CTRL, FETCH_WORD_REDIRECTED) !== 0

/**
 * Why there is no answer, once the state is `FETCH_FAILED`.
 *
 * @returns `FETCH_TOO_LONG`, `FETCH_REFUSED`, `FETCH_TIMED_OUT` or
 *   `FETCH_LOST`; 0 in any other state
 */
export const fetchFailure = (): i32 =>
  fetchState() === FETCH_FAILED ? readWord(FETCH_CTRL, FETCH_WORD_FAILURE) : 0

/**
 * Why the last `fetchGet` or `fetchPost` answered `false`.
 *
 * @returns `FETCH_BUSY`, `FETCH_TOO_LONG`, `FETCH_BAD_RANGE` or
 *   `FETCH_UNSUPPORTED`, or 0 after a call that answered `true`
 */
export const fetchLastError = (): i32 => readWord(FETCH_CTRL, FETCH_WORD_LAST_ERROR)
