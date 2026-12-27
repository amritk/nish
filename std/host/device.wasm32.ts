/**
 * `nish/host/device` — a phone's vibration and its share sheet for a program
 * built for `wasm32`, reached through the page that runs it. The program
 * writes a request into module storage, and the page's `attachDevice` (which
 * `nish/page/game` and `nish/page/gfx` call for any module that has this
 * storage) acts on it between steps: before each one under `nish/page/game`,
 * and once a frame, before that frame's steps, under `nish/page/gfx`. A program
 * that does not import this module pays nothing.
 *
 * | Storage | Size | Written by | Holds |
 * | --- | --- | --- | --- |
 * | `DEVICE_CTRL` | `Int32Array(8)` | both, by word | `[vibrate, share, state, titleLength, textLength]`, then three reserved words |
 * | `DEVICE_TITLE` | `u8[1024]` | the program | the title to share, UTF-8, `titleLength` bytes |
 * | `DEVICE_TEXT` | `u8[1024]` | the program | the text to share, UTF-8, `textLength` bytes |
 *
 * **The control words.** The program writes `vibrate` (word 0), the
 * milliseconds asked for, and `share` (word 1), 1 for a request. The page
 * clears each as it acts on it. The page writes `state` (word 2).
 *
 * **The tap.** A browser opens the share sheet only close after a tap, a
 * click or a key, and a step runs a little later than the tap that caused it.
 * The page asks at once. When the browser refuses for want of a tap, the page
 * keeps the request and asks once more inside the next tap, for up to 10
 * seconds; then the state is `DEVICE_CANCELLED`.
 *
 * **What the page shares.** The title, the text, and the page's own address,
 * its query and fragment included. A program cannot name another address in
 * its place. It can write one in the text, as it can write anything there.
 *
 * **What it cannot do.** An iPhone has no vibration for web pages, so nothing
 * happens there, and a program is not told. A browser does not vibrate before
 * the player's first tap on the page either.
 *
 *     import { deviceShare, deviceVibrate } from "nish/host/device";
 *
 *     export const hit = (): boolean => deviceVibrate(40);
 *
 *     export const boast = (feet: i32): boolean => deviceShare("Home run!", `I hit one ${feet} feet`);
 *
 * **Building it.** As for `nish/host/game`: `--target wasm32`, linked with
 * `--profile wasm-host`, which exports the storage above for the page. The
 * `DEVICE_*` names are the page's keys and are reserved. On a native target
 * the module compiles, both calls answer `false` and the state is
 * `DEVICE_UNSUPPORTED`.
 *
 * It needs no capability: the page does the asking, and what it may do is the
 * browser's to decide.
 */
import { textWrite } from "nish/host/text"

/** State: nothing has been shared yet. */
export const DEVICE_IDLE: i32 = 0

/** State: the page has the request: it waits for a tap, or the share sheet is open. */
export const DEVICE_WAITING: i32 = 1

/** State: the player picked somewhere to share to, and the browser handed the text over. */
export const DEVICE_SHARED: i32 = 2

/** State: nothing was shared: the player closed the sheet, no tap came in time, or the browser refused. */
export const DEVICE_CANCELLED: i32 = 3

/** State: there is no share sheet here, in this browser or on this target, so `deviceShare` answers false. */
export const DEVICE_UNSUPPORTED: i32 = 4

/**
 * The control words: `[vibrate, share, state, titleLength, textLength]`, then
 * three reserved words. The calls below read and write them; a program reads
 * this array only to look at them.
 */
export const DEVICE_CTRL = new Int32Array(8)

/** The title to share, as UTF-8: 1,024 bytes. */
export const DEVICE_TITLE = new Array<u8>(1024)

/** The text to share, as UTF-8: 1,024 bytes. */
export const DEVICE_TEXT = new Array<u8>(1024)

const DEVICE_WORD_VIBRATE: i32 = 0
const DEVICE_WORD_SHARE: i32 = 1
const DEVICE_WORD_STATE: i32 = 2
const DEVICE_WORD_TITLE_LENGTH: i32 = 3
const DEVICE_WORD_TEXT_LENGTH: i32 = 4

const DEVICE_LONGEST_MS: i32 = 1000

const readWord = (ctrl: Int32Array, word: i32): i32 => {
  // Never true: every caller names one of the words above, and `DEVICE_CTRL`
  // is eight for the module's life. The test is what proves the read.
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

/**
 * Asks the page to vibrate the phone once for `ms` milliseconds. Requests made
 * before the page next acts are one, the last: those of one step under
 * `nish/page/game`, those of one frame under `nish/page/gfx`. A later request
 * replaces a vibration still running.
 *
 * @param ms - how long, 1 to 1,000
 * @returns true when the request was left for the page, which is not a promise
 *   that the phone moved: an iPhone does not, nor a computer; false when `ms`
 *   is out of range
 */
export const deviceVibrate = (ms: i32): boolean => {
  if (ms < 1 || ms > DEVICE_LONGEST_MS) {
    return false
  }
  writeWord(DEVICE_CTRL, DEVICE_WORD_VIBRATE, ms)
  return true
}

/**
 * Asks the page to open the system's share sheet with `title`, `text` and the
 * page's own address. Call it in the step that sees the tap on a share button:
 * the browser wants one. The state reads `DEVICE_WAITING` from this call on,
 * until the player has chosen.
 *
 * @param title - the title, at most 1,024 bytes of UTF-8; some targets do not show it
 * @param text - the text, at most 1,024 bytes of UTF-8
 * @returns true when the request was taken; false when the last one has not
 *   ended, `title` or `text` is too long, or the state is `DEVICE_UNSUPPORTED`
 */
export const deviceShare = (title: string, text: string): boolean => {
  const state: i32 = deviceShareState()
  // `DEVICE_WAITING` while the page has yet to read the last request, so that
  // one is not written over.
  if (state === DEVICE_WAITING || state === DEVICE_UNSUPPORTED) {
    return false
  }
  const titleLength: i32 = textWrite(DEVICE_TITLE, 0, title)
  const textLength: i32 = textWrite(DEVICE_TEXT, 0, text)
  if (titleLength < 0 || textLength < 0) {
    return false
  }
  writeWord(DEVICE_CTRL, DEVICE_WORD_TITLE_LENGTH, titleLength)
  writeWord(DEVICE_CTRL, DEVICE_WORD_TEXT_LENGTH, textLength)
  writeWord(DEVICE_CTRL, DEVICE_WORD_SHARE, 1)
  return true
}

/**
 * How the last share went: what the page last wrote, or `DEVICE_WAITING` once
 * `deviceShare` has answered `true` and the page has yet to act. The page
 * writes `DEVICE_UNSUPPORTED` before the program's first step when the browser
 * has no share sheet, so a program can leave its share button out.
 *
 * @returns `DEVICE_IDLE`, `DEVICE_WAITING`, `DEVICE_SHARED`,
 *   `DEVICE_CANCELLED` or `DEVICE_UNSUPPORTED`
 */
export const deviceShareState = (): i32 =>
  readWord(DEVICE_CTRL, DEVICE_WORD_SHARE) !== 0 ? DEVICE_WAITING : readWord(DEVICE_CTRL, DEVICE_WORD_STATE)
