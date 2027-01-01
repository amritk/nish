/**
 * `nish/yaml-lines` — byte offsets turned into the `line:column` a person reads.
 *
 * Every range `nish/yaml` reports — a node's `start` and `end`, a diagnostic's
 * — is a byte offset into the text it parsed, because a byte offset is what a
 * program slices with and what costs nothing to keep. A message for a person
 * wants a line and a column instead, and this module turns one into the other:
 *
 *     import { YamlLineIndex } from "nish/yaml-lines"
 *
 *     const lines = new YamlLineIndex(text)
 *     lines.line(offset)     // 1-based
 *     lines.column(offset)   // Ok(1-based, in characters), or Err
 *
 * The index scans the text once, with `indexOf`, to record where each line
 * starts; every lookup after that is a binary search. A line break is LF, CR
 * LF or a lone CR (YAML 1.2 §5.4, `b-break`), and CR LF is one break, not two,
 * so a Windows file has as many lines as a Unix one.
 *
 * `line` clamps an offset to `[0, text.length]` first, so a slip below zero
 * reads as the first line rather than panicking. `column` and `byteColumn`
 * answer a `Result` instead: an offset from 0 to `text.length` (a range's
 * `end`, one past its last byte, included) is `Ok`, and one outside the text,
 * or a column past the largest `i32`, is an `Err` that names the offset, so a
 * slip is never mistaken for a place. `column` counts characters: every byte that is
 * not a UTF-8 continuation byte, so `é` is one column natively. `byteColumn`
 * counts bytes, which is what an editor that indexes lines by byte wants.
 * Under Node a string is UTF-16 and `column` still skips every unit from
 * `0x80` to `0xBF`, so `©` or `µ` does not count: the column is exact for
 * ASCII everywhere and for any text only natively.
 *
 * `line0`, `utf16Column0` and `utf16Column` answer what an editor protocol or a
 * JavaScript tool counts: a line from 0, and a column in UTF-16 code units from
 * 0 or from 1, where `😀` is two. They give a place in a text the same answer
 * natively, where they are worked out from the UTF-8 bytes, and under Node.
 * `line0` clamps as `line` does; the columns refuse what `column` refuses.
 */

import { textUnitsAreBytes } from "nish/text"

const YAML_LINES_LF: i32 = 10
/** A UTF-8 continuation byte is `10xxxxxx`: at least this and below `0xC0`. */
const YAML_LINES_CONTINUATION: i32 = 128
const YAML_LINES_LEAD: i32 = 192
/** The first byte of a 4-byte UTF-8 sequence, a character UTF-16 spells as a pair, is at least this. */
const YAML_LINES_ASTRAL_LEAD: i32 = 240
/** The largest column an `i32` holds; one past a line this long has none. */
const YAML_LINES_MAX_COLUMN: i32 = 2147483647

/** The `Err` of a column asked for an offset outside the text. */
const yamlLinesOutside = (offset: i32, length: i32): string =>
  `offset ${offset} is outside the text, whose offsets run from 0 to ${length}`

/** The `Err` of a column whose answer no `i32` holds. */
const yamlLinesTooWide = (offset: i32): string =>
  `offset ${offset} is past column 2147483647 of its line, which no i32 holds`

/**
 * Where each line of one text starts, for turning byte offsets into lines and
 * columns. Do not change `text`: the line starts were worked out from it.
 */
export class YamlLineIndex {
  /** The text the index was built from. */
  text: string
  /** `starts[n]` is the byte at which line `n + 1` begins; line 1 begins at 0. */
  private starts: i32[]

  /**
   * Records where each line of `text` starts, in one scan.
   *
   * @param text The text the offsets index, such as the source `parseYaml` read.
   */
  constructor(text: string) {
    this.text = text
    this.starts = [0]
    const length: i32 = toI32(text.length)
    let nl: i32 = toI32(text.indexOf("\n"))
    let cr: i32 = toI32(text.indexOf("\r"))
    // A search's answer is a break only from 0 to below `length`; anything
    // else is none left, and the scan stops when neither search has one.
    while (true) {
      if (cr >= 0 && cr < length && (nl < 0 || cr < nl)) {
        // CR LF is one break: step over both, and move the LF search past it.
        if (cr < length - 1 && toI32(text.charCodeAt(cr + 1)) === YAML_LINES_LF) {
          this.starts.push(cr + 2)
          nl = toI32(text.indexOf("\n", cr + 2))
        } else {
          this.starts.push(cr + 1)
        }
        cr = toI32(text.indexOf("\r", cr + 1))
      } else if (nl >= 0 && nl < length) {
        this.starts.push(nl + 1)
        nl = toI32(text.indexOf("\n", nl + 1))
      } else {
        break
      }
    }
  }

  /**
   * How many lines the text has.
   *
   * @returns One more than its line breaks, so `""` has one and a text ending in a break has an empty last line.
   */
  lineCount(): i32 {
    return toI32(this.starts.length)
  }

  /**
   * Where a line begins.
   *
   * @param line The 1-based line; one outside the text clamps to the first or last line.
   * @returns The byte offset of the line's first byte.
   */
  lineStart(line: i32): i32 {
    const starts: i32[] = this.starts
    const count: i32 = toI32(starts.length)
    if (line > count) {
      return count > 0 ? starts[count - 1] : 0
    }
    if (line > 1) {
      const at: i32 = line - 1
      if (at < count) {
        return starts[at]
      }
    }
    return 0
  }

  /**
   * Which line an offset is on.
   *
   * @param offset A byte offset into the text; clamped to `[0, text.length]`.
   * @returns The 1-based line; a break belongs to the line it ends.
   */
  line(offset: i32): i32 {
    return this.linesFrom(this.clamp(offset))
  }

  /**
   * Which line an offset is on, counted from 0.
   *
   * @param offset A byte offset into the text; clamped to `[0, text.length]`.
   * @returns The 0-based line, one less than `line` answers.
   */
  line0(offset: i32): i32 {
    // `line` is never below 1; the test is what proves the subtraction fits.
    const line: i32 = this.line(offset)
    return line > 0 ? line - 1 : 0
  }

  /**
   * Where an offset is on its line, in characters.
   *
   * @param offset A byte offset into the text, from 0 to `text.length`.
   * @returns `Ok` of the 1-based column: one more than the characters between the line's start and
   *   `offset`, a UTF-8 continuation byte not counting (under Node, a UTF-16 unit from `0x80` to `0xBF`
   *   not counting either, so `©` is not a column). `Err` naming the offset when it lies outside the
   *   text, or when it is past a line of 2^31 - 1 characters, whose next column no `i32` holds.
   */
  column(offset: i32): Result<i32, string> {
    const text: string = this.text
    const length: i32 = toI32(text.length)
    if (offset < 0 || offset > length) {
      return Err(yamlLinesOutside(offset, length))
    }
    let i: i32 = this.lineStart(this.linesFrom(offset))
    let column: i32 = 1
    while (i >= 0 && i < offset && i < length) {
      const code: i32 = toI32(text.charCodeAt(i))
      if (code < YAML_LINES_CONTINUATION || code >= YAML_LINES_LEAD) {
        if (column >= YAML_LINES_MAX_COLUMN) {
          return Err(yamlLinesTooWide(offset))
        }
        column += 1
      }
      i += 1
    }
    return Ok(column)
  }

  /**
   * Where an offset is on its line, in bytes.
   *
   * @param offset A byte offset into the text, from 0 to `text.length`.
   * @returns `Ok` of the 1-based column: one more than the bytes between the line's start and
   *   `offset` (under Node, UTF-16 units). `Err` naming the offset when it lies outside the text,
   *   or when it is past a line of 2^31 - 1 bytes, whose next column no `i32` holds.
   */
  byteColumn(offset: i32): Result<i32, string> {
    return this.spanFrom(offset, 1)
  }

  /**
   * Where an offset is on its line, in UTF-16 code units: the column JavaScript tools count.
   *
   * @param offset A byte offset into the text, from 0 to `text.length`.
   * @returns `Ok` of the 1-based column, one more than `utf16Column0` answers. `Err` naming the offset
   *   when it lies outside the text, or when no `i32` holds the column.
   */
  utf16Column(offset: i32): Result<i32, string> {
    return textUnitsAreBytes() ? this.utf16From(offset, 1) : this.spanFrom(offset, 1)
  }

  /**
   * Where an offset is on its line, in UTF-16 code units counted from 0: the `character` of an editor
   * protocol's position.
   *
   * @param offset A byte offset into the text, from 0 to `text.length`.
   * @returns `Ok` of the UTF-16 units between the line's start and `offset`: two for a character past
   *   U+FFFF, one for any other. Natively an `offset` inside a UTF-8 sequence is past its whole
   *   character. `Err` naming the offset when it lies outside the text, or when no `i32` holds the column.
   */
  utf16Column0(offset: i32): Result<i32, string> {
    return textUnitsAreBytes() ? this.utf16From(offset, 0) : this.spanFrom(offset, 0)
  }

  /** The column of `offset` in the text's own units, the line's first unit being column `first`, 0 or 1. */
  private spanFrom(offset: i32, first: u32): Result<i32, string> {
    const length: i32 = toI32(this.text.length)
    if (offset < 0 || offset > length) {
      return Err(yamlLinesOutside(offset, length))
    }
    const start: i32 = this.lineStart(this.linesFrom(offset))
    // The search answers the last line start at or before `offset`, so this
    // holds; the test is what lets `offset - start` be proved in range.
    if (start < 0 || start > offset) {
      return Err(`offset ${offset} lies outside its line, recorded as starting at ${start}`)
    }
    // At most 2^31, which a `u32` holds and the largest column does not.
    const column: u32 = toU32(offset - start) + first
    return column <= toU32(YAML_LINES_MAX_COLUMN) ? Ok(toI32(column)) : Err(yamlLinesTooWide(offset))
  }

  /** The column of `offset` in UTF-16 units, counted from the line's UTF-8 bytes; `first` as in `spanFrom`. */
  private utf16From(offset: i32, first: u32): Result<i32, string> {
    const text: string = this.text
    const length: i32 = toI32(text.length)
    if (offset < 0 || offset > length) {
      return Err(yamlLinesOutside(offset, length))
    }
    let i: i32 = this.lineStart(this.linesFrom(offset))
    // A byte adds at most two and there are at most 2^31 - 1 of them, so the
    // count is at most 2^32 - 1 and never wraps, whatever bytes the text holds.
    let column: u32 = first
    while (i >= 0 && i < offset && i < length) {
      const code: i32 = toI32(text.charCodeAt(i))
      if (code < YAML_LINES_CONTINUATION || code >= YAML_LINES_LEAD) {
        column += code >= YAML_LINES_ASTRAL_LEAD ? 2 : 1
      }
      i += 1
    }
    return column <= toU32(YAML_LINES_MAX_COLUMN) ? Ok(toI32(column)) : Err(yamlLinesTooWide(offset))
  }

  /** `offset` clamped to `[0, text.length]`. */
  private clamp(offset: i32): i32 {
    const length: i32 = toI32(this.text.length)
    if (offset < 0) {
      return 0
    }
    return offset > length ? length : offset
  }

  /**
   * How many lines start at or before byte `at`, by binary search over
   * `starts`: the 1-based line holding `at`, since line 1 starts at 0.
   */
  private linesFrom(at: i32): i32 {
    const starts: i32[] = this.starts
    const count: u32 = toU32(starts.length)
    // `low` and `high` stay in `[0, count]`, and `count`, one more than the
    // text's line breaks, is below 2^31, so `low + high` never wraps a `u32`.
    let low: u32 = 0
    let high: u32 = count
    while (low < high) {
      const mid: u32 = (low + high) >> 1
      if (mid < toU32(starts.length) && starts[mid] <= at) {
        low = mid + 1
      } else {
        high = mid
      }
    }
    return toI32(low)
  }
}
