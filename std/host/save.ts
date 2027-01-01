/**
 * `nish/host/save` — one save a program reads back on its next run: up to
 * 16 KiB of text, with the same calls in a browser and on the desktop. This is
 * the desktop half, which keeps the save in a file only this user can read. On
 * a page (`save.wasm32.ts`) the browser keeps it.
 *
 *     import { saveOpen, saveRead, saveWrite } from "nish/host/save";
 *
 *     saveOpen("my-game");              // once, before the other calls
 *     const text: string = saveRead();  // "" on a first run
 *     saveWrite("best 65.2");           // when there is something to keep
 *
 * No failure ends the program: where there is nowhere to keep a save the calls
 * answer `false` and `""`, and `saveState()` says why.
 *
 * | System | The file |
 * | --- | --- |
 * | Linux, Android | `$XDG_DATA_HOME/nish/<name>/save.txt` when that is an absolute path, else `$HOME/.local/share/nish/<name>/save.txt` |
 * | macOS | `$HOME/Library/Application Support/nish/<name>/save.txt` |
 * | Windows | `%APPDATA%\nish\<name>\save.txt` |
 *
 * **Reading makes nothing.** `saveOpen` reads the file. The first write makes
 * the folders that are missing, for this user only, and uses those already
 * there as they are. It makes the folder a variable names, but not one above
 * it: where `$XDG_DATA_HOME` is `/data/ada` and there is no `/data`, every
 * write is refused. A save that is there and cannot be read turns saving off
 * for the run, so that no write replaces it. Windows gives a network share or
 * a drive that cannot be reached the same error as a missing file, so a save
 * there reads as none, and a later write replaces it if the share is back.
 *
 * **A write is whole or absent.** The text goes to a temporary file beside the
 * save, which then takes the save's name, so a crash leaves the old save or
 * the new one. It may leave the temporary file too, and no later run removes
 * that. Nothing asks the disk to flush, so a power cut soon after a write can
 * lose that save and the one it replaced.
 *
 * **Two copies running at once** share the file, and the last write wins.
 *
 * **The text is the player's to edit**, and any program of theirs can edit it
 * too. Read it as input from a stranger.
 *
 * Capabilities: entropy (the temporary file's name), env, fs.read, fs.write.
 */
import {
  createFileSync,
  fileClose,
  fileOpen,
  fileReadAt,
  mkdirSyncMode,
  renameSync,
  unlinkSync,
} from "nish:fs"
import { saveFolders, saveNameOk } from "nish/host/save-place"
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
 * words. A page reads and writes them on `wasm32`; here only this module does.
 */
export const SAVE_CTRL = new Int32Array(8)

/** The last text taken, as UTF-8: `SAVE_MAX_BYTES` bytes, of which `length` are used. */
export const SAVE_TEXT = new Array<u8>(16384)

const SAVE_WORD_STATE: i32 = 1
const SAVE_WORD_LENGTH: i32 = 2
const SAVE_WORD_OPENED: i32 = 3

const SAVE_OPENED: i32 = 1
const SAVE_NAME_REFUSED: i32 = 2

/** The name `saveOpen` took, `SAVE_NAME_LENGTH[0]` bytes of it. */
const SAVE_NAME = new Array<u8>(64)
const SAVE_NAME_LENGTH = new Int32Array(1)

/** The random bytes in the temporary file's name, drawn by the first write. */
const SAVE_TOKEN = new Array<u8>(16)
const SAVE_TOKEN_DRAWN = new Int32Array(1)

const HEX_DIGITS: string = "0123456789abcdef"

const readWord = (ctrl: Int32Array, word: i32): i32 => {
  // Never true: every caller names one of the words above, and each array is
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

/** Copies the first `n` bytes of `from` into `to`, as far as both reach. */
const copyInto = (to: u8[], from: readonly u8[], n: i32): void => {
  for (let i: i32 = 0; i < n; i = i + 1) {
    if (i >= toI32(to.length) || i >= toI32(from.length)) {
      return
    }
    to[i] = from[i]
  }
}

/** The folders that lead to the save, or none when there is nowhere to keep it. */
const foldersOf = (name: string): string[] =>
  saveFolders(process.platform, getenv("XDG_DATA_HOME"), getenv("HOME"), getenv("APPDATA"), name)

/** The save's own folder and a slash, which Windows takes too; "" when there is none. */
const folderPath = (folders: readonly string[]): string =>
  folders.length === 0 ? "" : `${folders[folders.length - 1]}/`

/**
 * Reads the open file `fd` into `SAVE_TEXT`, through an array of its own: a
 * host call does not take module storage. The array is one byte longer than a
 * save, so a file past the limit is seen, however long it grows meanwhile.
 *
 * @returns how many bytes it holds, 0 when that is more than `SAVE_MAX_BYTES`;
 *   -1 when a read fails
 */
const readWhole = (fd: i32): i32 => {
  const bytes: u8[] = new Array<u8>(16385)
  const size: i32 = SAVE_MAX_BYTES + 1
  let length: i32 = 0
  while (length < size) {
    const at: i32 = length
    // Never true: `length` grows from 0 by reads short of `size - at`. It is
    // where the prover reads both ends of the read.
    if (at < 0 || at > SAVE_MAX_BYTES || size > toI32(bytes.length)) {
      return -1
    }
    const count: i32 = fileReadAt(fd, bytes, at, size - at, toI64(at)).unwrapOr(toI32(-1))
    if (count < 0 || count > size) {
      return -1
    }
    if (count === 0) {
      break
    }
    length = at + count
  }
  if (length > SAVE_MAX_BYTES) {
    return 0
  }
  copyInto(SAVE_TEXT, bytes, length)
  return length
}

/**
 * Whether an error of `fileOpen` says there is no save at the path: nothing
 * there (2, 20), a folder (21), or a pipe or a device (22). Any other error
 * may hide a save.
 */
const meansNoSave = (error: i32): boolean => error === 2 || error === 20 || error === 21 || error === 22

/**
 * Reads the save at `path` into `SAVE_TEXT`; where there is none it reads as "".
 *
 * @returns false when there may be a save and it cannot be read
 */
const readSave = (path: string): boolean => {
  const opened: Result<i32, i32> = fileOpen(path)
  if (opened.isErr()) {
    return meansNoSave(opened.error)
  }
  const length: i32 = readWhole(opened.value)
  // A read has nothing to lose to a failed close.
  fileClose(opened.value).isOk()
  if (length < 0) {
    return false
  }
  writeWord(SAVE_CTRL, SAVE_WORD_LENGTH, length)
  return true
}

/** Draws the token this run's temporary file is named with; false when the system gives no random bytes. */
const drawToken = (): boolean => {
  const drawn: Result<u8[], i32> = crypto.getRandomValues(new Array<u8>(16))
  if (drawn.isErr()) {
    return false
  }
  copyInto(SAVE_TOKEN, drawn.value, 16)
  writeWord(SAVE_TOKEN_DRAWN, 0, 1)
  return true
}

/** This run's token in hex, or "" when there is none to be had. */
const tokenText = (): string => {
  if (readWord(SAVE_TOKEN_DRAWN, 0) === 0 && !drawToken()) {
    return ""
  }
  const out: string[] = []
  for (const b of SAVE_TOKEN) {
    const high: i32 = (toI32(b) >> 4) & 15
    const low: i32 = toI32(b) & 15
    out.push(HEX_DIGITS.substring(high, high + 1))
    out.push(HEX_DIGITS.substring(low, low + 1))
  }
  return out.join("")
}

/**
 * Creates `path` holding `text`. When that fails, it makes the folders that
 * lead there, removes the file an earlier write may have left under the same
 * name, and tries once more.
 */
const createIn = (folders: readonly string[], path: string, text: string): boolean => {
  if (createFileSync(path, text, 0o600).isOk()) {
    return true
  }
  for (const folder of folders) {
    // One already there answers an error, and one that cannot be made shows
    // in the create below.
    mkdirSyncMode(folder, 0o700).isOk()
  }
  // The name is this run's own, so a file there is one that a refused write
  // could not remove. Left there, it would refuse every write after it.
  unlinkSync(path).isOk()
  return createFileSync(path, text, 0o600).isOk()
}

/** Replaces the save with `text`; false when the old one is still there. */
const storeSave = (text: string): boolean => {
  const name: string | null = textRead(SAVE_NAME, readWord(SAVE_NAME_LENGTH, 0))
  const token: string = tokenText()
  if (name === null || token === "") {
    return false
  }
  const folders: string[] = foldersOf(name)
  const folder: string = folderPath(folders)
  const temp: string = `${folder}save.txt.${token}.tmp`
  if (!createIn(folders, temp, text)) {
    return false
  }
  if (renameSync(temp, `${folder}save.txt`).isOk()) {
    return true
  }
  // When this fails too the file stays, and the next write removes it.
  unlinkSync(temp).isOk()
  return false
}

/**
 * Opens the save called `name` and reads it. Call it once, before the other
 * calls: a second call answers what the first did and changes nothing.
 *
 * @param name - the save's name: 1 to 64 lowercase letters, digits and `-`,
 *   starting with a letter or a digit, and not a name Windows keeps for a
 *   device, such as `con`. Use the game's own.
 * @returns true when there is somewhere to keep a save; false when the name is
 *   refused, which leaves `saveState()` at `SAVE_CLOSED`, or when there is
 *   nowhere or a save there cannot be read, which makes it `SAVE_OFF`
 */
export const saveOpen = (name: string): boolean => {
  if (readWord(SAVE_CTRL, SAVE_WORD_OPENED) === 0) {
    if (!saveNameOk(name)) {
      writeWord(SAVE_CTRL, SAVE_WORD_OPENED, SAVE_NAME_REFUSED)
      return false
    }
    writeWord(SAVE_CTRL, SAVE_WORD_OPENED, SAVE_OPENED)
    writeWord(SAVE_NAME_LENGTH, 0, textWrite(SAVE_NAME, 0, name))
    const folder: string = folderPath(foldersOf(name))
    // A save that is there and cannot be read is left alone: a write would
    // replace what the player has with a first run's text.
    const usable: boolean = folder !== "" && readSave(`${folder}save.txt`)
    writeWord(SAVE_CTRL, SAVE_WORD_STATE, usable ? SAVE_READY : SAVE_OFF)
  }
  return saveState() >= SAVE_READY
}

/**
 * The last text taken: what the last run left, or what this one wrote since,
 * whether or not that was kept. It is a new string at each call, so read it
 * once, at the start.
 *
 * @returns the text; `""` when there is none, when the file holds more than
 *   `SAVE_MAX_BYTES` or cannot be read, or when no save is open
 */
export const saveRead = (): string => {
  const text: string | null = textRead(SAVE_TEXT, readWord(SAVE_CTRL, SAVE_WORD_LENGTH))
  return text ?? ""
}

/**
 * Takes `text` as the save, in place of the last one. Call it when something
 * changed, not every frame: each call writes a file. Whether it was kept is
 * `saveState()`'s to say, at once here and after the step on a page.
 *
 * @param text - what to keep, at most `SAVE_MAX_BYTES` bytes of UTF-8. Text
 *   that is not valid UTF-8 is kept as it is here, and is not kept on a page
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
  writeWord(SAVE_CTRL, SAVE_WORD_STATE, storeSave(text) ? SAVE_READY : SAVE_REFUSED)
  return true
}

/**
 * How the save is doing.
 *
 * @returns `SAVE_CLOSED`, `SAVE_OFF`, `SAVE_READY` or `SAVE_REFUSED`
 */
export const saveState = (): i32 => readWord(SAVE_CTRL, SAVE_WORD_STATE)
