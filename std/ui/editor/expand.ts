/**
 * `nish/ui/editor/expand`: selects the next larger thing round a selection, and goes back.
 *
 *     import { makeBuffer, Selection } from "nish/ui/editor/buffer"
 *     import { Expander } from "nish/ui/editor/expand"
 *     import { Highlighter } from "nish/ui/editor/tokens"
 *
 *     export const main = (): i32 => {
 *       const made = makeBuffer("go(a.b + 1, c)\n")
 *       if (made.isErr()) {
 *         return 1
 *       }
 *       const buffer = made.value
 *       const highlighter = new Highlighter()
 *       const expander = new Expander(buffer, highlighter)
 *       const selection = new Selection()
 *       highlighter.update(buffer, 0, 20)
 *       selection.place(5)
 *       expander.expand(selection) // b
 *       expander.expand(selection) // a.b
 *       expander.expand(selection) // a.b + 1
 *       expander.shrink(selection) // a.b
 *       return buffer.slice(selection.start(), selection.end()) === "a.b" ? 0 : 1
 *     }
 *
 * **The steps.** They are the word, the calls and members it is part of, the expression,
 * what is between the brackets, the brackets, the whole lines, those lines with the rest of
 * every block that starts or ends in them, and the file. Each time it selects the smallest
 * one that is larger than the selection. In a string or a comment the word comes first, then
 * the text between the quotes, then all of it. One that is on several lines gives the part on
 * the line before the text of all of them.
 *
 * **It reads tokens, not a program.** So it works in a text that does not parse, and it does
 * not know what binds more tightly: from `b` in `a * b + c` it goes to all of it. An
 * expression stops at a comma, an assignment, a `=>` and the `?` and `:` of a choice. A `<`
 * with no space before it opens type arguments, and one with a space compares.
 *
 * Nothing here allocates after the constructor: `ui_editor_tokens_expand` compares
 * `Arena.mark()` before and after its steps.
 */
import { bufferMinus, bufferPlus, Selection, TextBuffer } from "./buffer"
import {
  bracketFamily,
  Highlighter,
  isBlank,
  isCloser,
  isNameByte,
  NO_BRACKET,
  TokenKind,
  TokenWalk,
} from "./tokens"

/** How many steps `shrink` can go back. The oldest ones are forgotten first. */
export const SHRINK_STEPS: i32 = 64

// How many brackets that are not closed it looks past for one that is round the selection.
const OPENER_TRIES: i32 = 4
// How many times it adds the other end of a block to the lines.
const BLOCK_ROUNDS: i32 = 16

const BANG: i32 = 33
const DOUBLE_QUOTE: i32 = 34
const DOLLAR: i32 = 36
const AMPERSAND: i32 = 38
const SINGLE_QUOTE: i32 = 39
const OPEN_PAREN: i32 = 40
const PLUS: i32 = 43
const COMMA: i32 = 44
const MINUS: i32 = 45
const DOT: i32 = 46
const COLON: i32 = 58
const SEMICOLON: i32 = 59
const LESS: i32 = 60
const EQUALS: i32 = 61
const GREATER: i32 = 62
const QUESTION: i32 = 63
const AT_SIGN: i32 = 64
const OPEN_BRACKET: i32 = 91
const BACKTICK: i32 = 96
const OPEN_BRACE: i32 = 123
const BAR: i32 = 124
const TILDE: i32 = 126

// What a token does in an expression.
enum Role {
  // Ends it: a separator, an assignment, or a word that starts a statement.
  Stop = 0,
  // A name, a number or a text.
  Operand = 1,
  // Stands between two operands.
  Binary = 2,
  // Stands before one.
  Prefix = 3,
  // A `+` or a `-`, which is either of those two.
  Sign = 4,
  // A `++`, a `--` or a `!`, which stands before or after one.
  Step = 5,
  // A `.` or a `?.`.
  Dot = 6,
  Opener = 7,
  Closer = 8,
  // The `<` or the `>` of type arguments.
  Angle = 9,
  Comment = 10,
}

// What stands at the left end of the part of an expression that was read.
enum Edge {
  // An operand that is whole, so only an operator goes on from it.
  Whole = 0,
  // A `(` or a `[`, which what is before it on the line can be called or indexed with.
  Tail = 1,
  // Text of a template string or type arguments, which must have something before them.
  Part = 2,
  // A dot or an operator, which needs an operand before it.
  Operator = 3,
  // A sign, which is that or part of its operand.
  Sign = 4,
}

// Whether a token is a word of a list with one space between each two.
const isOneOf = (buffer: TextBuffer, start: i32, end: i32, list: string): boolean => {
  let at: i32 = start
  let isSame: boolean = true
  for (let i: i32 = 0; i < toI32(list.length); i++) {
    const c = toI32(list.charCodeAt(i))
    if (c === 32) {
      if (isSame && at === end) {
        return true
      }
      at = start
      isSame = true
    } else {
      isSame = isSame && at < end && buffer.byteAt(at) === c
      at = bufferPlus(at, 1)
    }
  }
  return isSame && at === end
}

/** Selects larger and larger parts of a text. */
export class Expander {
  private readonly buffer: TextBuffer
  private readonly highlighter: Highlighter
  private readonly walk: TokenWalk
  // The selections that `expand` left, oldest first, and the one that it made last.
  private readonly anchors: i32[] = new Array<i32>(64)
  private readonly heads: i32[] = new Array<i32>(64)
  private steps: i32 = 0
  private madeStart: i32 = 0
  private madeEnd: i32 = 0
  // The selection that is to grow, and the smallest larger one that was found.
  private from: i32 = 0
  private to: i32 = 0
  private start: i32 = 0
  private end: i32 = 0
  private isFound: boolean = false
  private closer: i32 = -1

  /**
   * Selects in a text by the tokens a highlighter read of it.
   *
   * @param buffer The text to select in.
   * @param highlighter The one whose `update` reads that text.
   */
  constructor(buffer: TextBuffer, highlighter: Highlighter) {
    this.buffer = buffer
    this.highlighter = highlighter
    this.walk = new TokenWalk(buffer, highlighter)
  }

  /**
   * Selects the next larger thing. Call `Highlighter.update` after an edit first: brackets
   * in lines that it has not read are not found.
   *
   * @param selection What is selected. An empty one takes the word it touches.
   * @returns Whether it changed. It does not when the whole file is selected.
   */
  expand(selection: Selection): boolean {
    const { buffer, anchors, heads } = this
    this.from = buffer.boundary(selection.start())
    this.to = buffer.boundary(selection.end())
    this.isFound = false
    this.word()
    if (!this.isFound) {
      this.expression()
    }
    if (!this.isFound) {
      this.brackets()
      this.lines()
      this.offer(0, buffer.length())
    }
    if (!this.isFound) {
      return false
    }
    if (selection.start() !== this.madeStart || selection.end() !== this.madeEnd) {
      this.steps = 0
    }
    if (this.steps >= SHRINK_STEPS) {
      for (let i: i32 = 1; i < toI32(anchors.length) && i < toI32(heads.length); i++) {
        anchors[i - 1] = anchors[i]
        heads[i - 1] = heads[i]
      }
      this.steps = SHRINK_STEPS - 1
    }
    const { steps } = this
    if (steps >= 0 && steps < toI32(anchors.length) && steps < toI32(heads.length)) {
      anchors[steps] = selection.anchor
      heads[steps] = selection.head
      this.steps = steps + 1
    }
    this.madeStart = this.start
    this.madeEnd = this.end
    selection.select(this.start, this.end)
    return true
  }

  /**
   * Goes back to the selection that the last `expand` left.
   *
   * @param selection What is selected.
   * @returns Whether it changed. It does not when the selection is not the one that `expand`
   *   or `shrink` made last. It compares offsets and not the text, so after an edit that
   *   leaves the same offsets selected it goes back to offsets of the text before the edit.
   */
  shrink(selection: Selection): boolean {
    const { buffer, anchors, heads } = this
    const step = bufferMinus(this.steps, 1)
    if (
      this.steps <= 0 ||
      step < 0 ||
      step >= toI32(anchors.length) ||
      step >= toI32(heads.length) ||
      selection.start() !== this.madeStart ||
      selection.end() !== this.madeEnd
    ) {
      return false
    }
    this.steps = step
    selection.select(buffer.boundary(anchors[step]), buffer.boundary(heads[step]))
    this.madeStart = selection.start()
    this.madeEnd = selection.end()
    return true
  }

  // Keeps a range when it is larger than the selection and smaller than the one it has.
  private offer(start: i32, end: i32): void {
    const { from, to } = this
    if (start > from || end < to || (start === from && end === to)) {
      return
    }
    if (!this.isFound || bufferMinus(end, start) < bufferMinus(this.end, this.start)) {
      this.start = start
      this.end = end
      this.isFound = true
    }
  }

  // The word, the text between the quotes, and the token, or the tokens that a selection
  // has parts of.
  private word(): void {
    const { walk, from, to } = this
    let isIn: boolean = walk.after(from) && walk.start <= from && walk.end >= to
    if (from === to && (!isIn || walk.kind === TokenKind.Punctuation)) {
      // A cursor behind a word is on it, before one that is on an operator.
      isIn = walk.before(from) && walk.end >= to && walk.kind !== TokenKind.Punctuation
    }
    if (!isIn) {
      if (from < to) {
        const start = walk.after(from) && walk.start < from ? walk.start : from
        const end = walk.before(to) && walk.end > to ? walk.end : to
        this.offer(start, end)
      }
      // At the end of the text no token is after the cursor, and a comment can still be open.
      if (walk.after(from) || walk.before(from)) {
        this.overLines()
      }
      return
    }
    const { kind, start, end } = walk
    if (
      kind === TokenKind.Comment ||
      kind === TokenKind.String ||
      kind === TokenKind.Template ||
      kind === TokenKind.RegExp ||
      kind === TokenKind.Unknown
    ) {
      this.wordIn(start, end)
    }
    if (kind === TokenKind.String || kind === TokenKind.Template) {
      this.textIn(start, end, kind === TokenKind.Template)
    }
    // A line of a string has a quote at one end at most, so the text of all the lines is next.
    if (!this.overLines() || kind === TokenKind.Comment) {
      this.offer(start, end)
    }
  }

  // The comment or the string that the token is a line of, and the text between the quotes.
  // Whether it is on more lines than that one. It moves the walk.
  private overLines(): boolean {
    const { buffer, highlighter, walk, to } = this
    const { kind, start, end } = walk
    if (kind !== TokenKind.Comment && kind !== TokenKind.String) {
      return false
    }
    let first: i32 = start
    let line: i32 = walk.line
    while (highlighter.isInText(line) && walk.previous() && walk.line < line) {
      first = walk.start
      line = walk.line
    }
    let last: i32 = end
    let hasNext: boolean = walk.after(start)
    line = walk.line
    while (hasNext) {
      hasNext = walk.next()
      if (!hasNext) {
        // Nothing ends it, so the empty lines at the end of the text are in it too.
        last = last < to && highlighter.isInText(buffer.lineOf(to)) ? to : last
      } else if (walk.line > line && highlighter.isInText(walk.line)) {
        last = walk.end
        line = walk.line
      } else {
        break
      }
    }
    if (first === start && last === end) {
      return false
    }
    if (kind === TokenKind.String) {
      this.textIn(first, last, false)
    }
    this.offer(first, last)
    return true
  }

  private wordIn(start: i32, end: i32): void {
    const { buffer, from, to } = this
    let left: i32 = from
    let right: i32 = to
    if (from === to || isNameByte(buffer.byteAt(from))) {
      while (left > start && isNameByte(buffer.byteAt(bufferMinus(left, 1)))) {
        left = bufferMinus(left, 1)
      }
    }
    if (from === to || isNameByte(buffer.byteAt(bufferMinus(to, 1)))) {
      while (right < end && isNameByte(buffer.byteAt(right))) {
        right += 1
      }
    }
    this.offer(left, right)
  }

  // The text between the quotes. A quote of another kind at an end is part of the text.
  private textIn(start: i32, end: i32, isTemplate: boolean): void {
    const { buffer } = this
    const first = buffer.byteAt(start)
    const last = buffer.byteAt(bufferMinus(end, 1))
    const isQuoted = isTemplate ? first === BACKTICK : first === DOUBLE_QUOTE || first === SINGLE_QUOTE
    const from = isQuoted ? bufferPlus(start, 1) : start
    // A string that an earlier line started does not show its quote here.
    const isClosed =
      isTemplate || isQuoted
        ? last === (isTemplate ? BACKTICK : first)
        : last === DOUBLE_QUOTE || last === SINGLE_QUOTE
    const to = isClosed && bufferMinus(end, 1) >= from ? bufferMinus(end, 1) : end
    if (from < to) {
      this.offer(from, to)
    }
  }

  // The calls and members that the selection is part of, and then the whole expression.
  private expression(): void {
    const { walk, from, to } = this
    if (from >= to || !walk.after(from) || walk.start !== from) {
      return
    }
    const first = this.role()
    if (
      first === Role.Stop ||
      first === Role.Binary ||
      first === Role.Dot ||
      first === Role.Closer ||
      first === Role.Angle ||
      first === Role.Comment
    ) {
      return
    }
    if (!walk.before(to) || walk.end !== to) {
      return
    }
    const last = this.role()
    const isEnded = last === Role.Operand || last === Role.Closer || last === Role.Step
    if (!isEnded && last !== Role.Prefix) {
      return
    }
    if (isEnded) {
      this.offer(this.leftOf(from, true), this.rightOf(to, true, true))
    }
    if (!this.isFound) {
      this.offer(this.leftOf(from, false), this.rightOf(to, isEnded, false))
    }
  }

  private role(): Role {
    const { buffer, walk } = this
    const { kind, start, end } = walk
    if (kind === TokenKind.Punctuation) {
      return this.operator(buffer.byteAt(start), bufferMinus(end, start))
    }
    if (kind === TokenKind.Keyword) {
      const dot = bufferMinus(start, 1)
      if (buffer.byteAt(dot) === DOT && buffer.byteAt(bufferMinus(dot, 1)) !== DOT) {
        // It is the name of a member.
        return Role.Operand
      }
      if (isOneOf(buffer, start, end, "this super null true false")) {
        return Role.Operand
      }
      if (isOneOf(buffer, start, end, "as in instanceof")) {
        return Role.Binary
      }
      return isOneOf(buffer, start, end, "await delete new typeof") ? Role.Prefix : Role.Stop
    }
    if (kind === TokenKind.Comment) {
      return Role.Comment
    }
    return kind === TokenKind.Unknown ? Role.Stop : Role.Operand
  }

  private operator(c: i32, length: i32): Role {
    const { buffer, walk } = this
    if (bracketFamily(c) !== NO_BRACKET) {
      return isCloser(c) ? Role.Closer : Role.Opener
    }
    const last = buffer.byteAt(bufferMinus(walk.end, 1))
    if (c === COMMA || c === SEMICOLON || c === COLON || c === AT_SIGN) {
      return Role.Stop
    }
    if (c === DOT) {
      return length === 1 ? Role.Dot : Role.Stop
    }
    if (c === QUESTION && length < 3) {
      if (length === 1) {
        return Role.Stop
      }
      return last === DOT ? Role.Dot : Role.Binary
    }
    if (c === TILDE) {
      return Role.Prefix
    }
    if ((c === BANG && length === 1) || (length === 2 && c === last && (c === PLUS || c === MINUS))) {
      return Role.Step
    }
    if ((c === PLUS || c === MINUS) && length === 1) {
      return Role.Sign
    }
    if (c === EQUALS) {
      return length > 1 && last === EQUALS ? Role.Binary : Role.Stop
    }
    if (c === BANG || ((c === LESS || c === GREATER) && length === 2 && last === EQUALS)) {
      return Role.Binary
    }
    if ((c === GREATER || (c === LESS && length === 1)) && last === c) {
      return walk.start > 0 && !isBlank(buffer.byteAt(bufferMinus(walk.start, 1))) ? Role.Angle : Role.Binary
    }
    return last === EQUALS ? Role.Stop : Role.Binary
  }

  // Where an expression ends whose first part ends at a place. `wasEnded` is whether that
  // part can be all of it. `isChain` keeps to calls and members.
  private rightOf(offset: i32, wasEnded: boolean, isChain: boolean): i32 {
    const { buffer, walk } = this
    let end: i32 = offset
    let line: i32 = buffer.lineOf(offset)
    let isEnded: boolean = wasEnded
    let hasToken: boolean = walk.after(offset)
    while (hasToken) {
      const role = this.role()
      const { kind } = walk
      if (role !== Role.Comment) {
        const isOnLine = walk.line === line
        if (role === Role.Opener) {
          const c = buffer.byteAt(walk.start)
          if ((isEnded && c !== DOLLAR && (c === OPEN_BRACE || !isOnLine)) || !this.skipAhead(c)) {
            return end
          }
          isEnded = true
        } else if (role === Role.Angle) {
          if (!isEnded || !this.skipTypesAhead()) {
            return end
          }
        } else if (!isEnded) {
          isEnded = role === Role.Operand
          if (!isEnded && role !== Role.Prefix && role !== Role.Sign && role !== Role.Step) {
            return end
          }
        } else if (role === Role.Dot || (!isChain && (role === Role.Binary || role === Role.Sign))) {
          isEnded = false
        } else if (kind !== TokenKind.Template && !(role === Role.Step && isOnLine)) {
          return end
        }
        if (isEnded) {
          end = walk.end
          line = walk.line
        }
      }
      hasToken = walk.next()
    }
    return end
  }

  // Where the expression starts whose last part starts at a place.
  private leftOf(offset: i32, isChain: boolean): i32 {
    const { buffer, walk } = this
    let start: i32 = offset
    if (!walk.after(offset)) {
      return start
    }
    let edge: Edge = this.edge()
    let line: i32 = walk.line
    let sign: i32 = offset
    let hasToken: boolean = walk.before(offset)
    while (hasToken) {
      const role = this.role()
      const isOperand =
        role === Role.Operand ||
        role === Role.Closer ||
        (role === Role.Angle && buffer.byteAt(walk.start) === GREATER)
      if (edge === Edge.Sign && !isOperand && role !== Role.Step && role !== Role.Comment) {
        // Nothing is before the sign, so it is part of its operand.
        start = sign
        edge = Edge.Whole
      }
      const isDone = edge === Edge.Whole || edge === Edge.Tail
      // A step that is behind the operand still to come says nothing of its own.
      const isBehind = role === Role.Step && (!isDone || (edge === Edge.Tail && this.touchesOperand()))
      if (isOperand) {
        if (edge === Edge.Whole || (edge === Edge.Tail && walk.line !== line) || !this.skipBack(role)) {
          return start
        }
        edge = this.edge()
        line = walk.line
        start = edge === Edge.Part ? start : walk.start
      } else if (role !== Role.Comment && !isBehind) {
        if (!isDone || (isChain && role !== Role.Dot)) {
          return start
        }
        if (role === Role.Dot || role === Role.Binary) {
          edge = Edge.Operator
        } else if (role === Role.Sign) {
          edge = Edge.Sign
          sign = walk.start
        } else if (role === Role.Prefix || role === Role.Step) {
          edge = Edge.Whole
          start = walk.start
        } else {
          return start
        }
      }
      hasToken = walk.previous()
    }
    return edge === Edge.Sign ? sign : start
  }

  // What the token that the walk is at is the left end of.
  private edge(): Edge {
    const { buffer, highlighter, walk } = this
    const { start } = walk
    const c = buffer.byteAt(start)
    if (walk.kind === TokenKind.Punctuation) {
      if (c === DOLLAR || c === LESS) {
        return Edge.Part
      }
      return c === OPEN_PAREN || c === OPEN_BRACKET ? Edge.Tail : Edge.Whole
    }
    if (walk.kind !== TokenKind.Template) {
      return Edge.Whole
    }
    const isFirst = start === buffer.lineStart(walk.line)
    const isPart = c !== BACKTICK || (isFirst && highlighter.isInTemplate(walk.line))
    return isPart ? Edge.Part : Edge.Tail
  }

  // Whether what is directly before the token is not a space or an operator.
  private touchesOperand(): boolean {
    const c = this.buffer.byteAt(bufferMinus(this.walk.start, 1))
    return isNameByte(c) || isCloser(c)
  }

  // Goes from an opening bracket to the one that closes it.
  private skipAhead(c: i32): boolean {
    const { buffer, highlighter, walk } = this
    const { end, line } = walk
    const family = bracketFamily(c)
    // Most are closed on their line, and the walk has the tokens of that.
    let level: i32 = 1
    while (level > 0 && walk.next() && walk.line === line) {
      level = bufferPlus(level, this.bracketStep(family))
    }
    if (level <= 0) {
      return true
    }
    const closer = highlighter.closerAfter(buffer, end, family)
    return closer >= 0 && walk.after(closer)
  }

  // Goes from the end of an operand to its start. A brace that is not one of a template
  // string is a block's more often than an object's, so there is no way past it.
  private skipBack(role: Role): boolean {
    const { buffer, highlighter, walk } = this
    if (role === Role.Angle) {
      return this.skipTypesBack()
    }
    if (role !== Role.Closer) {
      return true
    }
    const { start, line } = walk
    const family = bracketFamily(buffer.byteAt(start))
    let level: i32 = 1
    while (level > 0 && walk.previous() && walk.line === line) {
      level = bufferMinus(level, this.bracketStep(family))
    }
    if (level <= 0) {
      return buffer.byteAt(walk.start) !== OPEN_BRACE
    }
    const opener = highlighter.openerBefore(buffer, start, family)
    return opener >= 0 && buffer.byteAt(opener) !== OPEN_BRACE && walk.after(opener)
  }

  // Whether the token opens a bracket of a family, 1, or closes one, -1.
  private bracketStep(family: i32): i32 {
    const { buffer, walk } = this
    const c = buffer.byteAt(walk.start)
    if (walk.kind !== TokenKind.Punctuation || bracketFamily(c) !== family) {
      return 0
    }
    return isCloser(c) ? -1 : 1
  }

  // Goes from the `<` of type arguments to their `>`.
  private skipTypesAhead(): boolean {
    const { buffer, walk } = this
    if (buffer.byteAt(walk.start) !== LESS) {
      return false
    }
    let open: i32 = 1
    while (open > 0) {
      if (!walk.next() || !this.isInTypes()) {
        return false
      }
      const c = buffer.byteAt(walk.start)
      if (walk.kind === TokenKind.Punctuation && c === LESS) {
        open = bufferPlus(open, 1)
      } else if (walk.kind === TokenKind.Punctuation && c === GREATER) {
        open = bufferMinus(open, bufferMinus(walk.end, walk.start))
      }
    }
    return true
  }

  // Goes from the `>` of type arguments to their `<`.
  private skipTypesBack(): boolean {
    const { buffer, walk } = this
    let open: i32 = bufferMinus(walk.end, walk.start)
    while (open > 0) {
      if (!walk.previous() || !this.isInTypes()) {
        return false
      }
      const c = buffer.byteAt(walk.start)
      if (walk.kind === TokenKind.Punctuation && c === GREATER) {
        open = bufferPlus(open, bufferMinus(walk.end, walk.start))
      } else if (walk.kind === TokenKind.Punctuation && c === LESS) {
        open = bufferMinus(open, 1)
      }
    }
    return true
  }

  // Whether a token can be in type arguments.
  private isInTypes(): boolean {
    const { buffer, walk } = this
    if (walk.kind !== TokenKind.Punctuation) {
      return walk.kind !== TokenKind.Unknown
    }
    const c = buffer.byteAt(walk.start)
    const length = bufferMinus(walk.end, walk.start)
    const isArrow = c === EQUALS && length === 2 && buffer.byteAt(bufferPlus(walk.start, 1)) === GREATER
    if (isArrow || bracketFamily(c) !== NO_BRACKET || (c === GREATER && this.role() === Role.Angle)) {
      return true
    }
    return (
      length === 1 &&
      (c === LESS ||
        c === COMMA ||
        c === DOT ||
        c === COLON ||
        c === QUESTION ||
        c === AMPERSAND ||
        c === BAR)
    )
  }

  // What is between the nearest brackets that are round the selection, and those brackets.
  private brackets(): void {
    let start: i32 = -1
    let end: i32 = -1
    for (let family: i32 = 0; family < NO_BRACKET; family++) {
      const opener = this.openerRound(family)
      if (opener > start) {
        start = opener
        end = this.closer
      }
    }
    if (start >= 0) {
      this.contents(start, end)
      this.offer(start, bufferPlus(end, 1))
    }
  }

  // The place behind an opening bracket, which is two bytes for a `${`.
  private behind(opener: i32): i32 {
    return bufferPlus(opener, this.buffer.byteAt(opener) === DOLLAR ? 2 : 1)
  }

  // The nearest bracket of a family that opens before the selection and closes after it. It
  // leaves the one that closes it in `closer`.
  private openerRound(family: i32): i32 {
    const { buffer, highlighter } = this
    let offset: i32 = this.from
    for (let i: i32 = 0; i < OPENER_TRIES; i++) {
      offset = highlighter.openerBefore(buffer, offset, family)
      if (offset < 0) {
        return -1
      }
      const closer = highlighter.closerAfter(buffer, this.behind(offset), family)
      if (closer >= this.to) {
        this.closer = closer
        return offset
      }
    }
    return -1
  }

  // What is between two brackets without the blanks at its ends. When it starts on a later
  // line than the bracket it is whole lines.
  private contents(opener: i32, closer: i32): void {
    const { buffer } = this
    let start: i32 = this.behind(opener)
    let end: i32 = closer
    while (start < end && isBlank(buffer.byteAt(start))) {
      start += 1
    }
    while (end > start && isBlank(buffer.byteAt(bufferMinus(end, 1)))) {
      end = bufferMinus(end, 1)
    }
    if (start >= end) {
      return
    }
    const line = buffer.lineOf(start)
    this.offer(line > buffer.lineOf(opener) ? buffer.lineStart(line) : start, end)
  }

  // The whole lines, and those with the rest of each block that starts or ends in them.
  private lines(): void {
    const { buffer, highlighter } = this
    let start: i32 = buffer.lineStart(buffer.lineOf(this.from))
    let end: i32 = buffer.lineEnd(buffer.lineOf(this.to))
    this.offer(start, end)
    if (this.isFound && bufferMinus(this.end, this.start) <= bufferMinus(end, start)) {
      // The blocks only add to the lines, so none of them is smaller.
      return
    }
    for (let round: i32 = 0; round < BLOCK_ROUNDS; round++) {
      const first = start
      const last = end
      for (let family: i32 = 0; family < NO_BRACKET; family++) {
        const opener = highlighter.openerBefore(buffer, end, family)
        if (opener >= start) {
          const closer = highlighter.closerAfter(buffer, this.behind(opener), family)
          end = closer < end ? end : buffer.lineEnd(buffer.lineOf(closer))
        }
        const closed = highlighter.closerAfter(buffer, start, family)
        if (closed >= 0 && closed < end) {
          const opened = highlighter.openerBefore(buffer, closed, family)
          start = opened < 0 ? start : buffer.lineStart(buffer.lineOf(opened))
        }
      }
      if (start === first && end === last) {
        break
      }
    }
    this.offer(start, end)
  }
}
