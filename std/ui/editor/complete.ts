/**
 * `nish/ui/editor/complete`: the names that go on from what is typed.
 *
 *     import { makeBuffer } from "nish/ui/editor/buffer"
 *     import { Completer } from "nish/ui/editor/complete"
 *     import { Highlighter } from "nish/ui/editor/tokens"
 *
 *     export const main = (): i32 => {
 *       const made = makeBuffer("let counter = 0\ncou")
 *       if (made.isErr()) {
 *         return 1
 *       }
 *       const buffer = made.value
 *       const highlighter = new Highlighter()
 *       const completer = new Completer(buffer, highlighter)
 *       highlighter.update(buffer, 0, 20)
 *       if (completer.complete(19) !== 1) {
 *         return 1
 *       }
 *       return completer.text(0) === "counter" ? 0 : 1
 *     }
 *
 * **What it offers.** The names in the file come first, the nearest to the cursor before the
 * others, then the words of the language, then its built-in types. The words of
 * TypeScript that Nish refuses, such as `var`, are not among those, but a name in the file that
 * is such a word is offered. After a dot it offers only names. It knows no
 * types, so `a.` does not say which names `a` has.
 *
 * **What matches.** A name that starts with what is typed. A capital from A to Z in what is
 * typed can also stand for the next part of the name that starts with it: `gC` finds
 * `getCount`, `gV` finds `getURLValue` and `MB` finds `MAX_BYTES`. Capitals and small letters
 * are different everywhere.
 *
 * **Where it is silent.** It offers nothing where no word is typed, and nothing in a
 * comment, a string, a regular expression or a number. It knows those from
 * `Highlighter.update`, so it can be wrong about them until that answers true, and about a
 * regular expression that the highlighter reads as a division.
 *
 * **What it does not read.** Where a line has more than `LINE_TOKENS` tokens: if it is above
 * the cursor, that line and all above it. If it is below, or the cursor is on it, what comes
 * after that many tokens, and all the lines below it.
 *
 * It reads the file outwards from the cursor until it has `MAX_NAMES`, so it reads all of
 * a file where fewer names match. Call it when the word changes, not in each frame. Nothing
 * here allocates after the constructor but `text`: `ui_editor_tokens_names` compares
 * `Arena.mark()` before and after.
 */
import { equalBytes } from "../../bytes"
import { bufferMinus, bufferPlus, TextBuffer } from "./buffer"
import {
  Highlighter,
  isCapital,
  isListed,
  isSmall,
  keywordsFrom,
  TokenKind,
  TokenWalk,
  typesFrom,
} from "./tokens"

/** The most names that one `Completer.complete` offers. */
export const MAX_NAMES: i32 = 20

/** The most bytes of a name that is offered. A longer one is left out. */
export const NAME_BYTES: i32 = 128

const SPACE: i32 = 32
const DOT: i32 = 46

// The words that have a colour and are not offered, because Nish refuses every use of them.
const REFUSED: string =
  "abstract any bigint catch delete finally in instanceof never object static super symbol throw try typeof undefined unknown var yield"

// Whether a token is a word, and not a number, a text or a sign.
const isWord = (kind: TokenKind): boolean =>
  kind === TokenKind.Keyword ||
  kind === TokenKind.Type ||
  kind === TokenKind.Name ||
  kind === TokenKind.FunctionName

// Where a byte of a name is among them all, or -1 for one that has no place there.
const placeOf = (index: i32, at: i32): i32 =>
  index >= 0 && index < MAX_NAMES && at >= 0 && at < NAME_BYTES ? index * NAME_BYTES + at : -1

/** Finds the names that go on from what is typed before the cursor. */
export class Completer {
  private readonly buffer: TextBuffer
  private readonly up: TokenWalk
  private readonly down: TokenWalk
  // The names, `NAME_BYTES` for each, and how long each is.
  private readonly names: u8[] = new Array<u8>(2560)
  private readonly lengths: i32[] = new Array<i32>(20)
  /** How many names there are. */
  count: i32 = 0
  /** Where the word starts that a name takes the place of. */
  from: i32 = 0
  /** Where that word ends, which can be after the cursor. */
  to: i32 = 0
  // Where what is typed ends.
  private cursor: i32 = 0

  /**
   * Completes in a text by the tokens a highlighter read of it.
   *
   * @param buffer The text to complete in.
   * @param highlighter The one whose `update` reads that text.
   */
  constructor(buffer: TextBuffer, highlighter: Highlighter) {
    this.buffer = buffer
    this.up = new TokenWalk(buffer, highlighter)
    this.down = new TokenWalk(buffer, highlighter)
  }

  /**
   * Finds the names for a cursor. Call `Highlighter.update` after an edit first, because
   * that says what is in a comment or a string.
   *
   * @param offset Where the cursor is.
   * @returns How many names there are, up to `MAX_NAMES`.
   */
  complete(offset: i32): i32 {
    const { buffer, up, down } = this
    const cursor = buffer.boundary(offset)
    this.count = 0
    this.from = cursor
    this.to = cursor
    this.cursor = cursor
    if (!up.before(cursor) || up.end < cursor || !isWord(up.kind)) {
      return 0
    }
    const { start: from, end: to } = up
    let hasUp: boolean = up.previous()
    if (hasUp && up.kind === TokenKind.Number && up.end === from) {
      return 0
    }
    this.from = from
    this.to = to
    while (hasUp && up.kind === TokenKind.Comment) {
      hasUp = up.previous()
    }
    const isMember = hasUp && this.isDot()
    let hasDown: boolean = down.after(to)
    while (this.count < MAX_NAMES && (hasUp || hasDown)) {
      if (hasUp && (!hasDown || bufferMinus(from, up.end) <= bufferMinus(down.start, to))) {
        this.offer(up)
        hasUp = up.previous()
      } else {
        this.offer(down)
        hasDown = down.next()
      }
    }
    if (!isMember) {
      const first = buffer.byteAt(from)
      this.offerList(keywordsFrom(first))
      this.offerList(typesFrom(first))
    }
    return this.count
  }

  /**
   * A name, as a new string.
   *
   * @param index Which one, where the first is 0.
   * @returns The name, or an empty string for one there is not.
   */
  text(index: i32): string {
    const { names } = this
    const start = placeOf(index, 0)
    const end = bufferPlus(start, this.length(index))
    if (start < 0 || end < start || end > toI32(names.length)) {
      return ""
    }
    return String.fromBytes(names, start, end)
  }

  /**
   * How long a name is.
   *
   * @param index Which one, where the first is 0.
   * @returns Its bytes, or 0 for one there is not.
   */
  length(index: i32): i32 {
    const { lengths } = this
    return index >= 0 && index < this.count && index < toI32(lengths.length) ? lengths[index] : 0
  }

  /**
   * A byte of a name, to draw it without a new string.
   *
   * @param index Which name, where the first is 0.
   * @param at Which byte of it.
   * @returns The byte, or -1 for one there is not.
   */
  byteAt(index: i32, at: i32): i32 {
    return at >= 0 && at < this.length(index) ? this.nameByte(index, at) : -1
  }

  // Whether the token before the word is a `.` or a `?.`, and not a `...`.
  private isDot(): boolean {
    const { buffer, up } = this
    return (
      up.kind === TokenKind.Punctuation &&
      buffer.byteAt(bufferMinus(up.end, 1)) === DOT &&
      bufferMinus(up.end, up.start) < 3
    )
  }

  // Adds the name that a walk is at.
  private offer(walk: TokenWalk): void {
    const { buffer, from } = this
    const { start } = walk
    const length = bufferMinus(walk.end, start)
    if (
      !isWord(walk.kind) ||
      walk.kind === TokenKind.Keyword ||
      length > NAME_BYTES ||
      buffer.byteAt(start) !== buffer.byteAt(from)
    ) {
      return
    }
    for (let i: i32 = 0; i < length; i++) {
      this.putByte(i, buffer.byteAt(bufferPlus(start, i)))
    }
    this.keep(length)
  }

  // Adds the words of a list with one space between each two.
  private offerList(list: string): void {
    let length: i32 = 0
    for (let i: i32 = 0; i < toI32(list.length); i++) {
      const c = toI32(list.charCodeAt(i))
      if (c === SPACE) {
        this.keepWord(length)
        length = 0
      } else {
        this.putByte(length, c)
        length = bufferPlus(length, 1)
      }
    }
    this.keepWord(length)
  }

  private keepWord(length: i32): void {
    const start = placeOf(this.count, 0)
    if (!isListed(this.names, start, bufferPlus(start, length), REFUSED)) {
      this.keep(length)
    }
  }

  // Keeps the name that `putByte` wrote, when it is one to offer and there is room.
  private keep(length: i32): void {
    const { count, lengths } = this
    if (count < 0 || count >= toI32(lengths.length) || !this.isMatch(length) || this.isKnown(length)) {
      return
    }
    lengths[count] = length
    this.count = count + 1
  }

  // Whether the name after the last one goes on from what is typed. Both start with the same
  // byte. A capital that is not next in the name stands for the next part of it.
  private isMatch(length: i32): boolean {
    const { buffer, count, cursor } = this
    let at: i32 = 0
    for (let i: i32 = this.from; i < cursor; i++) {
      const c = buffer.byteAt(i)
      if (isCapital(c) && this.nameByte(count, at) !== c) {
        at = this.partFrom(at, length, c)
      }
      if (at >= length || this.nameByte(count, at) !== c) {
        return false
      }
      at = bufferPlus(at, 1)
    }
    return true
  }

  // Where the next part of the name starts with a capital after a place, or its length. The
  // last capital of a run starts one where a small letter follows it: the `V` of `URLValue`.
  private partFrom(offset: i32, length: i32, c: i32): i32 {
    const { count } = this
    let isStart = false
    let at: i32 = offset
    while (at < length) {
      const next = bufferPlus(at, 1)
      const isPart = isStart || (next < length && isSmall(this.nameByte(count, next)))
      if (isPart && this.nameByte(count, at) === c) {
        break
      }
      isStart = !isCapital(this.nameByte(count, at))
      at = next
    }
    return at
  }

  // Whether the name after the last one is the word under the cursor, or was found before.
  private isKnown(length: i32): boolean {
    const { buffer, count, from, names } = this
    let isWhole = length === bufferMinus(this.to, from)
    for (let i: i32 = 0; isWhole && i < length; i++) {
      isWhole = this.nameByte(count, i) === buffer.byteAt(bufferPlus(from, i))
    }
    for (let index: i32 = 0; !isWhole && index < count; index++) {
      isWhole =
        this.length(index) === length &&
        equalBytes(names, placeOf(index, 0), names, placeOf(count, 0), length)
    }
    return isWhole
  }

  // A byte of the names by its place, whatever the name's length is. -1 past them all.
  private nameByte(index: i32, at: i32): i32 {
    const { names } = this
    const place = placeOf(index, at)
    return place >= 0 && place < toI32(names.length) ? toI32(names[place]) : -1
  }

  private putByte(at: i32, c: i32): void {
    const { names } = this
    const place = placeOf(this.count, at)
    if (place >= 0 && place < toI32(names.length)) {
      names[place] = toU8(c & 0xff)
    }
  }
}
