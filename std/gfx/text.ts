/**
 * `nish/gfx/text` — the clipboard, and what a keyboard writes: the characters of a
 * key, a word an input method made of many keys, and a text that was pasted.
 *
 * `nish/ui/text-input` reads what was written, so a program with a user interface
 * calls only `gfxSetClipboard`, for a button that copies something. It can be used
 * from any code the loop runs.
 *
 *     import { gfxSetClipboard } from "nish/gfx/text"
 *
 *     const main = (): void => {
 *       if (!gfxSetClipboard("https://example.com/room/4821")) {
 *         console.log("that is too long to copy")
 *       }
 *     }
 */

import { byteRingFree, byteRingPush, byteRingShift, ringFree } from "../host/ring"
import { textWrite } from "../host/text"
import { GFX_EVENT_TEXT, GFX_EVENT_WORDS, GFX_INPUT, gfxPushInput } from "./input"

// A window and a page share the storage below with this module, so it is one file
// for both, and a test can be the host. The program writes `GFX_TEXT`,
// `GFX_TEXT_BOX` and `GFX_TEXT_CLIP`, and the host answers with records in
// `GFX_TEXT_RING`. Those come from outside the program: a record is refused here
// when it is too long or its numbers are out of range, and its text is not yet known
// to be UTF-8.

/** The longest text that is copied or pasted, in bytes. A longer one is refused, not cut. */
export const GFX_CLIPBOARD_BYTES: i32 = 65536

/**
 * The most bytes of a text that a page's text box holds.
 *
 * @internal
 */
export const GFX_TEXT_BOX_BYTES: i32 = 2048

/** Nothing: the ring was empty, or the record was refused. @internal */
export const GFX_WROTE_NONE: i32 = 0

/** A text was typed, or an input method is done with one. @internal */
export const GFX_WROTE_TYPED: i32 = 1

/** The text an input method is making, whose cursor is at `from` and marks up to `to`. @internal */
export const GFX_WROTE_COMPOSED: i32 = 2

/** The box's bytes `from` up to `to` became the text. @internal */
export const GFX_WROTE_EDITED: i32 = 3

/** The box's cursor is at `to`, and its selection starts at `from`. @internal */
export const GFX_WROTE_SELECTED: i32 = 4

/** The page's input method started, with a `from` of 1, or stopped, with 0. @internal */
export const GFX_WROTE_COMPOSING: i32 = 5

/** A text was pasted. @internal */
export const GFX_WROTE_PASTED: i32 = 6

/** The clipboard was asked for a text and has none, or none it gives. @internal */
export const GFX_WROTE_REFUSED: i32 = 7

/**
 * Which field takes text: 0 for none, and else a number that differs from the last
 * field's, so that the host starts again for each.
 *
 * @internal
 */
export const GFX_TEXT_ON: i32 = 0

/** 1 for a field of one line. @internal */
export const GFX_TEXT_LINE: i32 = 1

/** 1 for a field that hides its text. @internal */
export const GFX_TEXT_MASKED: i32 = 2

/** The left of the cursor in the window, in its pixels. @internal */
export const GFX_TEXT_X: i32 = 3

/** The top of it. @internal */
export const GFX_TEXT_Y: i32 = 4

/** How wide it is. @internal */
export const GFX_TEXT_WIDTH: i32 = 5

/** How high it is. @internal */
export const GFX_TEXT_HEIGHT: i32 = 6

/** Counts the texts the box was given, and is what an edit of it says it changed. @internal */
export const GFX_TEXT_FILL: i32 = 7

/** The bytes of the box. @internal */
export const GFX_TEXT_LENGTH: i32 = 8

/** Where in the box its selection starts. @internal */
export const GFX_TEXT_ANCHOR: i32 = 9

/** Where in the box its cursor is. @internal */
export const GFX_TEXT_CURSOR: i32 = 10

/** Counts the selections the box was given. @internal */
export const GFX_TEXT_MOVES: i32 = 11

/** Counts the texts that were copied. @internal */
export const GFX_TEXT_COPIES: i32 = 12

/** How many bytes the text that was copied last has. @internal */
export const GFX_TEXT_COPIED: i32 = 13

/** Counts the times the clipboard was asked for its text. @internal */
export const GFX_TEXT_ASKS: i32 = 14

/** Counts the changes to where the cursor is and to the three words that say which field it is. @internal */
export const GFX_TEXT_TURNS: i32 = 15

/** 1 while a press is on a field, which a phone's keyboard may open for as it ends. @internal */
export const GFX_TEXT_TOUCHED: i32 = 16

/** The field that asked for the clipboard's text last, as `GFX_TEXT_ON` had it. @internal */
export const GFX_TEXT_ASKER: i32 = 17

/**
 * What the program tells the host, by the words named above.
 *
 * @internal
 */
export const GFX_TEXT = new Int32Array(18)

/**
 * The part of the field's text that a page's text box holds, in UTF-8.
 *
 * @internal
 */
export const GFX_TEXT_BOX = new Array<u8>(2048)

/**
 * The text that was copied last, in UTF-8.
 *
 * @internal
 */
export const GFX_TEXT_CLIP = new Array<u8>(65536)

// Four numbers of four bytes: what the record says, `from`, `to` and the fill it is about.
const HEAD: i32 = 16
// The longest record is a paste.
const RECORD: i32 = 65552

/**
 * What the host wrote and the program has not read: `byteRingPush`'s ring of records,
 * each four numbers of four bytes, least significant first, and then the text.
 *
 * @internal
 */
export const GFX_TEXT_RING = new Array<u8>(98304)

// The record that is being written or was read last.
const HELD = new Array<u8>(65552)

const numberAt = (at: integer<0, 12>): i32 =>
  toI32(HELD[at]) | (toI32(HELD[at + 1]) << 8) | (toI32(HELD[at + 2]) << 16) | (toI32(HELD[at + 3]) << 24)

const setNumber = (at: integer<0, 12>, n: i32): void => {
  HELD[at] = toU8(n & 255)
  HELD[at + 1] = toU8((n >> 8) & 255)
  HELD[at + 2] = toU8((n >> 16) & 255)
  HELD[at + 3] = toU8((n >> 24) & 255)
}

/**
 * Puts what was written in the ring, with a record in `GFX_INPUT` that says where
 * among the keys it was. Both have room or neither gets one.
 *
 * @param wrote what the record says
 * @param from its first number
 * @param to its second number
 * @param text the bytes of its text
 * @param length how many of them there are
 * @returns false when it is too long or there is no room, which drops it
 * @internal
 */
export const gfxPushText = (wrote: i32, from: i32, to: i32, text: readonly u8[], length: i32): boolean => {
  if (length < 0 || length > GFX_CLIPBOARD_BYTES || length > toI32(text.length)) {
    return false
  }
  if (ringFree(GFX_INPUT) < GFX_EVENT_WORDS || byteRingFree(GFX_TEXT_RING) < length + HEAD) {
    return false
  }
  setNumber(0, wrote)
  setNumber(4, from)
  setNumber(8, to)
  setNumber(12, GFX_TEXT[GFX_TEXT_FILL])
  for (let i: i32 = 0; i < length && i < toI32(text.length) && i < GFX_CLIPBOARD_BYTES; i++) {
    HELD[HEAD + i] = text[i]
  }
  return byteRingPush(GFX_TEXT_RING, HELD, 0, length + HEAD) && gfxPushInput(GFX_EVENT_TEXT, 0, 0, 0, 0, 0, 0)
}

// Where the character `count` characters after the one at `from` starts, or the text's end.
const afterCharacters = (text: readonly u8[], length: i32, from: i32, count: i32): i32 => {
  let left = count
  for (let i: i32 = from; i >= 0 && i < length && i < toI32(text.length); i++) {
    // The later bytes of a character are 128 to 191.
    if ((text[i] & 192) !== 128) {
      if (left <= 0) {
        return i
      }
      left = left - 1
    }
  }
  return length
}

/**
 * Puts what an input method is making in the ring, as `gfxPushText` does. A window
 * counts its cursor in characters, and the record in bytes.
 *
 * @param text the bytes of the text
 * @param length how many of them there are
 * @param start the characters before the cursor, or a number below 0 for all of them
 * @param count the characters it marks after the cursor, or a number below 0 for none
 * @returns false when it is too long or there is no room, which drops it
 * @internal
 */
export const gfxPushComposed = (text: readonly u8[], length: i32, start: i32, count: i32): boolean => {
  const from = start < 0 ? length : afterCharacters(text, length, 0, start)
  const to = afterCharacters(text, length, from, count)
  return gfxPushText(GFX_WROTE_COMPOSED, from, to, text, length)
}

/**
 * A record that was read from the ring. There is one, which the next read fills again.
 *
 * @internal
 */
export class GfxWritten {
  /** What the record says. */
  wrote: i32 = 0
  /** Its first number, which is not below 0. */
  from: i32 = 0
  /** Its second number, which is not below 0. */
  to: i32 = 0
  /** How many bytes its text has. */
  length: i32 = 0

  /**
   * Reads the next record.
   *
   * An edit of the box, or a move in it, that was made before the box was last given
   * a text is about bytes that are no longer there, so it reads as `None`.
   */
  take(): void {
    this.wrote = GFX_WROTE_NONE
    this.length = 0
    const n = byteRingShift(GFX_TEXT_RING, HELD, 0)
    if (n < HEAD || n > RECORD) {
      return
    }
    const wrote = numberAt(0)
    const from = numberAt(4)
    const to = numberAt(8)
    if (from < 0 || to < 0) {
      return
    }
    const isBox = wrote === GFX_WROTE_EDITED || wrote === GFX_WROTE_SELECTED
    if (isBox && numberAt(12) !== GFX_TEXT[GFX_TEXT_FILL]) {
      return
    }
    this.from = from
    this.to = to
    this.length = n - HEAD
    this.wrote = wrote
  }

  /**
   * A byte of the text.
   *
   * @param i which one, from 0
   * @returns the byte, or 0 past the end
   */
  byte(i: i32): u8 {
    return i >= 0 && i < this.length && i < GFX_CLIPBOARD_BYTES ? HELD[HEAD + i] : 0
  }
}

/**
 * The count after this one. The host compares a count with the one it saw last, so
 * all that matters is that they differ.
 *
 * @param n the count
 * @returns one more, or 1 when that would be too large
 * @internal
 */
export const gfxNextCount = (n: i32): i32 => (n >= 0 && n < 1000000000 ? n + 1 : 1)

/**
 * Says whether a field takes text, and which kind it is. A field that stops drops
 * what was written and not read, so that no other field gets it.
 *
 * @param isOn whether a field takes text
 * @param isLine whether it is one line
 * @param isMasked whether it hides its text
 * @internal
 */
export const gfxListenText = (isOn: boolean, isLine: boolean, isMasked: boolean): void => {
  // The head of the ring moves to its tail.
  for (let i: i32 = 0; i < 4; i++) {
    GFX_TEXT_RING[i] = GFX_TEXT_RING[i + 4]
  }
  GFX_TEXT[GFX_TEXT_LINE] = isLine ? 1 : 0
  GFX_TEXT[GFX_TEXT_MASKED] = isMasked ? 1 : 0
  const turn = gfxNextCount(GFX_TEXT[GFX_TEXT_TURNS])
  GFX_TEXT[GFX_TEXT_TURNS] = turn
  GFX_TEXT[GFX_TEXT_ON] = isOn ? turn : 0
}

/**
 * Puts the first bytes of `GFX_TEXT_CLIP` on the clipboard.
 *
 * @param length how many bytes there are, at most `GFX_CLIPBOARD_BYTES`
 * @internal
 */
export const gfxCopyText = (length: i32): void => {
  GFX_TEXT[GFX_TEXT_COPIED] = length
  GFX_TEXT[GFX_TEXT_COPIES] = gfxNextCount(GFX_TEXT[GFX_TEXT_COPIES])
}

/**
 * Puts a text on the clipboard, in place of what was there. A window's clipboard ends
 * the text at a character of code 0, if it has one.
 *
 * A page can do it only just after a key, a click or a touch, and a browser may
 * refuse it even then. The program is not told of that, because a browser answers
 * too late.
 *
 * @param text the text
 * @returns false when it is longer than `GFX_CLIPBOARD_BYTES` in UTF-8, which leaves
 *   the clipboard as it was
 */
export const gfxSetClipboard = (text: string): boolean => {
  const length = textWrite(GFX_TEXT_CLIP, 0, text)
  if (length < 0) {
    return false
  }
  gfxCopyText(length)
  return true
}
