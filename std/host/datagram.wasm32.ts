/**
 * `nish/host/datagram` — unreliable datagrams for a game built for `wasm32`,
 * over one WebTransport session pumped by the page that runs it. The shape is
 * `nish/host/socket`'s: the game writes a request and its outbound datagrams
 * into module storage, and the page's `attachDatagram` (which
 * `nish/page/game` and `nish/page/gfx` call for any game that has this
 * storage) acts on them between steps and writes what arrived back. A game
 * that does not import this module pays nothing.
 *
 * A datagram may be lost, repeated or late, and none is sent again. That is
 * the point: a position that is out of date is worth less than the next one,
 * and nothing waits behind it. What must arrive goes over `nish/host/socket`.
 *
 * | Storage | Size | Written by | Holds |
 * | --- | --- | --- | --- |
 * | `DATAGRAM_CTRL` | `Int32Array(16)` | both, by word | `[request, state, closeCode, maxSize, urlLength, closeReason, droppedOut, droppedIn, lastError]`, then seven reserved words |
 * | `DATAGRAM_URL` | `u8[1024]` | the game | the URL to connect to as the game gave it, UTF-8, `urlLength` bytes |
 * | `DATAGRAM_CERT` | `u8[33]` | the game | 1 when a certificate hash is set and 0 when not, then its 32 bytes |
 * | `DATAGRAM_OUT` | `u8[8 + 16 KiB]` | the game | a `nish/host/ring` byte ring of datagrams to send |
 * | `DATAGRAM_IN` | `u8[8 + 64 KiB]` | the page | a byte ring of datagrams that arrived |
 *
 * **The control words.** The game writes `request` (word 0) and the page
 * clears it once it has acted, before the next step: 1 asks for a session at
 * `DATAGRAM_URL`, 2 for a close with the code in `closeCode`. The game clears
 * it itself to take a connect back. The page writes
 * `state` (word 1, one of `DATAGRAM_IDLE` to `DATAGRAM_CLOSED`), `closeCode`
 * and `closeReason` (words 2 and 5) when a session ends, `maxSize` (word 3)
 * around each step, and the two counts (words 6 and 7). `lastError` (word 8)
 * is this module's own: why its last `datagramConnect` or `datagramSend`
 * answered `false`.
 *
 * **Drops, not queues.** The page keeps the newest 64 datagrams that arrived
 * since the last step and moves them into `DATAGRAM_IN` before the next one.
 * When a 65th arrives the oldest it holds goes, and `datagramDropped` counts
 * it. What already lies in `DATAGRAM_IN` stays until the game reads it, so a
 * game reads until `DATAGRAM_EMPTY` on every step.
 *
 * In the other direction a step may send as many datagrams as `DATAGRAM_OUT`
 * holds: 16 KiB, counting 4 bytes more for each. Past that `datagramSend`
 * answers `false`. (`nish/page/gfx` empties it once a frame, so there the
 * steps of one frame share it.) The page hands them to the browser, in order,
 * when the step ends, and the browser holds up to 64 it has not sent. Past
 * that, old datagrams make way for new ones: once the game sends again,
 * whatever has waited over 50 ms is dropped, and `datagramDropped` counts it.
 * The browser also drops what it has held too long, and nothing counts that.
 *
 * The 64 holds in Chrome, Edge, Firefox from 160 and Safari from 27.3. In
 * Safari 26.4 to 27.2 and Firefox before 160 slow frames can lose datagrams.
 *
 * **Unavailable is a state.** A browser without WebTransport, a server that
 * refuses, and one that has not answered in 8 seconds all end in
 * `DATAGRAM_CLOSED`, and `datagramCloseReason()` says which. The game then
 * opens `nish/host/socket`: only the game knows the other URL.
 *
 * **Nothing here is trusted.** The bytes `datagramReceive` copies out came
 * from the network and this module interprets none of them. The page reads
 * the control words, the URL, the hash and `DATAGRAM_OUT` as untrusted in the
 * same way.
 *
 *     import { DATAGRAM_IDLE, DATAGRAM_OPEN, datagramConnect, datagramReceive, datagramSend, datagramState } from "nish/host/datagram";
 *
 *     const position: u8[] = [1, 2, 3, 4];
 *     const snapshot: u8[] = new Array<u8>(2048);
 *     const anyCertificate: u8[] = [];
 *
 *     export const step = (nowMs: f64): void => {
 *       if (datagramState() === DATAGRAM_IDLE) datagramConnect("https://play.example:4433/game", anyCertificate);
 *       if (datagramState() !== DATAGRAM_OPEN) return;
 *       datagramSend(position, 0, 4);
 *       let n: i32 = datagramReceive(snapshot, 0);
 *       while (n >= 0) {
 *         // `snapshot[0..n]` is one whole datagram.
 *         n = datagramReceive(snapshot, 0);
 *       }
 *     };
 *
 * **Building it.** As for `nish/host/game`: `--target wasm32`, linked with
 * `--profile wasm-host`, which exports the storage above for the page. The
 * storage is about 82 KB. The `DATAGRAM_*` names are the page's keys and are
 * reserved. On a native target the module compiles and `datagramConnect`
 * answers `false` with `DATAGRAM_UNSUPPORTED`, so a game is written for both
 * builds without a branch.
 *
 * It needs no capability: the page opens the session, and what a page may
 * connect to is the browser's to decide (a secure page, and its
 * `connect-src` policy).
 */
import { byteRingPush, byteRingShift } from "nish/host/ring"
import { textWrite } from "nish/host/text"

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
 * The control words: `[request, state, closeCode, maxSize, urlLength,
 * closeReason, droppedOut, droppedIn, lastError]`, then seven reserved words.
 * The module comment says who writes each.
 */
export const DATAGRAM_CTRL = new Int32Array(16)

/** The URL `datagramConnect` was given, UTF-8; `DATAGRAM_CTRL[4]` is its length. */
export const DATAGRAM_URL = new Array<u8>(1024)

/** The certificate hash `datagramConnect` was given: 1 when there is one and 0 when not, then its 32 bytes. */
export const DATAGRAM_CERT = new Array<u8>(33)

/** The datagrams to send: a `nish/host/ring` byte ring the page drains after each step. */
export const DATAGRAM_OUT = new Array<u8>(8 + 16384)

/** The datagrams that arrived: a `nish/host/ring` byte ring the page fills before each step. */
export const DATAGRAM_IN = new Array<u8>(8 + 65536)

const DATAGRAM_WORD_REQUEST: i32 = 0
const DATAGRAM_WORD_STATE: i32 = 1
const DATAGRAM_WORD_CLOSE_CODE: i32 = 2
const DATAGRAM_WORD_MAX_SIZE: i32 = 3
const DATAGRAM_WORD_URL_LENGTH: i32 = 4
const DATAGRAM_WORD_CLOSE_REASON: i32 = 5
const DATAGRAM_WORD_DROPPED_OUT: i32 = 6
const DATAGRAM_WORD_DROPPED_IN: i32 = 7
const DATAGRAM_WORD_LAST_ERROR: i32 = 8

const DATAGRAM_REQUEST_CONNECT: i32 = 1
const DATAGRAM_REQUEST_CLOSE: i32 = 2

const readWord = (ctrl: Int32Array, word: i32): i32 => {
  // Never true: `word` is one of the `DATAGRAM_WORD_*` indices and
  // `DATAGRAM_CTRL` is sixteen words for the module's life. The test is what
  // proves the read.
  if (word < 0 || word >= toI32(ctrl.length)) {
    return 0
  }
  return ctrl[word]
}

const writeWord = (ctrl: Int32Array, word: i32, value: i32): void => {
  // Never true, as in `readWord`: the test is what proves the store.
  if (word < 0 || word >= toI32(ctrl.length)) {
    return
  }
  ctrl[word] = value
}

const emptyRing = (ring: u8[]): void => {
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

const writeHash = (cert: u8[], hash: readonly u8[]): boolean => {
  const n: i32 = toI32(hash.length)
  // The second half is never true: `DATAGRAM_CERT` is 33 bytes. The test is
  // what proves the stores.
  if ((n !== 0 && n !== 32) || toI32(cert.length) < 33) {
    return false
  }
  cert[0] = n === 32 ? 1 : 0
  for (let i: i32 = 0; i < toI32(hash.length) && i < 32; i++) {
    cert[i + 1] = hash[i]
  }
  return true
}

/**
 * Asks the page to open a session at `url`. The page acts before the next
 * step. The state reads `DATAGRAM_CONNECTING` from this call on, and then
 * `DATAGRAM_OPEN`, or `DATAGRAM_CLOSED` when the session could not be opened.
 * Datagrams left from an earlier session,
 * read or not, are dropped, and both counts start again from 0.
 *
 * A whole URL must be `https:`, and the page refuses any other. Anything else
 * is read against the page's own URL, as a link's is, and over `https:`:
 * `/path` is the page's own host, and `//host/path` is another one. Browsers
 * read other spellings as `//` too, such as `/\host`, so a URL is not safe to
 * build from untrusted text because its start was checked.
 *
 * @param url - where to connect: `/path`, or a whole `https:` URL
 * @param certHash - the SHA-256 of the server's certificate, 32 bytes, for a
 *   self-signed one: the browser then takes that certificate alone, and only
 *   an ECDSA P-256 one valid for at most 14 days. Empty for the browser's
 *   normal certificate check
 * @returns true when the request was made; false when a session is already
 *   open, on its way or asked for, `url` is longer than `DATAGRAM_URL`
 *   (`datagramLastError()` is then `DATAGRAM_TOO_LONG`), or `certHash` is
 *   neither empty nor 32 bytes (`DATAGRAM_BAD_HASH`)
 */
export const datagramConnect = (url: string, certHash: readonly u8[]): boolean => {
  writeWord(DATAGRAM_CTRL, DATAGRAM_WORD_LAST_ERROR, 0)
  // `DATAGRAM_CONNECTING` while the page has yet to read the last connect, so
  // that one's URL and hash are not written over.
  const state: i32 = datagramState()
  if (state !== DATAGRAM_IDLE && state !== DATAGRAM_CLOSED) {
    return false
  }
  if (!writeHash(DATAGRAM_CERT, certHash)) {
    writeWord(DATAGRAM_CTRL, DATAGRAM_WORD_LAST_ERROR, DATAGRAM_BAD_HASH)
    return false
  }
  const length: i32 = textWrite(DATAGRAM_URL, 0, url)
  if (length < 0) {
    writeWord(DATAGRAM_CTRL, DATAGRAM_WORD_LAST_ERROR, DATAGRAM_TOO_LONG)
    return false
  }
  emptyRing(DATAGRAM_OUT)
  emptyRing(DATAGRAM_IN)
  writeWord(DATAGRAM_CTRL, DATAGRAM_WORD_URL_LENGTH, length)
  writeWord(DATAGRAM_CTRL, DATAGRAM_WORD_REQUEST, DATAGRAM_REQUEST_CONNECT)
  return true
}

/**
 * Queues the `n` bytes of `src` from `at` as one datagram. The page sends it
 * after this step. A `true` answer does not mean that it arrives.
 *
 * @param src - the array the datagram's bytes are read from
 * @param at - where in `src` the datagram starts
 * @param n - the datagram's length in bytes, at most `datagramMaxSize()`
 * @returns true when the datagram was queued; false when the session is not
 *   open, `DATAGRAM_OUT` has no room for it in this step, the range does not
 *   lie in `src`, or the datagram is longer than `datagramMaxSize()`
 *   (`datagramLastError()` is then `DATAGRAM_TOO_LONG`)
 */
export const datagramSend = (src: readonly u8[], at: i32, n: i32): boolean => {
  writeWord(DATAGRAM_CTRL, DATAGRAM_WORD_LAST_ERROR, 0)
  if (readWord(DATAGRAM_CTRL, DATAGRAM_WORD_STATE) !== DATAGRAM_OPEN) {
    return false
  }
  if (n > readWord(DATAGRAM_CTRL, DATAGRAM_WORD_MAX_SIZE)) {
    writeWord(DATAGRAM_CTRL, DATAGRAM_WORD_LAST_ERROR, DATAGRAM_TOO_LONG)
    return false
  }
  return byteRingPush(DATAGRAM_OUT, src, at, n)
}

/**
 * Takes the oldest datagram that waits and copies it into `dst` at `at`.
 * Datagrams that arrived before a session closed can still be read after it,
 * until the next `datagramConnect`.
 *
 * @param dst - the array the datagram is copied into
 * @param at - where in `dst` the datagram goes
 * @returns the datagram's length in bytes; `DATAGRAM_EMPTY` when none waits;
 *   `DATAGRAM_SHORT` when `dst` has no room for it from `at`, and the
 *   datagram stays where it was. `DATAGRAM_EMPTY` is also the answer when
 *   `DATAGRAM_IN` does not hold what a ring should: the waiting datagrams are
 *   lost, as any datagram may be, and the session goes on
 */
export const datagramReceive = (dst: u8[], at: i32): i32 => {
  const n: i32 = byteRingShift(DATAGRAM_IN, dst, at)
  if (n >= 0) {
    return n
  }
  return n === -2 ? DATAGRAM_SHORT : DATAGRAM_EMPTY
}

/**
 * The session's state: what the page last wrote, or `DATAGRAM_CONNECTING` once
 * `datagramConnect` has answered `true` and the page has yet to act. A page may
 * run several steps before it acts, and each of them sees the connect.
 *
 * @returns `DATAGRAM_IDLE`, `DATAGRAM_CONNECTING`, `DATAGRAM_OPEN` or
 *   `DATAGRAM_CLOSED`
 */
export const datagramState = (): i32 => {
  const state: i32 = readWord(DATAGRAM_CTRL, DATAGRAM_WORD_STATE)
  const asked: boolean = readWord(DATAGRAM_CTRL, DATAGRAM_WORD_REQUEST) === DATAGRAM_REQUEST_CONNECT
  return asked && (state === DATAGRAM_IDLE || state === DATAGRAM_CLOSED) ? DATAGRAM_CONNECTING : state
}

/**
 * Why there is no session, once the state is `DATAGRAM_CLOSED`.
 *
 * @returns `DATAGRAM_ENDED`, `DATAGRAM_UNAVAILABLE`, `DATAGRAM_REFUSED`,
 *   `DATAGRAM_TIMED_OUT` or `DATAGRAM_LOST`; 0 before a session has ended
 */
export const datagramCloseReason = (): i32 => readWord(DATAGRAM_CTRL, DATAGRAM_WORD_CLOSE_REASON)

/**
 * The code the session was closed with, when `datagramCloseReason()` is
 * `DATAGRAM_ENDED`: the server's, or the one `datagramClose` was given. The
 * codes are the application's own, and one past 2,147,483,647 reads as that.
 *
 * @returns the close code, 0 when none was given
 */
export const datagramCloseCode = (): i32 => readWord(DATAGRAM_CTRL, DATAGRAM_WORD_CLOSE_CODE)

/**
 * The longest datagram the path to the server takes now, in bytes. It may
 * change while a session is open, so read it before filling a datagram; about
 * 1,000 to 1,200 is usual.
 *
 * @returns the byte count, 0 when no session is open
 */
export const datagramMaxSize = (): i32 => readWord(DATAGRAM_CTRL, DATAGRAM_WORD_MAX_SIZE)

/**
 * How many datagrams the page has dropped since the session was asked for,
 * one way or the other, and how many the browser refused. What the browser
 * took and dropped later, or the network or the server lost, is not known here
 * and not counted, nor is a datagram `datagramSend` refused.
 *
 * @param way - `DATAGRAM_SENT` for the game's own, `DATAGRAM_RECEIVED` for
 *   the server's
 * @returns the count, 0 for any other `way`
 */
export const datagramDropped = (way: i32): i32 => {
  if (way === DATAGRAM_SENT) {
    return readWord(DATAGRAM_CTRL, DATAGRAM_WORD_DROPPED_OUT)
  }
  return way === DATAGRAM_RECEIVED ? readWord(DATAGRAM_CTRL, DATAGRAM_WORD_DROPPED_IN) : 0
}

/**
 * Why the last `datagramConnect` or `datagramSend` answered `false`.
 *
 * @returns `DATAGRAM_TOO_LONG`, `DATAGRAM_BAD_HASH`, `DATAGRAM_UNSUPPORTED`,
 *   or 0 for a reason that may pass (a session not open, a full ring) and
 *   after a call that answered `true`
 */
export const datagramLastError = (): i32 => readWord(DATAGRAM_CTRL, DATAGRAM_WORD_LAST_ERROR)

/**
 * Asks the page to close the session. The page acts before the next step, and
 * the state is then `DATAGRAM_CLOSED` with the reason `DATAGRAM_ENDED`.
 * What the browser has not taken by then is dropped and counted, and that may
 * be all but the first datagram of this step. Send last words a few steps
 * before the close, or put them in `code`.
 *
 * A `datagramConnect` the page has not acted on yet is taken back: no session
 * is opened and the state reads as it did before, but the datagrams that
 * connect dropped are gone. Without a session it does nothing.
 *
 * @param code - the application's own code for the server, 0 or more; the
 *   page sends 0 in place of a negative one
 */
export const datagramClose = (code: i32): void => {
  const state: i32 = readWord(DATAGRAM_CTRL, DATAGRAM_WORD_STATE)
  if (state !== DATAGRAM_CONNECTING && state !== DATAGRAM_OPEN) {
    // No session yet: take back a connect the page has not acted on. The code
    // a closed session ended with stays.
    if (readWord(DATAGRAM_CTRL, DATAGRAM_WORD_REQUEST) === DATAGRAM_REQUEST_CONNECT) {
      writeWord(DATAGRAM_CTRL, DATAGRAM_WORD_REQUEST, 0)
    }
    return
  }
  writeWord(DATAGRAM_CTRL, DATAGRAM_WORD_CLOSE_CODE, code)
  writeWord(DATAGRAM_CTRL, DATAGRAM_WORD_REQUEST, DATAGRAM_REQUEST_CLOSE)
}
