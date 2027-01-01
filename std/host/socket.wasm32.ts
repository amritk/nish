/**
 * `nish/host/socket` — one WebSocket for a game built for `wasm32`, pumped by
 * the page that runs it. The game never imports a host function: it writes a
 * request and its outbound messages into module storage, and the page's
 * `attachSocket` (which `nish/page/game` and `nish/page/gfx` call for any game
 * that has this storage) acts on them between steps and writes what arrived
 * back. A game that imports this module gets a socket; one that does not pays
 * nothing.
 *
 * | Storage | Size | Written by | Holds |
 * | --- | --- | --- | --- |
 * | `SOCKET_CTRL` | `Int32Array(16)` | both, by word | `[request, state, closeCode, bufferedAmount, urlLength, generation, lastError]`, then nine reserved words |
 * | `SOCKET_URL` | `u8[1024]` | the game | the URL to connect to, UTF-8, `urlLength` bytes |
 * | `SOCKET_OUT` | `u8[8 + 256 KiB]` | the game | a `nish/host/ring` byte ring of messages to send |
 * | `SOCKET_IN` | `u8[8 + 1 MiB]` | the page | a byte ring of messages that arrived |
 *
 * **The control words.** The game writes `request` (word 0) and the page
 * clears it once it has acted, before the next step: 1 asks for a connection
 * to `SOCKET_URL`, 2 for a close with the code in `closeCode`, and 3 tells the
 * page the game found `SOCKET_IN` corrupt. The page writes `state` (word 1,
 * one of `SOCKET_IDLE` to `SOCKET_CLOSED`), `closeCode` (word 2) when a
 * connection ends, `bufferedAmount` (word 3) after each step, and
 * `generation` (word 5), a count of the connects it has acted on; neither
 * half reads it: the page knows an old connection by its socket. `lastError`
 * (word 6) is this module's own: why its last `socketConnect` or `socketSend`
 * answered `false`.
 *
 * **Messages.** Every message is binary and whole: `socketSend` puts one
 * record on `SOCKET_OUT` and the page hands each record to `WebSocket.send`
 * after the step; each message the page receives is one record on
 * `SOCKET_IN`, which `socketReceive` takes. A message of up to 262,140 bytes
 * can be sent and one of up to 1,048,572 received. Messages that arrive while
 * `SOCKET_IN` is full wait in the page, in order, and move in before later
 * steps; a page whose queue passes its bound (4 MiB unless it says otherwise)
 * ends the connection with code 1009. A text message ends it with 1003, as
 * a record has no room to say which kind it was: a protocol written as text
 * goes over binary messages.
 *
 * **Nothing here is trusted.** The bytes `socketReceive` copies out came from
 * the network and this module interprets none of them. The page reads the
 * control words and `SOCKET_OUT` as untrusted in the same way.
 *
 *     import { SOCKET_IDLE, SOCKET_OPEN, socketConnect, socketReceive, socketSend, socketState } from "nish/host/socket";
 *
 *     const hello: u8[] = [104, 105];
 *     const message: u8[] = new Array<u8>(4096);
 *     let greeted: boolean = false;
 *
 *     export const step = (nowMs: f64): void => {
 *       if (socketState() === SOCKET_IDLE) socketConnect("/ws");
 *       if (socketState() !== SOCKET_OPEN) return;
 *       if (!greeted) greeted = socketSend(hello, 0, 2);
 *       let n: i32 = socketReceive(message, 0);
 *       while (n >= 0) {
 *         // `message[0..n]` is one whole message.
 *         n = socketReceive(message, 0);
 *       }
 *     };
 *
 * **Building it.** As for `nish/host/game`: `--target wasm32`, linked with
 * `--profile wasm-host`, which exports the storage above for the page. The
 * storage is about 1.3 MB, so pin the memory (`--memory`) with that in mind;
 * a two-memory module (the default) holds a copy of it in the memory the page
 * reads too, beside the exchange area (`--exchange`).
 * The `SOCKET_*` names are the page's keys and are reserved. On a native
 * target the module compiles and `socketConnect` answers `false` with
 * `SOCKET_UNSUPPORTED`, so a game written for both builds without a branch.
 *
 * It needs no capability: the page opens the socket, and what a page may
 * connect to is the browser's to decide (the same-origin rules and the page's
 * `connect-src` policy).
 */
import { byteRingPush, byteRingShift } from "nish/host/ring"
import { textWrite } from "nish/host/text"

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
 * The control words: `[request, state, closeCode, bufferedAmount, urlLength,
 * generation, lastError]`, then nine reserved words. The module comment says
 * who writes each.
 */
export const SOCKET_CTRL = new Int32Array(16)

/** The URL `socketConnect` was given, UTF-8; `SOCKET_CTRL[4]` is its length. */
export const SOCKET_URL = new Array<u8>(1024)

/** The messages to send: a `nish/host/ring` byte ring the page drains while the socket is open. */
export const SOCKET_OUT = new Array<u8>(8 + 262144)

/** The messages that arrived: a `nish/host/ring` byte ring the page fills. */
export const SOCKET_IN = new Array<u8>(8 + 1048576)

const SOCKET_WORD_REQUEST: i32 = 0
const SOCKET_WORD_STATE: i32 = 1
const SOCKET_WORD_CLOSE_CODE: i32 = 2
const SOCKET_WORD_BUFFERED: i32 = 3
const SOCKET_WORD_URL_LENGTH: i32 = 4
const SOCKET_WORD_LAST_ERROR: i32 = 6

const SOCKET_REQUEST_CONNECT: i32 = 1
const SOCKET_REQUEST_CLOSE: i32 = 2
const SOCKET_REQUEST_FAIL: i32 = 3

const socketWord = (ctrl: Int32Array, word: i32): i32 => {
  // Never true: `word` is one of the `SOCKET_WORD_*` indices and `SOCKET_CTRL`
  // is sixteen words for the module's life. The test is what proves the read.
  if (word < 0 || word >= toI32(ctrl.length)) {
    return 0
  }
  return ctrl[word]
}

const socketSetWord = (ctrl: Int32Array, word: i32, value: i32): void => {
  // Never true, as in `socketWord`: the test is what proves the store.
  if (word < 0 || word >= toI32(ctrl.length)) {
    return
  }
  ctrl[word] = value
}

const socketEmptyRing = (ring: u8[]): void => {
  // Never true: both rings are longer than their eight bytes of counts. The
  // test is what proves the stores.
  if (toI32(ring.length) < 8) {
    return
  }
  // A byte ring is empty when its head and its tail are equal, and zero is
  // what a fresh one holds.
  for (let i: i32 = 0; i < 8; i++) {
    ring[i] = 0
  }
}

/**
 * Asks the page to connect to `url`. The page acts before the next step, so
 * the state changes then, not on return: it reads `SOCKET_CONNECTING`, and
 * then `SOCKET_OPEN`, or `SOCKET_CLOSED` when the connection failed. Messages
 * left from an earlier connection, read or not, are dropped.
 *
 * A URL starting with `/` is the page's own host, over `wss:` when the page
 * is `https:`; a `ws:` or `wss:` URL is used as given, and the page refuses
 * any other (closed, with code 1006).
 *
 * @param url - where to connect: `/path`, or a whole `ws:` or `wss:` URL
 * @returns true when the request was made; false when a connection is
 *   already open or on its way, or `url` is longer than `SOCKET_URL`
 *   (`socketLastError()` is then `SOCKET_TOO_LONG`)
 */
export const socketConnect = (url: string): boolean => {
  socketSetWord(SOCKET_CTRL, SOCKET_WORD_LAST_ERROR, 0)
  const state: i32 = socketWord(SOCKET_CTRL, SOCKET_WORD_STATE)
  if (state !== SOCKET_IDLE && state !== SOCKET_CLOSED) {
    return false
  }
  const length: i32 = textWrite(SOCKET_URL, 0, url)
  if (length < 0) {
    socketSetWord(SOCKET_CTRL, SOCKET_WORD_LAST_ERROR, SOCKET_TOO_LONG)
    return false
  }
  socketEmptyRing(SOCKET_OUT)
  socketEmptyRing(SOCKET_IN)
  socketSetWord(SOCKET_CTRL, SOCKET_WORD_URL_LENGTH, length)
  socketSetWord(SOCKET_CTRL, SOCKET_WORD_REQUEST, SOCKET_REQUEST_CONNECT)
  return true
}

/**
 * Queues the `n` bytes of `src` from `at` as one binary message. The page
 * sends it after this step. A refused message is not kept: when the answer is
 * `false` and `socketLastError()` is 0, send it again on a later step.
 *
 * @param src - the array the message's bytes are read from
 * @param at - where in `src` the message starts
 * @param n - the message's length in bytes
 * @returns true when the message was queued; false when the socket is not
 *   open, `SOCKET_OUT` has no room for it yet, the range does not lie in
 *   `src`, or the message is longer than `SOCKET_OUT` can ever hold
 *   (`socketLastError()` is then `SOCKET_TOO_LONG`)
 */
export const socketSend = (src: readonly u8[], at: i32, n: i32): boolean => {
  socketSetWord(SOCKET_CTRL, SOCKET_WORD_LAST_ERROR, 0)
  if (socketWord(SOCKET_CTRL, SOCKET_WORD_STATE) !== SOCKET_OPEN) {
    return false
  }
  // A record is its four-byte length and its bytes, and the ring's eight
  // bytes of counts hold neither.
  if (n > toI32(SOCKET_OUT.length) - 12) {
    socketSetWord(SOCKET_CTRL, SOCKET_WORD_LAST_ERROR, SOCKET_TOO_LONG)
    return false
  }
  return byteRingPush(SOCKET_OUT, src, at, n)
}

/**
 * Takes the oldest message that arrived and copies it into `dst` at `at`.
 * Messages that arrived before a connection closed can still be read after
 * it, until the next `socketConnect`.
 *
 * @param dst - the array the message is copied into
 * @param at - where in `dst` the message goes
 * @returns the message's length in bytes; `SOCKET_EMPTY` when none waits;
 *   `SOCKET_SHORT` when `dst` has no room for it from `at`, and the message
 *   stays where it was. `SOCKET_EMPTY` is also the answer when `SOCKET_IN`
 *   does not hold what a ring should: the waiting messages are dropped and
 *   the page is asked to end the connection, which it does with code 1002
 */
export const socketReceive = (dst: u8[], at: i32): i32 => {
  const n: i32 = byteRingShift(SOCKET_IN, dst, at)
  if (n >= 0) {
    return n
  }
  if (n === -2) {
    return SOCKET_SHORT
  }
  if (n === -3) {
    // The ring emptied itself. The page is told, because the messages it
    // still holds for this connection follow ones that are now lost.
    socketSetWord(SOCKET_CTRL, SOCKET_WORD_REQUEST, SOCKET_REQUEST_FAIL)
  }
  return SOCKET_EMPTY
}

/**
 * The connection's state, as the page last wrote it.
 *
 * @returns `SOCKET_IDLE`, `SOCKET_CONNECTING`, `SOCKET_OPEN`,
 *   `SOCKET_CLOSING` or `SOCKET_CLOSED`
 */
export const socketState = (): i32 => socketWord(SOCKET_CTRL, SOCKET_WORD_STATE)

/**
 * Why the last connection ended, once the state is `SOCKET_CLOSED`: the
 * WebSocket close code the browser reported, or one of the page's own (1002
 * for a corrupt ring, 1003 for a text message, 1006 for a URL it refused or a
 * connection that failed, 1009 for a message too long or too many waiting).
 *
 * @returns the close code
 */
export const socketCloseCode = (): i32 => socketWord(SOCKET_CTRL, SOCKET_WORD_CLOSE_CODE)

/**
 * The bytes the browser had accepted and not yet sent when the last step
 * ended (`WebSocket.bufferedAmount`). A game that sends faster than the
 * network takes watches this grow.
 *
 * @returns the byte count, at most 2,147,483,647
 */
export const socketBufferedAmount = (): i32 => socketWord(SOCKET_CTRL, SOCKET_WORD_BUFFERED)

/**
 * Why the last `socketConnect` or `socketSend` answered `false`.
 *
 * @returns `SOCKET_TOO_LONG`, `SOCKET_UNSUPPORTED`, or 0 for a reason that
 *   may pass (a socket not open, a ring with no room yet) and after a call
 *   that answered `true`
 */
export const socketLastError = (): i32 => socketWord(SOCKET_CTRL, SOCKET_WORD_LAST_ERROR)

/**
 * Asks the page to close the connection. The page acts before the next step:
 * the state reads `SOCKET_CLOSING` and then `SOCKET_CLOSED`, with the code
 * the browser reports in `socketCloseCode()`. Without a connection (idle,
 * closing or closed, or one `socketConnect` asked for in this same step) it
 * does nothing.
 *
 * @param code - the close code to send: 1000, or one from 3000 to 4999. The
 *   page sends 1000 in place of any other
 */
export const socketClose = (code: i32): void => {
  const state: i32 = socketWord(SOCKET_CTRL, SOCKET_WORD_STATE)
  if (state !== SOCKET_CONNECTING && state !== SOCKET_OPEN) {
    // Nothing to close, and the code a closed connection ended with stays.
    return
  }
  socketSetWord(SOCKET_CTRL, SOCKET_WORD_CLOSE_CODE, code)
  socketSetWord(SOCKET_CTRL, SOCKET_WORD_REQUEST, SOCKET_REQUEST_CLOSE)
}
