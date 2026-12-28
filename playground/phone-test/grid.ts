// The text of the phone test page: one block of UTF-8 bytes, and where each of
// its rows starts on a grid of equal cells. An edit moves the bytes in place and
// lays the text out again, so nothing here allocates after `start`. That is quick
// enough for the 32 KB the page holds; the real editor keeps lines (WP116 S2).

import { copyBytes } from "nish/bytes"

/** The most bytes the text holds. */
export const TEXT_MAX: i32 = 32768
/** The most bytes a selection holds, so that the page's hidden box can hold all of it. */
export const SELECT_MAX: i32 = 1536

/** The text's bytes; `GRID[GRID_LENGTH]` of them are in use. */
export const TEXT: u8[] = new Array<u8>(TEXT_MAX)
/** Where the page leaves the bytes for `replaceText`. */
export const INPUT: u8[] = new Array<u8>(TEXT_MAX)
// Where each row starts. A row holds a byte at least, a line feed or a cell, so
// there is one more row than bytes at most.
const ROW_START = new Int32Array(TEXT_MAX + 1)
/** `GRID_LENGTH`, `GRID_ROWS` and `GRID_COLS`. */
export const GRID = new Int32Array(3)
/** The slot of `GRID` with the bytes in use. */
export const GRID_LENGTH: i32 = 0
/** The slot of `GRID` with the rows the text takes. */
export const GRID_ROWS: i32 = 1
/** The slot of `GRID` with the cells in a row. */
export const GRID_COLS: i32 = 2

const LINE_FEED: i32 = 10
const JOINER: i32 = 0x200d

// How many bytes the character that starts with `lead` takes.
const sizeOf = (lead: i32): i32 => {
  if (lead < 0x80) {
    return 1
  }
  if (lead < 0xe0) {
    return 2
  }
  return lead < 0xf0 ? 3 : 4
}

const byteAt = (at: i32): i32 => (at >= 0 && at < TEXT_MAX ? toI32(TEXT[at]) : 0)

/** The code point at `at`, in text that `isUtf8` let in. */
export const codeAt = (at: i32): i32 => {
  const lead = byteAt(at)
  const size = sizeOf(lead)
  if (size === 1) {
    return lead
  }
  const next = byteAt(at + 1) & 0x3f
  if (size === 2) {
    return ((lead & 0x1f) << 6) | next
  }
  const third = byteAt(at + 2) & 0x3f
  if (size === 3) {
    return ((lead & 0x0f) << 12) | (next << 6) | third
  }
  return ((lead & 0x07) << 18) | (next << 12) | (third << 6) | (byteAt(at + 3) & 0x3f)
}

/** Whether `at` is the text's end or the first byte of a character. */
export const isBoundary = (at: i32): boolean =>
  at === GRID[GRID_LENGTH] || (at >= 0 && at < GRID[GRID_LENGTH] && (byteAt(at) & 0xc0) !== 0x80)

/** Where the character that the byte at `at` is part of starts. */
export const startOf = (at: i32): i32 => {
  let start = at
  while (start > 0 && !isBoundary(start)) {
    start--
  }
  return start
}

/** Where the character at `at` ends. */
export const nextAt = (at: i32): i32 => Math.min(at + sizeOf(byteAt(at)), GRID[GRID_LENGTH])

/**
 * Whether the character at `at` belongs to the one before it: a combining accent,
 * a variation selector, a skin tone, a joiner, or what a joiner joins. It takes no
 * cell and is not drawn, and the cursor does not stop at it, so one emoji is one step.
 */
export const isJoined = (at: i32): boolean => {
  const code = codeAt(at)
  if (code < 0x300) {
    return false
  }
  if (
    code === JOINER ||
    code < 0x370 ||
    (code >= 0xfe00 && code < 0xfe10) ||
    (code >= 0x1f3fb && code < 0x1f400)
  ) {
    return true
  }
  return at >= 3 && codeAt(at - 3) === JOINER && byteAt(at - 3) >= 0xe0
}

/** Lays the text out again, `GRID[GRID_COLS]` cells to a row. */
export const layOut = (): void => {
  const length = GRID[GRID_LENGTH]
  const cols = GRID[GRID_COLS]
  let at: i32 = 0
  let row: i32 = 0
  let col: i32 = 0
  ROW_START[0] = 0
  while (at < length && row < TEXT_MAX) {
    const next = nextAt(at)
    if (byteAt(at) === LINE_FEED) {
      row++
      ROW_START[row] = next
      col = 0
    } else if (!isJoined(at)) {
      if (col >= cols) {
        row++
        ROW_START[row] = at
        col = 0
      }
      col++
    }
    at = next
  }
  GRID[GRID_ROWS] = row + 1
}

/** Where a row starts; the text's end for a row past the last. */
export const rowStart = (row: i32): i32 => {
  if (row < 0) {
    return 0
  }
  return row < GRID[GRID_ROWS] && row <= TEXT_MAX ? ROW_START[row] : GRID[GRID_LENGTH]
}

/** Where a row's own characters end: before its line feed, if it has one. */
export const rowEnd = (row: i32): i32 => {
  const end = rowStart(row + 1)
  return row + 1 < GRID[GRID_ROWS] && byteAt(end - 1) === LINE_FEED ? end - 1 : end
}

/** The row that `at` is on. */
export const rowOf = (at: i32): i32 => {
  let low: i32 = 0
  let high = GRID[GRID_ROWS] - 1
  while (low < high) {
    const middle = low + ((high - low + 1) >> 1)
    if (rowStart(middle) <= at) {
      low = middle
    } else {
      high = middle - 1
    }
  }
  return low
}

/** How many cells of row `row` are before `at`. */
export const colOf = (row: i32, at: i32): i32 => {
  let col: i32 = 0
  let i = rowStart(row)
  while (i < at) {
    if (!isJoined(i)) {
      col++
    }
    i = nextAt(i)
  }
  return col
}

/** The place `col` cells into a row, or the row's end when it is shorter. */
export const placeAt = (row: i32, col: i32): i32 => {
  const end = rowEnd(row)
  let i = rowStart(row)
  let left = col
  while (i < end) {
    if (!isJoined(i)) {
      if (left <= 0) {
        return i
      }
      left--
    }
    i = nextAt(i)
  }
  return end
}

// Whether the first `length` bytes of `INPUT` are UTF-8: no byte out of place, no
// character written longer than it needs, no surrogate, nothing past U+10FFFF.
const isUtf8 = (length: i32): boolean => {
  let need: i32 = 0
  let low: i32 = 0x80
  let high: i32 = 0xbf
  for (let i: i32 = 0; i < length && i < TEXT_MAX; i++) {
    const b = toI32(INPUT[i])
    if (need > 0) {
      if (b < low || b > high) {
        return false
      }
      need--
      low = 0x80
      high = 0xbf
    } else if (b >= 0x80) {
      if (b < 0xc2 || b > 0xf4) {
        return false
      }
      need = sizeOf(b) - 1
      if (b === 0xe0) {
        low = 0xa0
      } else if (b === 0xed) {
        high = 0x9f
      } else if (b === 0xf0) {
        low = 0x90
      } else if (b === 0xf4) {
        high = 0x8f
      }
    }
  }
  return need === 0
}

/**
 * Puts the first `length` bytes of `INPUT` where the bytes from `from` to `to`
 * were, or changes nothing: when the range is not one of the text, when it cuts a
 * character, when the bytes are not UTF-8, and when the text would pass `TEXT_MAX`.
 *
 * @returns whether the text changed
 */
export const replaceText = (from: i32, to: i32, length: i32): boolean => {
  const had = GRID[GRID_LENGTH]
  // No place outside the text is a boundary.
  if (from > to || !isBoundary(from) || !isBoundary(to)) {
    return false
  }
  // No more than `INPUT` has room for either, since what is kept is never under 0.
  if (length < 0 || had - (to - from) > TEXT_MAX - length || !isUtf8(length)) {
    return false
  }
  copyBytes(TEXT, from + length, TEXT, to, had - to)
  copyBytes(TEXT, from, INPUT, 0, length)
  GRID[GRID_LENGTH] = had - (to - from) + length
  layOut()
  return true
}
