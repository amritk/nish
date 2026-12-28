// A program over `nish/host/save` for tests/host-save/check.mjs and
// tests/gfx/checks/save.js, which play the page: thin exports over each call
// of the module, and the text the page writes and reads for them. It sits
// beside this link case so that every Nish source over the module is under
// tests/link.
import {
  SAVE_CLOSED,
  SAVE_MAX_BYTES,
  SAVE_OFF,
  SAVE_READY,
  SAVE_REFUSED,
  saveOpen,
  saveRead,
  saveState,
  saveWrite,
} from "nish/host/save"
import { textWrite } from "nish/host/text"

/** What goes to a call or comes back from one: more than a save holds. */
export const TEXT = new Array<u8>(20000)

/** `TEXT`'s first `length` bytes. */
const text = (length: i32): string => {
  const bytes: u8[] = []
  for (let i: i32 = 0; i < TEXT.length; i++) {
    if (i < length) {
      bytes.push(TEXT[i])
    }
  }
  return String.fromBytes(bytes, 0, toI32(bytes.length))
}

/** Opens the save named by `TEXT`'s first `length` bytes. */
export const openSave = (length: i32): boolean => saveOpen(text(length))

/** Puts the save in `TEXT`, and answers its length. */
export const readSave = (): i32 => textWrite(TEXT, 0, saveRead())

/** Writes `TEXT`'s first `length` bytes. */
export const writeSave = (length: i32): boolean => saveWrite(text(length))

export const state = (): i32 => saveState()

/** The four states as this module names them, a decimal digit each: `SAVE_CLOSED` is the last. */
export const states = (): i32 => SAVE_CLOSED + 10 * SAVE_OFF + 100 * SAVE_READY + 1000 * SAVE_REFUSED

export const most = (): i32 => SAVE_MAX_BYTES

export const main = (): void => {}
