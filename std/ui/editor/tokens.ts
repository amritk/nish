/**
 * `nish/ui/editor/tokens`: the kind of each word in a `nish/ui/editor/buffer`, and the
 * partner of each bracket.
 *
 *     import { makeBuffer } from "nish/ui/editor/buffer"
 *     import { Highlighter, LineTokens, TokenKind } from "nish/ui/editor/tokens"
 *
 *     export const main = (): i32 => {
 *       const made = makeBuffer("const a = [1, `b`]\n")
 *       if (made.isErr()) {
 *         return 1
 *       }
 *       const buffer = made.value
 *       const highlighter = new Highlighter()
 *       const tokens = new LineTokens()
 *       highlighter.update(buffer, 0, 20)
 *       highlighter.tokens(buffer, 0, tokens)
 *       if (tokens.count !== 8 || tokens.kindOf(0) !== TokenKind.Keyword) {
 *         return 1
 *       }
 *       return highlighter.partnerOf(buffer, 10) === 17 ? 0 : 1
 *     }
 *
 * **It reads a line at a time.** `lexLine` starts at any line from one word of state: what
 * the line before left open. That is a block comment, a string that a backslash carries
 * over the line break, or a template string, with the `${` it is inside and the braces
 * open in each.
 *
 * **The tokens are the compiler's.** `tests/self/editor-lexer-diff.ts` holds them to
 * `src/syntax/lexer.ts` over every program of the repository. A token that crosses a line
 * break is one token for each line here, and the `${` and the `}` of a template string
 * are tokens of their own, so they have partners as other brackets do. The compiler's
 * lexer leaves a regular expression to the parser. Here a `/` starts one where the token
 * before does not end an expression.
 *
 * **It reads a name from the words round it.** Nish lets a variable or a member have the
 * name `static`, `delete` or `await`. Such a word is mostly a keyword here. It is a name after
 * a dot, after a `const` or a `let` on its line, and where a `:`, `,`, `=`, `.`, `)`, `;` or a
 * division comes next, with no comment between.
 *
 * The words `as`, `from`, `of`, `type` and `using` are read more closely, and some are still
 * wrong. A method named `of` or `as` can be a keyword after a `}` on its line, or where a
 * space, a comment or a line break follows its name. A type or a class named with one of the
 * five can be a keyword. In a loop, a variable such as `await` or `get` on the line after its
 * `const` makes the `of` a name, and an `as` that ends its line after such a word can be a
 * name.
 *
 * **It can take a `/` for the other one.** It reads a regular expression as a division after
 * the `)` of an `if`, after a `}`, after a word such as `typeof` or `await`, which can be a
 * name, and after an `of` that starts a line or follows such a word. It reads a division as
 * a regular expression after a variable named `in` or `instanceof` that follows such a word,
 * or that starts a line where the line before ends an expression. A `/=` straight after
 * one of those words is always an operator. A backtick or a `/*` in such a place changes the
 * kinds of all the lines after it.
 *
 * **What the word has no room for is plain.** It holds 7 levels of `${` and 7 open braces
 * in each. When a line ends deeper than that, the text after it is `TokenKind.Unknown`
 * until an edit changes the state.
 *
 * **An edit costs the lines it changed.** `Highlighter.update` compares the text with the
 * one it read last, and lexes from the first line that differs until a line starts in
 * the state it had before. `linesRead` counts the lines it lexed. One call lexes no more
 * than `UPDATE_LINES`, and says whether it finished. Until it has, a line in view that no
 * edit changed keeps the kinds it had, and one that it never read starts as plain code. The
 * comparison reads the whole text each time, so a call takes longer in a longer one.
 *
 * Nothing here allocates after the two constructors, which take about 3.5 MiB:
 * `ui_editor_tokens_update` compares `Arena.mark()` before and after a run of edits.
 */
import { isDigitCode } from "../../atoms/ascii"
import { equalBytes, tryCopyBytes } from "../../bytes"
import { bufferClamp, bufferMinus, bufferPlus, MAX_BYTES, TextBuffer } from "./buffer"

/** The most tokens that a `LineTokens` keeps of one line. */
export const LINE_TOKENS: i32 = 8192

/** The most lines that one `Highlighter.update` lexes. */
export const UPDATE_LINES: i32 = 2000

/** The state that the first line of a text starts in. Only there is `#!` a comment. */
export const FIRST_STATE: u32 = 6

/** What a token is, which decides its colour. */
export enum TokenKind {
  /** What the language has no token for, and what is nested too deeply to read. */
  Unknown = 0,
  /** A word of the language, such as `const`. */
  Keyword = 1,
  /** A built-in type, or a name with a capital and a small letter or of one capital. */
  Type = 2,
  /** Any other name. */
  Name = 3,
  /** A name that is called or declared with a parenthesis after it. */
  FunctionName = 4,
  /** A number. */
  Number = 5,
  /** A string in single or double quotes. */
  String = 6,
  /** The text of a template string, with its backticks. */
  Template = 7,
  /** A regular expression with its flags. */
  RegExp = 8,
  /** A comment. */
  Comment = 9,
  /** An operator, a bracket or a separator. */
  Punctuation = 10,
}

// What the lexer is inside. These are the low three bits of the state. Bits 3 to 5 are how
// many `${` are open, bit 6 is whether the last token ends an expression, and three bits
// for each `${` after that are the braces open in it. `MEMBER_BIT` is the last.
const MODE_CODE: i32 = 0
const MODE_COMMENT: i32 = 1
const MODE_DOUBLE: i32 = 2
const MODE_SINGLE: i32 = 3
const MODE_TEMPLATE: i32 = 4
const MODE_LOST: i32 = 5
const MODE_FIRST: i32 = 6
// Whether the last token is the dot before a member, which can be on the next line.
const MEMBER_BIT: i32 = 0x10000000
// All the bits of a state.
const STATE_BITS: i32 = 0x1fffffff
// In a `Highlighter`, that a line's state follows from the line before it.
const FOLLOWS_BIT: i32 = 0x20000000
// What three bits hold, for the levels and for the braces of one.
const STATE_LEVELS: i32 = 7
// How deep one line is followed. Deeper than the state holds, because most of what a line
// opens it also closes.
const LINE_LEVELS: i32 = 64

/** @internal A bracket's family: `(`, `[` or `{`. `NO_BRACKET` is any other byte. */
export const NO_BRACKET: i32 = 3

const TAB: i32 = 9
const CARRIAGE_RETURN: i32 = 13
const SPACE: i32 = 32
const BANG: i32 = 33
const DOUBLE_QUOTE: i32 = 34
const HASH: i32 = 35
const DOLLAR: i32 = 36
const PERCENT: i32 = 37
const AMPERSAND: i32 = 38
const SINGLE_QUOTE: i32 = 39
const OPEN_PAREN: i32 = 40
const CLOSE_PAREN: i32 = 41
const STAR: i32 = 42
const PLUS: i32 = 43
const COMMA: i32 = 44
const MINUS: i32 = 45
const DOT: i32 = 46
const SLASH: i32 = 47
const ZERO: i32 = 48
const COLON: i32 = 58
const SEMICOLON: i32 = 59
const LESS: i32 = 60
const EQUALS: i32 = 61
const GREATER: i32 = 62
const QUESTION: i32 = 63
const AT_SIGN: i32 = 64
const OPEN_BRACKET: i32 = 91
const BACKSLASH: i32 = 92
const CLOSE_BRACKET: i32 = 93
const CARET: i32 = 94
const UNDERSCORE: i32 = 95
const BACKTICK: i32 = 96
const SMALL_E: i32 = 101
const SMALL_N: i32 = 110
const OPEN_BRACE: i32 = 123
const BAR: i32 = 124
const CLOSE_BRACE: i32 = 125
const TILDE: i32 = 126

const elementAt = (column: i32[], at: i32): i32 =>
  at >= 0 && at < toI32(column.length) ? column[at] : toI32(0)

const putElement = (column: i32[], at: i32, value: i32): void => {
  if (at >= 0 && at < toI32(column.length)) {
    column[at] = value
  }
}

// A byte of a line that ends at `end`, or -1 past it.
const byteIn = (bytes: u8[], at: i32, end: i32): i32 =>
  at >= 0 && at < end && at < toI32(bytes.length) ? toI32(bytes[at]) : -1

/** @internal Whether a byte is a capital letter. */
export const isCapital = (c: i32): boolean => c >= 65 && c <= 90
/** @internal Whether a byte is a small letter. */
export const isSmall = (c: i32): boolean => c >= 97 && c <= 122
/** @internal Whether a byte is white space. */
export const isBlank = (c: i32): boolean => c === SPACE || (c >= TAB && c <= CARRIAGE_RETURN)

const isNameStart = (c: i32): boolean =>
  isSmall(c) || isCapital(c) || c === UNDERSCORE || c === DOLLAR || c > 127

/** @internal Whether a byte is part of a name in the language: `$` is, unlike in a word. */
export const isNameByte = (c: i32): boolean => isNameStart(c) || isDigitCode(c)

// Whether a byte starts a type or a value, other than one in round or curly brackets.
const startsOperand = (c: i32): boolean =>
  isNameByte(c) || c === DOUBLE_QUOTE || c === SINGLE_QUOTE || c === BACKTICK || c === OPEN_BRACKET

/** @internal The words of the language that start with a letter, with a space between. */
export const keywordsFrom = (first: i32): string => {
  switch (first) {
    case 97:
      return "as abstract async await"
    case 98:
      return "break"
    case 99:
      return "const case class continue catch"
    case 100:
      return "default do declare delete"
    case 101:
      return "else export extends enum"
    case 102:
      return "for function false from finally"
    case 105:
      return "if import in implements interface instanceof"
    case 108:
      return "let"
    case 110:
      return "new null"
    case 111:
      return "of"
    case 112:
      return "private public protected"
    case 114:
      return "return readonly"
    case 115:
      return "switch static super"
    case 116:
      return "this true throw try type typeof"
    case 117:
      return "using"
    case 118:
      return "var"
    case 119:
      return "while"
    case 121:
      return "yield"
    default:
      return ""
  }
}

/** @internal The built-in types that start with a letter, with a space between. */
export const typesFrom = (first: i32): string => {
  switch (first) {
    case 97:
      return "any"
    case 98:
      return "boolean bigint"
    case 102:
      return "f64 f32"
    case 105:
      return "i32 i64 i16 i8"
    case 110:
      return "number never"
    case 111:
      return "object"
    case 115:
      return "string symbol"
    case 117:
      return "u8 u32 u64 u16 undefined unknown"
    case 118:
      return "void"
    default:
      return ""
  }
}

// What stands before a word on its line: nothing, a keyword that can be a name, a keyword
// that a value or a name always follows, a `const` or a `let`, a name that is no member and
// that neither of those declares, or another token. A comment is not one.
const BEFORE_NONE: i32 = 0
const BEFORE_SOFT: i32 = 1
const BEFORE_UNARY: i32 = 2
const BEFORE_DECLARED: i32 = 3
const BEFORE_NAME: i32 = 4
const BEFORE_OTHER: i32 = 5

// The keywords that a variable can have as its name.
const SOFT: string =
  "as abstract async await catch declare delete enum finally from in instanceof of private protected public readonly static try type typeof using var yield"

/** @internal Whether a word of the bytes is in a list with a space between its words. */
export const isListed = (bytes: u8[], start: i32, end: i32, list: string): boolean => {
  let at: i32 = start
  let isSame = true
  for (let i: i32 = 0; i < toI32(list.length); i++) {
    const c = toI32(list.charCodeAt(i))
    if (c === SPACE) {
      if (isSame && at === end) {
        return true
      }
      at = start
      isSame = true
    } else if (isSame && at < end && byteIn(bytes, at, end) === c) {
      at += 1
    } else {
      isSame = false
    }
  }
  return isSame && at === end && start < end
}

/** @internal Which family a bracket is of, 0 to 2, or `NO_BRACKET`. A `$` is a `${`. */
export const bracketFamily = (c: i32): i32 => {
  switch (c) {
    case OPEN_PAREN:
    case CLOSE_PAREN:
      return 0
    case OPEN_BRACKET:
    case CLOSE_BRACKET:
      return 1
    case OPEN_BRACE:
    case CLOSE_BRACE:
    case DOLLAR:
      return 2
    default:
      return NO_BRACKET
  }
}

/** @internal Whether a bracket's byte closes. */
export const isCloser = (c: i32): boolean => c === CLOSE_PAREN || c === CLOSE_BRACKET || c === CLOSE_BRACE

// The length of an operator of two bytes that an `=` after them makes one of three.
const withEquals = (third: i32): i32 => (third === EQUALS ? 3 : 2)

// How many bytes the longest operator at a place has, or 0 where none starts.
const operatorLength = (bytes: u8[], at: i32, end: i32): i32 => {
  const c = byteIn(bytes, at, end)
  const second = byteIn(bytes, bufferPlus(at, 1), end)
  const third = byteIn(bytes, bufferPlus(at, 2), end)
  switch (c) {
    case OPEN_PAREN:
    case CLOSE_PAREN:
    case OPEN_BRACKET:
    case CLOSE_BRACKET:
    case OPEN_BRACE:
    case CLOSE_BRACE:
    case COMMA:
    case SEMICOLON:
    case COLON:
    case TILDE:
    case AT_SIGN:
      return 1
    case DOT:
      return second === DOT && third === DOT ? 3 : 1
    case PLUS:
    case MINUS:
      return second === c || second === EQUALS ? 2 : 1
    case SLASH:
    case PERCENT:
    case CARET:
      return second === EQUALS ? 2 : 1
    case EQUALS:
      if (second === GREATER) {
        return 2
      }
      return second === EQUALS ? withEquals(third) : 1
    case BANG:
      return second === EQUALS ? withEquals(third) : 1
    case QUESTION:
      if (second === DOT) {
        return isDigitCode(third) ? 1 : 2
      }
      return second === QUESTION ? withEquals(third) : 1
    case STAR:
    case LESS:
    case AMPERSAND:
    case BAR:
      if (second === c) {
        return withEquals(third)
      }
      return second === EQUALS ? 2 : 1
    case GREATER: {
      if (second !== GREATER) {
        return second === EQUALS ? 2 : 1
      }
      if (third !== GREATER) {
        return withEquals(third)
      }
      return byteIn(bytes, bufferPlus(at, 3), end) === EQUALS ? 4 : 3
    }
    default:
      return 0
  }
}

// Where the run of bytes that are blank ends.
const skipBlanks = (bytes: u8[], from: i32, end: i32): i32 => {
  let at: i32 = from
  while (at < end && isBlank(byteIn(bytes, at, end))) {
    at += 1
  }
  return at
}

const skipName = (bytes: u8[], from: i32, end: i32): i32 => {
  let at: i32 = from
  while (at < end && isNameByte(byteIn(bytes, at, end))) {
    at += 1
  }
  return at
}

const isDigitOrGap = (c: i32): boolean => isDigitCode(c) || c === UNDERSCORE

const skipDigits = (bytes: u8[], from: i32, end: i32): i32 => {
  let at: i32 = from
  while (at < end && isDigitOrGap(byteIn(bytes, at, end))) {
    at += 1
  }
  return at
}

// Where the number that starts at a place ends.
const skipNumber = (bytes: u8[], from: i32, end: i32): i32 => {
  let at: i32 = from
  const radix = byteIn(bytes, bufferPlus(from, 1), end) | 0x20
  if (byteIn(bytes, from, end) === ZERO && (radix === 120 || radix === 98 || radix === 111)) {
    at = bufferPlus(from, 2)
    // The compiler takes every byte of a name, and refuses the ones that are not digits.
    while (at < end && isNameByte(byteIn(bytes, at, end)) && byteIn(bytes, at, end) !== SMALL_N) {
      at += 1
    }
  } else {
    at = skipDigits(bytes, at, end)
    if (byteIn(bytes, at, end) === DOT) {
      at = skipDigits(bytes, bufferPlus(at, 1), end)
    }
    if ((byteIn(bytes, at, end) | 0x20) === SMALL_E) {
      let digits: i32 = bufferPlus(at, 1)
      const sign = byteIn(bytes, digits, end)
      if (sign === PLUS || sign === MINUS) {
        digits = bufferPlus(digits, 1)
      }
      if (isDigitOrGap(byteIn(bytes, digits, end))) {
        at = skipDigits(bytes, digits, end)
      }
    }
  }
  return byteIn(bytes, at, end) === SMALL_N ? bufferPlus(at, 1) : at
}

/** @internal The tokens of one line, one after the other, which keeps none of them. */
export class LineLexer {
  // The braces open in each `${`, the outermost first.
  private readonly braces: i32[] = new Array<i32>(64)
  /** The kind of the token `next` read. */
  kind: TokenKind = TokenKind.Unknown
  /** Where it starts. */
  start: i32 = 0
  /** The place after its end. */
  end: i32 = 0
  private at: i32 = 0
  private lineEnd: i32 = 0
  private mode: i32 = 0
  private levels: i32 = 0
  // How far a `/` that starts no regular expression was read, and the place that no `/`
  // before it starts one either.
  private readTo: i32 = 0
  private noneTo: i32 = 0
  // Whether the last token ends an expression, so a `/` after it divides.
  private isEnded: boolean = false
  // Whether the last token is the dot before a member.
  private isMember: boolean = false
  // What the last token on the line is to a word after it, and where it is if it is a name.
  private before: i32 = BEFORE_NONE
  private nameStart: i32 = 0
  private nameEnd: i32 = 0

  /** Goes to a line: its bytes from `start` to `end`, and the state it starts in. */
  begin(start: i32, end: i32, state: u32): void {
    const { braces } = this
    const word = toI32(state & toU32(STATE_BITS))
    this.at = start
    this.lineEnd = end
    this.mode = word & 7
    this.levels = (word >> 3) & 7
    this.isEnded = (word & 64) !== 0
    this.isMember = (word & MEMBER_BIT) !== 0
    this.before = BEFORE_NONE
    this.readTo = start
    this.noneTo = start
    let rest: i32 = word >> 7
    for (let i: i32 = 0; i < STATE_LEVELS; i++) {
      putElement(braces, i, rest & 7)
      rest = rest >> 3
    }
    // A string goes on for one line, unless this one ends in a backslash too.
    if (start >= end && (this.mode === MODE_DOUBLE || this.mode === MODE_SINGLE)) {
      this.mode = MODE_CODE
    }
  }

  /** The state that the next line starts in, once `next` has answered false. */
  state(): u32 {
    const { braces, levels } = this
    if (this.mode === MODE_LOST || levels > STATE_LEVELS) {
      return toU32(MODE_LOST)
    }
    let packed: i32 = 0
    for (let i: i32 = STATE_LEVELS - 1; i >= 0; i--) {
      const open = i < levels ? elementAt(braces, i) : toI32(0)
      if (open > STATE_LEVELS) {
        return toU32(MODE_LOST)
      }
      packed = ((packed & 0x3ffff) << 3) | (open & 7)
    }
    const mode = this.mode === MODE_FIRST ? MODE_CODE : this.mode
    const flags = (this.isMember ? MEMBER_BIT : toI32(0)) | (this.isEnded ? 64 : 0)
    return toU32(flags | (packed << 7) | ((levels & 7) << 3) | (mode & 7))
  }

  /** Reads the next token, and answers whether there was one. */
  next(bytes: u8[]): boolean {
    const { lineEnd } = this
    if (this.mode === MODE_FIRST) {
      this.mode = MODE_CODE
      if (
        byteIn(bytes, this.at, lineEnd) === HASH &&
        byteIn(bytes, bufferPlus(this.at, 1), lineEnd) === BANG
      ) {
        return this.token(TokenKind.Comment, this.at, lineEnd)
      }
    }
    if (this.mode === MODE_CODE) {
      return this.code(bytes, skipBlanks(bytes, this.at, lineEnd))
    }
    const from = this.at
    if (from >= lineEnd) {
      return false
    }
    switch (this.mode) {
      case MODE_COMMENT:
        return this.comment(bytes, from, from)
      case MODE_DOUBLE:
        return this.text(bytes, from, from, DOUBLE_QUOTE)
      case MODE_SINGLE:
        return this.text(bytes, from, from, SINGLE_QUOTE)
      case MODE_TEMPLATE:
        return this.template(bytes, from, from)
      default:
        return this.token(TokenKind.Unknown, from, lineEnd)
    }
  }

  private token(kind: TokenKind, start: i32, end: i32): boolean {
    this.kind = kind
    this.start = start
    this.end = end
    this.at = end
    // A comment can stand between a dot and its member.
    if (kind !== TokenKind.Comment) {
      this.isMember = false
      this.before = BEFORE_OTHER
    }
    return true
  }

  // The rest of a block comment, whose token starts at `start`.
  private comment(bytes: u8[], start: i32, from: i32): boolean {
    const { lineEnd } = this
    this.mode = MODE_COMMENT
    let at: i32 = from
    while (at < lineEnd) {
      if (byteIn(bytes, at, lineEnd) === STAR && byteIn(bytes, bufferPlus(at, 1), lineEnd) === SLASH) {
        this.mode = MODE_CODE
        return this.token(TokenKind.Comment, start, bufferPlus(at, 2))
      }
      at += 1
    }
    return this.token(TokenKind.Comment, start, lineEnd)
  }

  // The rest of a string, whose token starts at `start`.
  private text(bytes: u8[], start: i32, from: i32, quote: i32): boolean {
    const { lineEnd } = this
    this.mode = MODE_CODE
    this.isEnded = true
    let at: i32 = from
    while (at < lineEnd) {
      const c = byteIn(bytes, at, lineEnd)
      at += 1
      if (c === quote) {
        return this.token(TokenKind.String, start, at)
      }
      if (c === BACKSLASH) {
        if (at >= lineEnd) {
          this.mode = quote === DOUBLE_QUOTE ? MODE_DOUBLE : MODE_SINGLE
        } else {
          at += 1
        }
      }
    }
    return this.token(TokenKind.String, start, lineEnd)
  }

  // The text of a template string up to its end or the next `${`.
  private template(bytes: u8[], start: i32, from: i32): boolean {
    const { lineEnd } = this
    this.mode = MODE_TEMPLATE
    let at: i32 = from
    while (at < lineEnd) {
      const c = byteIn(bytes, at, lineEnd)
      if (c === BACKTICK) {
        this.mode = MODE_CODE
        this.isEnded = true
        return this.token(TokenKind.Template, start, bufferPlus(at, 1))
      }
      if (c === DOLLAR && byteIn(bytes, bufferPlus(at, 1), lineEnd) === OPEN_BRACE) {
        return at > start ? this.token(TokenKind.Template, start, at) : this.enter(at)
      }
      at = bufferPlus(at, c === BACKSLASH ? 2 : 1)
    }
    return this.token(TokenKind.Template, start, lineEnd)
  }

  // A `${`, which is code until its brace closes.
  private enter(at: i32): boolean {
    const { braces, levels } = this
    if (levels >= LINE_LEVELS) {
      this.mode = MODE_LOST
      return this.token(TokenKind.Unknown, at, this.lineEnd)
    }
    putElement(braces, levels, 0)
    this.levels = bufferPlus(levels, 1)
    this.mode = MODE_CODE
    this.isEnded = false
    return this.token(TokenKind.Punctuation, at, bufferPlus(at, 2))
  }

  private code(bytes: u8[], at: i32): boolean {
    const { lineEnd } = this
    const c = byteIn(bytes, at, lineEnd)
    if (c < 0) {
      return false
    }
    const second = byteIn(bytes, bufferPlus(at, 1), lineEnd)
    if (c === SLASH && second === SLASH) {
      return this.token(TokenKind.Comment, at, lineEnd)
    }
    if (c === SLASH && second === STAR) {
      return this.comment(bytes, at, bufferPlus(at, 2))
    }
    if (isNameStart(c)) {
      return this.name(bytes, at)
    }
    if (c === BACKTICK) {
      return this.template(bytes, at, bufferPlus(at, 1))
    }
    if (c === DOUBLE_QUOTE || c === SINGLE_QUOTE) {
      return this.text(bytes, at, bufferPlus(at, 1), c)
    }
    if (isDigitCode(c) || (c === DOT && isDigitCode(second))) {
      this.isEnded = true
      return this.token(TokenKind.Number, at, skipNumber(bytes, at, lineEnd))
    }
    if (c === HASH) {
      this.isEnded = true
      return second === BANG
        ? this.token(TokenKind.Unknown, at, lineEnd)
        : this.token(TokenKind.Name, at, skipName(bytes, bufferPlus(at, 1), lineEnd))
    }
    return this.operator(bytes, at, c)
  }

  // Where the regular expression whose `/` is at a place ends, or -1 when its line does first.
  //
  // A line of `/` that start none would be read to its end from each, so what one of them
  // read is not read again. A later `/` steps over the same escapes. It can only differ in
  // whether it is in a `[`, and the next bracket makes that the same too. So it ends before
  // that bracket or not at all.
  private regExpEnd(bytes: u8[], from: i32): i32 {
    const { lineEnd } = this
    if (from < this.noneTo) {
      return -1
    }
    const isRead = from < this.readTo
    let isInClass = false
    let bracket: i32 = -1
    let at: i32 = bufferPlus(from, 1)
    while (at < lineEnd && !(isRead && bracket >= 0)) {
      const c = byteIn(bytes, at, lineEnd)
      if (c === CARRIAGE_RETURN) {
        break
      }
      if (c === SLASH && !isInClass) {
        return skipName(bytes, bufferPlus(at, 1), lineEnd)
      }
      if (c === BACKSLASH) {
        at = bufferPlus(at, 1)
      } else if (c === OPEN_BRACKET || c === CLOSE_BRACKET) {
        isInClass = c === OPEN_BRACKET
        bracket = bracket < 0 ? at : bracket
      }
      at = bufferPlus(at, 1)
    }
    this.noneTo = bracket < 0 ? at : bracket
    if (!isRead) {
      this.readTo = at
    }
    return -1
  }

  private operator(bytes: u8[], at: i32, c: i32): boolean {
    const { braces, levels, lineEnd } = this
    if (c === SLASH && !this.isEnded) {
      const end = this.regExpEnd(bytes, at)
      if (end >= 0) {
        this.isEnded = true
        return this.token(TokenKind.RegExp, at, end)
      }
    }
    const length = operatorLength(bytes, at, lineEnd)
    if (length === 0) {
      return this.token(TokenKind.Unknown, at, bufferPlus(at, 1))
    }
    const top = bufferMinus(levels, 1)
    if (levels > 0 && c === OPEN_BRACE) {
      putElement(braces, top, bufferPlus(elementAt(braces, top), 1))
    } else if (levels > 0 && c === CLOSE_BRACE) {
      const open = elementAt(braces, top)
      if (open === 0) {
        this.levels = top
        this.mode = MODE_TEMPLATE
        return this.token(TokenKind.Punctuation, at, bufferPlus(at, 1))
      }
      putElement(braces, top, bufferMinus(open, 1))
    }
    // `++`, `--` and a `!` alone leave it as it was, on whichever side of a name they are.
    const isStep =
      length === 2 && (c === PLUS || c === MINUS) && byteIn(bytes, bufferPlus(at, 1), lineEnd) === c
    if (!isStep && !(c === BANG && length === 1)) {
      this.isEnded = isCloser(c)
    }
    this.token(TokenKind.Punctuation, at, bufferPlus(at, length))
    this.isMember =
      (c === DOT && length === 1) ||
      (c === QUESTION && length === 2 && byteIn(bytes, bufferPlus(at, 1), lineEnd) === DOT)
    return true
  }

  private name(bytes: u8[], at: i32): boolean {
    const { lineEnd, isMember, before } = this
    const wasEnded = this.isEnded
    const end = skipName(bytes, at, lineEnd)
    const first = byteIn(bytes, at, lineEnd)
    const next = skipBlanks(bytes, end, lineEnd)
    const after = byteIn(bytes, next, lineEnd)
    this.isEnded = true
    if (isListed(bytes, at, end, keywordsFrom(first))) {
      const canBeName = isListed(bytes, at, end, SOFT)
      // The word after a `const` is the name that it declares.
      const isDeclared = before === BEFORE_DECLARED
      const second = byteIn(bytes, bufferPlus(next, 1), lineEnd)
      const isDivided = after === SLASH && second !== SLASH && second !== STAR
      // An `/=` or a `++` after the word changes a variable: no operand starts with two marks.
      const isOperator =
        wasEnded &&
        operatorLength(bytes, next, lineEnd) < 2 &&
        isListed(bytes, at, end, "in instanceof of as")
      if (
        !canBeName ||
        (!isDeclared && this.isKeyword(bytes, at, end, after, isDivided, isOperator, isMember, before))
      ) {
        // `options.default` ends an expression, as any other member does. A word that can be
        // a name does too: no expression of Nish starts with a `/`, so `await / 2` divides.
        this.isEnded =
          isMember || (canBeName ? !isOperator : isListed(bytes, at, end, "this true false null super"))
        this.token(TokenKind.Keyword, at, end)
        if (canBeName) {
          this.before = isListed(bytes, at, end, "await delete enum typeof yield")
            ? BEFORE_UNARY
            : BEFORE_SOFT
        } else if (!isMember && isListed(bytes, at, end, "const let")) {
          this.before = BEFORE_DECLARED
        }
        return true
      }
    }
    if (!isMember) {
      if (after !== OPEN_PAREN && isListed(bytes, at, end, typesFrom(first))) {
        return this.token(TokenKind.Type, at, end)
      }
      if (isCapital(first) && (bufferMinus(end, at) === 1 || this.hasSmall(bytes, at, end))) {
        return this.token(TokenKind.Type, at, end)
      }
    }
    this.token(after === OPEN_PAREN ? TokenKind.FunctionName : TokenKind.Name, at, end)
    if (!isMember && before !== BEFORE_DECLARED) {
      this.before = BEFORE_NAME
      this.nameStart = at
      this.nameEnd = end
    }
    return true
  }

  private hasSmall(bytes: u8[], start: i32, end: i32): boolean {
    for (let i: i32 = start; i < end; i++) {
      if (isSmall(byteIn(bytes, i, end))) {
        return true
      }
    }
    return false
  }

  // Whether the last token is a word that stands before a member and is no keyword of Nish.
  private isAfterModifier(bytes: u8[], before: i32): boolean {
    return (
      before === BEFORE_NAME && isListed(bytes, this.nameStart, this.nameEnd, "accessor get override set")
    )
  }

  // Whether a name starts at a place, and not an operator that is a word. In `type of = i32`
  // the `=` says that `of` is a name.
  private isBeforeName(bytes: u8[], at: i32): boolean {
    const { lineEnd } = this
    if (!isNameStart(byteIn(bytes, at, lineEnd))) {
      return false
    }
    const end = skipName(bytes, at, lineEnd)
    const after = byteIn(bytes, skipBlanks(bytes, end, lineEnd), lineEnd)
    return after === EQUALS || after === LESS || !isListed(bytes, at, end, "as in instanceof of satisfies")
  }

  // Whether a word that can be a name too is a keyword where it stands: `from`, `of` and
  // `type` are names most of all.
  private isKeyword(
    bytes: u8[],
    at: i32,
    end: i32,
    after: i32,
    isDivided: boolean,
    isOperator: boolean,
    isMember: boolean,
    before: i32
  ): boolean {
    if (
      isMember ||
      after === COLON ||
      after === COMMA ||
      after === EQUALS ||
      after === DOT ||
      after === CLOSE_PAREN ||
      after === SEMICOLON
    ) {
      return false
    }
    if (isListed(bytes, at, end, "from")) {
      return after === DOUBLE_QUOTE || after === SINGLE_QUOTE
    }
    if (isListed(bytes, at, end, "of as")) {
      // `typeof of` and `await as` read a variable, and `enum of` declares one. In
      // `await as i32` the variable is `await`.
      if (before === BEFORE_UNARY) {
        return (
          isListed(bytes, at, end, "as") && this.isBeforeName(bytes, skipBlanks(bytes, end, this.lineEnd))
        )
      }
      if (after === OPEN_BRACE) {
        return isOperator
      }
      // `static of(` and `static of?: i32` declare a member, and `readonly as i32` casts a
      // variable, so after such a word an operand has to follow.
      if (before === BEFORE_SOFT) {
        return isOperator && startsOperand(after)
      }
      const isAfterModifier = this.isAfterModifier(bytes, before)
      if (!isOperator || (before !== BEFORE_NONE && !isAfterModifier)) {
        return isOperator
      }
      // A loop declares its variable, so `get of (` with no `const` is a method.
      if (isAfterModifier && isListed(bytes, at, end, "of")) {
        return false
      }
      // `of(` and `get of<T>(` declare a method, where `a of (b)` has a space. No operand
      // starts with a `?`, and one with a `!` is nothing to loop over.
      const touching = byteIn(bytes, end, this.lineEnd)
      return (
        touching !== OPEN_PAREN &&
        touching !== LESS &&
        after !== QUESTION &&
        after !== BANG &&
        !(isDivided && before === BEFORE_NONE)
      )
    }
    // `type as Kind` and `type in kinds` read a variable.
    if (isListed(bytes, at, end, "type using")) {
      return (
        this.isBeforeName(bytes, skipBlanks(bytes, end, this.lineEnd)) ||
        (after === OPEN_BRACE && isListed(bytes, at, end, "type"))
      )
    }
    return isOperator || !isDivided
  }
}

/** The tokens of one line. */
export class LineTokens {
  /** How many there are. */
  count: i32 = 0
  /** Whether the line has more than `LINE_TOKENS`, and the ones after that are left out. */
  isCut: boolean = false
  private readonly starts: i32[] = new Array<i32>(8192)
  private readonly ends: i32[] = new Array<i32>(8192)
  private readonly kinds: TokenKind[] = new Array<TokenKind>(8192)
  private readonly lexer: LineLexer = new LineLexer()

  /**
   * Where a token starts.
   *
   * @param index The token, where the first is 0.
   * @returns The offset of its first byte, or 0 for a token the line does not have.
   */
  startOf(index: i32): i32 {
    return index < this.count ? elementAt(this.starts, index) : 0
  }

  /**
   * Where a token ends.
   *
   * @param index The token, where the first is 0.
   * @returns The offset after its last byte, or 0 for a token the line does not have.
   */
  endOf(index: i32): i32 {
    return index < this.count ? elementAt(this.ends, index) : 0
  }

  /**
   * What a token is.
   *
   * @param index The token, where the first is 0.
   * @returns Its kind, or `TokenKind.Unknown` for a token the line does not have.
   */
  kindOf(index: i32): TokenKind {
    const { kinds } = this
    return index >= 0 && index < this.count && index < toI32(kinds.length) ? kinds[index] : TokenKind.Unknown
  }

  /**
   * The token at a place, or the one that ends there when none starts there.
   *
   * @param offset A byte offset, counted as the tokens' are.
   * @returns The token, or -1 where there is none.
   */
  indexAt(offset: i32): i32 {
    const index = bufferMinus(this.startsBefore(bufferPlus(offset, 1)), 1)
    return this.startOf(index) <= offset && offset <= this.endOf(index) && index < this.count ? index : -1
  }

  /** @internal How many tokens start before a place. */
  startsBefore(offset: i32): i32 {
    let low: i32 = 0
    let high: i32 = this.count
    while (low < high) {
      const middle = bufferPlus(low, high) >> 1
      if (this.startOf(middle) < offset) {
        low = bufferPlus(middle, 1)
      } else {
        high = middle
      }
    }
    return low
  }

  /** @internal Reads a line, as `lexLine` says. */
  read(bytes: u8[], start: i32, end: i32, state: u32): u32 {
    const { lexer, starts, ends, kinds } = this
    let count: i32 = 0
    this.isCut = false
    lexer.begin(start, end, state)
    while (lexer.next(bytes)) {
      if (count < LINE_TOKENS) {
        putElement(starts, count, lexer.start)
        putElement(ends, count, lexer.end)
        if (count < toI32(kinds.length)) {
          kinds[count] = lexer.kind
        }
        count += 1
      } else {
        this.isCut = true
      }
    }
    this.count = count
    return lexer.state()
  }
}

/**
 * Splits one line into its tokens. White space is no token's.
 *
 * @param bytes UTF-8 text with the line in it, of at most `MAX_BYTES`.
 * @param start Where the line starts.
 * @param end Where it ends, before its line feed.
 * @param state What the line before answered, or `FIRST_STATE`.
 * @param out The tokens, with offsets into `bytes`.
 * @returns The state that the next line starts in.
 */
export const lexLine = (bytes: u8[], start: i32, end: i32, state: u32, out: LineTokens): u32 =>
  out.read(bytes, bufferClamp(start, 0, MAX_BYTES), bufferClamp(end, 0, MAX_BYTES), state)

// Moves the end of a column, from one place to another.
const moveTail = (column: i32[], from: i32, to: i32, count: i32): void => {
  if (from > to) {
    for (let i: i32 = 0; i < count; i++) {
      putElement(column, bufferPlus(to, i), elementAt(column, bufferPlus(from, i)))
    }
  } else if (from < to) {
    for (let i: i32 = count; i > 0; i--) {
      putElement(column, bufferPlus(to, i - 1), elementAt(column, bufferPlus(from, i - 1)))
    }
  }
}

// Where a line's count for a family of brackets is.
const columnAt = (line: i32, family: i32): i32 => bufferPlus(bufferPlus(line, line), bufferPlus(line, family))

/** The state of every line of a text, kept right as the text is edited. */
export class Highlighter {
  /** How many lines it has lexed since it was made, to measure what an edit cost. */
  linesRead: i32 = 0
  // The states up to this line's are right.
  private ready: i32 = 0
  private readonly lexer: LineLexer = new LineLexer()
  // The line that is being read or compared.
  private readonly line: u8[] = new Array<u8>(1048576)
  // The text that it read last.
  private readonly old: u8[] = new Array<u8>(1048576)
  private oldLength: i32 = 0
  private oldLines: i32 = 0
  // The state that each line starts in, and after the last the one that the text ends in.
  // A state with `FOLLOWS_BIT` is what lexing the line before it answered, from the state
  // that has. So it is right when that one is, and so are that line's brackets below.
  private readonly states: i32[] = new Array<i32>(50001)
  // For each line and family of brackets, how many it opens and leaves open, and how many
  // it closes that an earlier line opened. A search for a partner steps over a line by these.
  private readonly opens: i32[] = new Array<i32>(150000)
  private readonly closes: i32[] = new Array<i32>(150000)
  // The same two for the part of a line that `openIn` read last.
  private opened: i32 = 0
  private closed: i32 = 0

  /**
   * Reads what changed in a text since the last call. Call it after an edit, and in each
   * frame until it answers true.
   *
   * @param buffer The text. It can be another one than the last time.
   * @param first The first line in view, where the first of the text is 0.
   * @param last The last line in view.
   * @returns Whether every line's state is right. Until then a line in view that no edit
   *   changed keeps the state it had, and one that was never read starts as plain code.
   */
  update(buffer: TextBuffer, first: i32, last: i32): boolean {
    this.compare(buffer)
    const count = buffer.lineCount()
    if (this.ready >= count) {
      return true
    }
    let budget: i32 = UPDATE_LINES
    // Half of the work at most goes to the view, so that the rest always gets on.
    const from = bufferClamp(first, 0, bufferMinus(count, 1))
    if (from > this.ready) {
      const to = bufferClamp(last, from, bufferClamp(bufferPlus(from, 999), 0, bufferMinus(count, 1)))
      budget = bufferMinus(budget, this.readView(buffer, from, to))
    }
    while (this.ready < count) {
      const { ready } = this
      if (!this.follows(bufferPlus(ready, 1))) {
        if (budget <= 0) {
          return false
        }
        this.readLine(buffer, ready)
        budget -= 1
      }
      this.ready = bufferPlus(ready, 1)
    }
    return true
  }

  /**
   * The tokens of a line, from the state that the last `update` left.
   *
   * @param buffer The text that `update` read.
   * @param line The line, where the first is 0. One the text does not have is empty.
   * @param out The tokens, with offsets from the start of the line.
   */
  tokens(buffer: TextBuffer, line: i32, out: LineTokens): void {
    const bytes = this.line
    const length = buffer.lineInto(line, bytes)
    lexLine(bytes, 0, length, this.stateOf(line), out)
  }

  /**
   * The state that a line starts in.
   *
   * @param line The line, where the first is 0.
   * @returns What `lexLine` takes.
   */
  stateOf(line: i32): u32 {
    return line <= 0 ? FIRST_STATE : toU32(elementAt(this.states, line) & STATE_BITS)
  }

  /** @internal Whether a line starts in a comment, or in a string with one quote or two. */
  isInText(line: i32): boolean {
    const mode = this.stateOf(line) & 7
    return mode >= toU32(MODE_COMMENT) && mode <= toU32(MODE_SINGLE)
  }

  /** @internal Whether a line starts in the text of a template string. */
  isInTemplate(line: i32): boolean {
    return (this.stateOf(line) & 7) === toU32(MODE_TEMPLATE)
  }

  /**
   * The bracket that closes or opens another. Brackets of the other two families between
   * them do not matter, so a text that does not parse still has partners.
   *
   * @param buffer The text that `update` read.
   * @param offset Where the bracket is. The dollar of a `${` counts as its brace.
   * @returns The other bracket's offset, which for a `${` is its dollar's. It is -1 where
   *   there is no bracket or no partner, and while `update` has not read the lines between.
   */
  partnerOf(buffer: TextBuffer, offset: i32): i32 {
    const { lexer } = this
    const bytes = this.line
    const line = buffer.lineOf(offset)
    const from = buffer.lineStart(line)
    this.open(buffer, line)
    while (lexer.next(bytes)) {
      const start = bufferPlus(from, lexer.start)
      const end = bufferPlus(from, lexer.end)
      if (offset >= start && offset < end) {
        const c = byteIn(bytes, lexer.start, lexer.end)
        const family = bracketFamily(c)
        if (lexer.kind !== TokenKind.Punctuation || family === NO_BRACKET) {
          return -1
        }
        return isCloser(c) ? this.openerBefore(buffer, start, family) : this.closerAfter(buffer, end, family)
      }
    }
    return -1
  }

  /** @internal The nearest bracket of a family before a place that is not closed there, or -1. */
  openerBefore(buffer: TextBuffer, offset: i32, family: i32): i32 {
    const { opens, closes, ready } = this
    let line: i32 = buffer.lineOf(offset)
    if (line >= ready && ready < buffer.lineCount()) {
      return -1
    }
    let before: i32 = bufferMinus(offset, buffer.lineStart(line))
    this.openIn(buffer, line, before, family, 0)
    let open: i32 = this.opened
    let closed: i32 = this.closed
    // How many brackets that are closed between a line and the place are still to be opened.
    let skipped: i32 = 0
    while (open <= skipped) {
      if (line <= 0) {
        return -1
      }
      skipped = bufferPlus(bufferMinus(skipped, open), closed)
      line -= 1
      before = MAX_BYTES
      open = elementAt(opens, columnAt(line, family))
      closed = elementAt(closes, columnAt(line, family))
    }
    const found = this.openIn(buffer, line, before, family, bufferMinus(open, skipped))
    return found < 0 ? toI32(-1) : bufferPlus(buffer.lineStart(line), found)
  }

  /** @internal The nearest bracket of a family from a place on that closes one before it, or -1. */
  closerAfter(buffer: TextBuffer, offset: i32, family: i32): i32 {
    const { opens, closes, ready, lexer } = this
    const count = buffer.lineCount()
    let line: i32 = buffer.lineOf(offset)
    let from: i32 = bufferMinus(offset, buffer.lineStart(line))
    // How many brackets are open, with the one that the closer is for.
    let level: i32 = 1
    while (line < count && (line < ready || ready >= count)) {
      const at = columnAt(line, family)
      if (from > 0 || elementAt(closes, at) >= level) {
        this.open(buffer, line)
        while (lexer.next(this.line)) {
          const step = lexer.start >= from ? this.step(family) : toI32(0)
          if (step < 0 && level <= 1) {
            return bufferPlus(buffer.lineStart(line), lexer.start)
          }
          level = step < 0 ? bufferMinus(level, 1) : bufferPlus(level, step)
        }
      } else {
        level = bufferPlus(bufferMinus(level, elementAt(closes, at)), elementAt(opens, at))
      }
      from = 0
      line += 1
    }
    return -1
  }

  // Starts the lexer at a line.
  private open(buffer: TextBuffer, line: i32): void {
    const length = buffer.lineInto(line, this.line)
    this.lexer.begin(0, length, this.stateOf(line))
  }

  // Whether the token just read opens a bracket of a family, 1, or closes one, -1.
  private step(family: i32): i32 {
    const { lexer } = this
    const c = byteIn(this.line, lexer.start, lexer.end)
    if (lexer.kind !== TokenKind.Punctuation || bracketFamily(c) !== family) {
      return 0
    }
    return isCloser(c) ? -1 : 1
  }

  // Counts the brackets of a family that a line has before a place and leaves open, and the
  // ones that close what an earlier line opened. Answers the last bracket that took the open
  // ones to a number, or -1.
  private openIn(buffer: TextBuffer, line: i32, before: i32, family: i32, wanted: i32): i32 {
    const { lexer } = this
    let open: i32 = 0
    let closed: i32 = 0
    let found: i32 = -1
    this.open(buffer, line)
    while (lexer.next(this.line) && lexer.start < before) {
      const step = this.step(family)
      if (step > 0) {
        open = bufferPlus(open, 1)
        if (open === wanted) {
          found = lexer.start
        }
      } else if (step < 0) {
        closed = open > 0 ? closed : bufferPlus(closed, 1)
        open = bufferMinus(open, 1)
      }
    }
    this.opened = open
    this.closed = closed
    return found
  }

  // Whether the state of a line follows from the line before.
  private follows(line: i32): boolean {
    return (elementAt(this.states, line) & FOLLOWS_BIT) !== 0
  }

  // Lexes a line, and gives the next one the state that follows.
  private readLine(buffer: TextBuffer, line: i32): void {
    const { states } = this
    const next = bufferPlus(line, 1)
    const following = this.lex(buffer, line)
    if ((elementAt(states, next) & STATE_BITS) !== following) {
      // What the line after it has followed from the old state.
      this.unlink(bufferPlus(next, 1))
    }
    putElement(states, next, following | FOLLOWS_BIT)
  }

  // Says that the state of a line may not follow from the line before.
  private unlink(line: i32): void {
    const { states } = this
    putElement(states, line, elementAt(states, line) & STATE_BITS)
  }

  // Lexes the lines in view whose states do not follow from each other, and answers how
  // many. The first keeps the state it had, or has nothing open where it had none.
  private readView(buffer: TextBuffer, from: i32, to: i32): i32 {
    let read: i32 = 0
    if (!this.follows(from) && !this.follows(bufferPlus(from, 1))) {
      putElement(this.states, from, MODE_CODE)
    }
    for (let line: i32 = from; line < to; line++) {
      if (!this.follows(bufferPlus(line, 1))) {
        this.readLine(buffer, line)
        read = bufferPlus(read, 1)
      }
    }
    return read
  }

  // Lexes one line and records its brackets. Answers the state of the next.
  private lex(buffer: TextBuffer, line: i32): i32 {
    const { lexer, opens, closes } = this
    for (let family: i32 = 0; family < NO_BRACKET; family++) {
      putElement(opens, columnAt(line, family), 0)
      putElement(closes, columnAt(line, family), 0)
    }
    this.open(buffer, line)
    while (lexer.next(this.line)) {
      const c = lexer.kind === TokenKind.Punctuation ? byteIn(this.line, lexer.start, lexer.end) : toI32(0)
      const family = bracketFamily(c)
      if (family !== NO_BRACKET) {
        const at = columnAt(line, family)
        const open = elementAt(opens, at)
        if (!isCloser(c)) {
          putElement(opens, at, bufferPlus(open, 1))
        } else if (open > 0) {
          putElement(opens, at, open - 1)
        } else {
          putElement(closes, at, bufferPlus(elementAt(closes, at), 1))
        }
      }
    }
    const read = this.linesRead
    this.linesRead = read >= 0 && read < 0x3fffffff ? read + 1 : 0
    return toI32(lexer.state() & toU32(STATE_BITS))
  }

  // Whether a line and its break are what the old text has at a place.
  private isKept(buffer: TextBuffer, line: i32, count: i32, at: i32): boolean {
    const { old, oldLength } = this
    const bytes = this.line
    const from = buffer.lineStart(line)
    const length = buffer.lineInto(line, bytes)
    const isLast = bufferPlus(line, 1) >= count
    const whole = bufferMinus(isLast ? buffer.length() : buffer.lineStart(bufferPlus(line, 1)), from)
    if (bufferPlus(at, whole) > oldLength || (isLast && bufferPlus(at, whole) !== oldLength)) {
      return false
    }
    if (!equalBytes(bytes, 0, old, at, length)) {
      return false
    }
    for (let i: i32 = length; i < whole; i++) {
      if (buffer.byteAt(bufferPlus(from, i)) !== byteIn(old, bufferPlus(at, i), oldLength)) {
        return false
      }
    }
    return true
  }

  // Finds the lines that an edit changed, and makes room for their states.
  private compare(buffer: TextBuffer): void {
    const { old, states, opens, closes, oldLength, oldLines } = this
    const count = buffer.lineCount()
    const length = buffer.length()
    const fewer = Math.min(count, oldLines)
    let first: i32 = 0
    while (first < fewer && this.isKept(buffer, first, count, buffer.lineStart(first))) {
      first += 1
    }
    if (first >= count && count === oldLines) {
      return
    }
    // The lines after the change, which are as far from the end of the text as they were.
    let kept: i32 = 0
    while (kept < bufferMinus(fewer, first)) {
      const line = bufferMinus(count, bufferPlus(kept, 1))
      const at = bufferMinus(oldLength, bufferMinus(length, buffer.lineStart(line)))
      const isLineStart = at > 0 && byteIn(old, at - 1, oldLength) === 10
      if (!isLineStart || !this.isKept(buffer, line, count, at)) {
        break
      }
      kept += 1
    }
    const end = bufferMinus(count, kept)
    const oldEnd = bufferMinus(oldLines, kept)
    // The first line that changed starts as it did, though the lines after it may take its place.
    const start = elementAt(states, first)
    moveTail(states, oldEnd, end, bufferPlus(kept, 1))
    putElement(states, first, start)
    moveTail(opens, columnAt(oldEnd, 0), columnAt(end, 0), columnAt(kept, 0))
    moveTail(closes, columnAt(oldEnd, 0), columnAt(end, 0), columnAt(kept, 0))
    // The state after the first line that changed is one of these, even where it is the only one.
    const past = bufferPlus(Math.max(end, bufferPlus(first, 1)), 1)
    for (let line: i32 = bufferPlus(first, 1); line < past; line++) {
      this.unlink(line)
    }
    this.ready = Math.min(this.ready, first)
    this.keep(buffer, first, count)
  }

  // Takes the text from a line on, to compare the next one with.
  private keep(buffer: TextBuffer, first: i32, count: i32): void {
    const { old } = this
    const bytes = this.line
    const length = buffer.length()
    for (let line: i32 = first; line < count; line++) {
      const from = buffer.lineStart(line)
      const size = buffer.lineInto(line, bytes)
      const next = bufferPlus(line, 1) < count ? buffer.lineStart(bufferPlus(line, 1)) : length
      tryCopyBytes(old, from, bytes, 0, size)
      for (let at: i32 = bufferPlus(from, size); at < next; at++) {
        if (at >= 0 && at < toI32(old.length)) {
          old[at] = toU8(buffer.byteAt(at) & 0xff)
        }
      }
    }
    this.oldLength = length
    this.oldLines = count
  }
}

/**
 * @internal Goes from token to token in a text, over the line ends. A line with more tokens
 * than `LINE_TOKENS` ends the walk, because the ones after those are not known.
 */
export class TokenWalk {
  /** What the token it is at is. */
  kind: TokenKind = TokenKind.Unknown
  /** Where that starts in the text. */
  start: i32 = 0
  /** Where it ends. */
  end: i32 = 0
  /** The line it is on. */
  line: i32 = 0
  private readonly buffer: TextBuffer
  private readonly highlighter: Highlighter
  private readonly tokens: LineTokens = new LineTokens()
  // How many tokens of the line come up to the one it is at, with that one.
  private at: i32 = 0

  constructor(buffer: TextBuffer, highlighter: Highlighter) {
    this.buffer = buffer
    this.highlighter = highlighter
  }

  /** Goes to the last token that starts before a place. Answers whether there is one. */
  before(offset: i32): boolean {
    const { buffer, tokens } = this
    this.open(buffer.lineOf(offset))
    this.at = bufferPlus(tokens.startsBefore(bufferMinus(offset, buffer.lineStart(this.line))), 1)
    return this.previous()
  }

  /** Goes to the first token that ends after a place. Answers whether there is one. */
  after(offset: i32): boolean {
    const { buffer, tokens } = this
    this.open(buffer.lineOf(offset))
    const place = bufferMinus(offset, buffer.lineStart(this.line))
    const started = tokens.startsBefore(bufferPlus(place, 1))
    this.at = tokens.endOf(bufferMinus(started, 1)) > place ? bufferMinus(started, 1) : started
    return this.next()
  }

  /** Goes to the next token. Answers whether there is one. */
  next(): boolean {
    const { buffer, tokens } = this
    while (this.at >= tokens.count) {
      if (tokens.isCut || bufferPlus(this.line, 1) >= buffer.lineCount()) {
        return false
      }
      this.open(bufferPlus(this.line, 1))
    }
    this.take(bufferPlus(this.at, 1))
    return true
  }

  /**
   * Goes to the token before. Answers whether there is one, which it does not know past a
   * line that was cut short, so it reads none of such a line.
   */
  previous(): boolean {
    const { tokens } = this
    while (this.at <= 1) {
      if (this.line <= 0) {
        return false
      }
      this.open(bufferMinus(this.line, 1))
      if (tokens.isCut) {
        return false
      }
      this.at = bufferPlus(tokens.count, 1)
    }
    this.take(bufferMinus(this.at, 1))
    return true
  }

  private open(line: i32): void {
    this.line = line
    this.at = 0
    this.highlighter.tokens(this.buffer, line, this.tokens)
  }

  private take(at: i32): void {
    const { tokens } = this
    const from = this.buffer.lineStart(this.line)
    const index = bufferMinus(at, 1)
    this.at = at
    this.kind = tokens.kindOf(index)
    this.start = bufferPlus(from, tokens.startOf(index))
    this.end = bufferPlus(from, tokens.endOf(index))
  }
}
