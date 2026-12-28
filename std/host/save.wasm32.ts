/**
 * `nish/host/save` — one save a program reads back on its next run: up to
 * 16 KiB of text, with the same calls in a browser and on the desktop. This is
 * the half for `wasm32`, where the page that runs the program keeps the save
 * in the browser's `localStorage`. The program and the page share module
 * storage, and the page's `attachSave` (which `nish/page/game` and
 * `nish/page/gfx` call for any module that has this storage) reads the save
 * before the program starts and stores a new one after a step. A program that
 * does not import this module pays nothing.
 *
 *     import { saveOpen, saveRead, saveWrite } from "nish/host/save";
 *
 *     saveOpen("my-game");              // once, before the other calls
 *     const text: string = saveRead();  // "" on a first run
 *     saveWrite("best 65.2");           // when there is something to keep
 *
 * The page has to turn its half on, with the name of the save:
 *
 *     await startGame(canvas, "game.wasm", { save: "my-game" });
 *
 * | Storage | Size | Written by | Holds |
 * | --- | --- | --- | --- |
 * | `SAVE_CTRL` | `Int32Array(8)` | both, by word | `[request, state, length, opened]`, then four reserved words |
 * | `SAVE_TEXT` | `u8[16 KiB]` | both | the last text taken, UTF-8, `length` bytes |
 *
 * **The control words.** The page writes the text, `length` (word 2) and
 * `state` (word 1) once, before the program starts. After that the program
 * writes the text and `length`, and sets `request` (word 0) to 1. The page
 * clears it and writes `state` when it has stored the text, or has failed to.
 * `opened` (word 3) is the program's own.
 *
 * **When it is stored.** After the step that called `saveWrite`, so several
 * writes in one step are stored once. One made while drawing waits for the
 * next step, which on a page that waits for events may be a long time off: call
 * `requestRedraw()` there. A page that stops or is left stores a write still
 * waiting.
 *
 * **The page names the save.** It is kept under `nish:` and the name in the
 * page's `save` option. The name given to `saveOpen` is checked and otherwise
 * not used here, so a program cannot reach another key of the site.
 *
 * **Two tabs of one page** share the save, and the last write wins.
 *
 * **The text is the player's to edit**, and any script of the same site can
 * edit it too. Read it as input from a stranger.
 *
 * **Building it.** As for `nish/host/game`: `--target wasm32`, linked with
 * `--profile wasm-host`, which exports the storage above for the page. The
 * `SAVE_*` names are the page's keys and are reserved. On `wasm32-wasi` there
 * is no page, so the state is `SAVE_OFF` and nothing is kept.
 *
 * It needs no capability here: the page does the storing. On the desktop it
 * needs entropy, env, fs.read and fs.write.
 */
import { saveNameOk } from "nish/host/save-place"
import { textRead, textWrite } from "nish/host/text"

/** The most a save holds, in bytes of UTF-8. */
export const SAVE_MAX_BYTES: i32 = 16384

/** State: `saveOpen` was not called, or it refused the name. */
export const SAVE_CLOSED: i32 = 0

/** State: there is nowhere to keep a save, or the one there cannot be read, so `saveWrite` answers false. */
export const SAVE_OFF: i32 = 1

/** State: the save works. */
export const SAVE_READY: i32 = 2

/** State: the last write was not kept, as on a full disk. A later write tries again. */
export const SAVE_REFUSED: i32 = 3

/**
 * The control words: `[request, state, length, opened]`, then four reserved
 * words. The calls below read and write them; a program reads this array only
 * to look at them.
 */
export const SAVE_CTRL = new Int32Array(8)

/** The last text taken, as UTF-8: `SAVE_MAX_BYTES` bytes, of which `length` are used. */
export const SAVE_TEXT = new Array<u8>(16384)

const SAVE_WORD_REQUEST: i32 = 0
const SAVE_WORD_STATE: i32 = 1
const SAVE_WORD_LENGTH: i32 = 2
const SAVE_WORD_OPENED: i32 = 3

const SAVE_OPENED: i32 = 1
const SAVE_NAME_REFUSED: i32 = 2

const readWord = (ctrl: Int32Array, word: i32): i32 => {
  // Never true: every caller names one of the words above, and the array is
  // long enough for the module's life. The test is what proves the read.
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
 * Opens the save called `name`, which the page has read by now. Call it once,
 * before the other calls: a second call answers what the first did and changes
 * nothing.
 *
 * @param name - the save's name: 1 to 64 lowercase letters, digits and `-`,
 *   starting with a letter or a digit, and not a name Windows keeps for a
 *   device, such as `con`. Use the game's own.
 * @returns true when there is somewhere to keep a save; false when the name is
 *   refused or there is nowhere, which `saveState()` tells apart
 */
export const saveOpen = (name: string): boolean => {
  if (readWord(SAVE_CTRL, SAVE_WORD_OPENED) === 0) {
    writeWord(SAVE_CTRL, SAVE_WORD_OPENED, saveNameOk(name) ? SAVE_OPENED : SAVE_NAME_REFUSED)
  }
  return saveState() >= SAVE_READY
}

/**
 * The last text taken: what the last run left, or what this one wrote since,
 * whether or not that was kept. It is a new string at each call, so read it
 * once, at the start.
 *
 * @returns the text; `""` when there is none, when the browser holds more than
 *   `SAVE_MAX_BYTES` or refuses to be read, or when no save is open
 */
export const saveRead = (): string => {
  if (saveState() < SAVE_READY) {
    return ""
  }
  const text: string | null = textRead(SAVE_TEXT, readWord(SAVE_CTRL, SAVE_WORD_LENGTH))
  return text ?? ""
}

/**
 * Takes `text` as the save, in place of the last one. Call it when something
 * changed, not every frame: the page stores it after the step. Whether it was
 * kept is `saveState()`'s to say from the next step on, and at once on the
 * desktop.
 *
 * @param text - what to keep, at most `SAVE_MAX_BYTES` bytes of UTF-8. Text
 *   that is not valid UTF-8 is taken, but the page does not keep it and the
 *   state becomes `SAVE_REFUSED`; the desktop keeps it
 * @returns true when the text was taken; false, with the old text still there,
 *   when it is too long, no save is open, there is nowhere to keep one or the
 *   save there could not be read
 */
export const saveWrite = (text: string): boolean => {
  if (saveState() < SAVE_READY) {
    return false
  }
  const length: i32 = textWrite(SAVE_TEXT, 0, text)
  if (length < 0) {
    return false
  }
  writeWord(SAVE_CTRL, SAVE_WORD_LENGTH, length)
  writeWord(SAVE_CTRL, SAVE_WORD_REQUEST, 1)
  return true
}

/**
 * How the save is doing.
 *
 * @returns `SAVE_CLOSED`, `SAVE_OFF`, `SAVE_READY` or `SAVE_REFUSED`
 */
export const saveState = (): i32 => {
  if (readWord(SAVE_CTRL, SAVE_WORD_OPENED) !== SAVE_OPENED) {
    return SAVE_CLOSED
  }
  // No page has written the word when the page gave no option, or there is no page.
  const state: i32 = readWord(SAVE_CTRL, SAVE_WORD_STATE)
  return state === SAVE_CLOSED ? SAVE_OFF : state
}
