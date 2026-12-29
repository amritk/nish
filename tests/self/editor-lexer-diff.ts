// `editor-lexer-diff <file>...`: whether the editor colours a program as the compiler
// reads it. It runs `src/syntax/lexer.ts` and `std/ui/editor/tokens.ts` over each file and
// prints the first token of the file whose start, end or kind differs. Where the two
// places it prints are the same, the kind does. The `selfhost`
// section gives it every program of `tests/cases/`, `std/` and `src/`.
//
// The two are made for different work, so these differences are allowed and no others:
//
//   - The compiler has no comments, so the editor's are left out.
//   - The editor reads a line at a time, so a string or template over several lines is
//     several tokens. Together they have to cover the compiler's token, line breaks aside.
//   - A `${` and its `}` are tokens of their own in the editor.
//   - The editor has keywords that are names to the compiler, such as `type`: `SOFT_WORDS`.
//     A name of any other kind has to look like that kind: see `isNameKind`.
//   - The compiler's lexer reads a regular expression only when its parser asks for one.
//   - The compiler splits a literal with a mistake in it, and the editor colours it whole.
//
// The two lines before the last name the files that use the last two, and the suite pins the
// names: a division coloured as a regular expression would add one.

import { FIRST_STATE, LineTokens, lexLine, TokenKind } from "../../std/ui/editor/tokens"
import { Lexer } from "../../src/syntax/lexer"
import {
  TOK_BIGINT,
  TOK_END,
  TOK_ERROR,
  TOK_FUNCTION,
  TOK_IDENT,
  TOK_NUMBER,
  TOK_PRIVATE_IDENT,
  TOK_SLASH,
  TOK_SLASH_ASSIGN,
  TOK_STRING,
  TOK_SUPER,
  TOK_TEMPLATE,
  TOK_TEMPLATE_HEAD,
  TOK_TEMPLATE_MIDDLE,
  TOK_TEMPLATE_TAIL,
  tokenName,
} from "../../src/syntax/tokens"

/** The editor's tokens of a whole file, less its comments. */
class Colours {
  kinds: TokenKind[] = []
  starts: i32[] = []
  ends: i32[] = []

  /** Where a token is, for a message. An enum's member has no name when a program runs. */
  place(at: i32): string {
    return at < this.starts.length ? `${this.starts[at]}-${this.ends[at]}` : "nothing"
  }

  read(source: string, line: LineTokens): void {
    const bytes: u8[] = []
    for (let i: i32 = 0; i < source.length; i++) {
      bytes.push(toU8(source.charCodeAt(i)))
    }
    let state: u32 = FIRST_STATE
    let start: i32 = 0
    while (start <= bytes.length) {
      let end: i32 = start
      while (end < bytes.length && bytes[end] !== 10) {
        end += 1
      }
      state = lexLine(bytes, start, end, state, line)
      for (let i: i32 = 0; i < line.count; i++) {
        if (line.kindOf(i) !== TokenKind.Comment) {
          this.kinds.push(line.kindOf(i))
          this.starts.push(line.startOf(i))
          this.ends.push(line.endOf(i))
        }
      }
      start = end + 1
    }
  }
}

/** What the comparison of one file came to. */
class Outcome {
  problem: string = ""
  count: i32 = 0
  hasRegExp: boolean = false
  hasMistake: boolean = false
}

const isBreaks = (source: string, from: i32, to: i32): boolean => {
  for (let i = from; i < to; i++) {
    if (source.charCodeAt(i) !== 10) {
      return false
    }
  }
  return true
}

// The words that are names to the compiler's lexer and can be keywords in the editor.
const SOFT_WORDS: string =
  " as abstract async await catch declare delete enum finally from in instanceof of private protected public readonly static try type typeof using var yield "

// The names that are types in the editor without a capital.
const TYPE_WORDS: string =
  " any bigint boolean f32 f64 i16 i32 i64 i8 never number object string symbol u16 u32 u64 u8 undefined unknown void "

const isCapital = (c: i32): boolean => c >= 65 && c <= 90

const hasSmall = (word: string): boolean => {
  for (let i: i32 = 0; i < word.length; i++) {
    if (word.charCodeAt(i) >= 97 && word.charCodeAt(i) <= 122) {
      return true
    }
  }
  return false
}

// Whether the editor can give a name of the compiler's this kind.
const isNameKind = (source: string, start: i32, end: i32, ours: TokenKind): boolean => {
  const word = source.slice(start, end)
  if (ours === TokenKind.Keyword) {
    return SOFT_WORDS.includes(` ${word} `)
  }
  if (ours === TokenKind.Type) {
    const isNamed = isCapital(toI32(source.charCodeAt(start)))
    return TYPE_WORDS.includes(` ${word} `) || (isNamed && (end - start === 1 || hasSmall(word)))
  }
  let after = end
  while (after < source.length && (source.charCodeAt(after) === 32 || source.charCodeAt(after) === 9)) {
    after += 1
  }
  const isCalled = after < source.length && source.charCodeAt(after) === 40
  return ours === (isCalled ? TokenKind.FunctionName : TokenKind.Name)
}

// Whether a token of the editor's is a line of a template string of the compiler's, or the
// `${` or the `}` at an end of it.
const isInTemplate = (kind: i32, start: i32, end: i32, ours: TokenKind, from: i32, to: i32): boolean => {
  const isOpened = kind === TOK_TEMPLATE_HEAD || kind === TOK_TEMPLATE_MIDDLE
  const isClosed = kind === TOK_TEMPLATE_MIDDLE || kind === TOK_TEMPLATE_TAIL
  if (ours === TokenKind.Template) {
    return from >= (isClosed ? start + 1 : start) && to <= (isOpened ? end - 2 : end)
  }
  const isOpener = isOpened && from === end - 2 && to === end
  const isCloser = isClosed && from === start && to === start + 1
  return ours === TokenKind.Punctuation && (isOpener || isCloser)
}

// Whether a kind of the editor's is right for one of the compiler's that is one token there.
const isSame = (kind: i32, ours: TokenKind): boolean => {
  if (kind === TOK_PRIVATE_IDENT) {
    return ours === TokenKind.Name
  }
  if (kind === TOK_NUMBER || kind === TOK_BIGINT) {
    return ours === TokenKind.Number
  }
  if (kind >= TOK_FUNCTION && kind <= TOK_SUPER) {
    return ours === TokenKind.Keyword
  }
  return ours === (kind === TOK_ERROR ? TokenKind.Unknown : TokenKind.Punctuation)
}

const describe = (lexer: Lexer, start: i32, end: i32, found: string): string =>
  `${tokenName(lexer.kind)} ${start}-${end}, and the editor has ${found}`

const compare = (source: string, line: LineTokens): Outcome => {
  const ours = new Colours()
  ours.read(source, line)
  const { kinds, starts, ends } = ours
  const out = new Outcome()
  const lexer = new Lexer(source)
  let at: i32 = 0
  lexer.next()
  while (lexer.kind !== TOK_END) {
    const { kind, start, end } = lexer
    if (at >= kinds.length || starts[at] !== start) {
      out.problem = describe(lexer, start, end, ours.place(at))
      return out
    }
    if ((kind === TOK_SLASH || kind === TOK_SLASH_ASSIGN) && kinds[at] === TokenKind.RegExp) {
      out.hasRegExp = true
      if (lexer.scanRegex(start) !== ends[at]) {
        out.problem = describe(lexer, start, end, ours.place(at))
        return out
      }
    } else if (kind === TOK_ERROR && kinds[at] !== TokenKind.Unknown) {
      // It reads on inside the literal, so go on after the editor's token.
      out.hasMistake = true
      const past = ends[at]
      lexer.next()
      while (lexer.kind !== TOK_END && lexer.start < past) {
        lexer.next()
      }
      at += 1
      continue
    } else if (kind === TOK_STRING || (kind >= TOK_TEMPLATE && kind <= TOK_TEMPLATE_TAIL)) {
      let reached = start
      while (at < kinds.length && ends[at] <= end && isBreaks(source, reached, starts[at])) {
        const isPart =
          kind === TOK_STRING
            ? kinds[at] === TokenKind.String
            : isInTemplate(kind, start, end, kinds[at], starts[at], ends[at])
        if (!isPart) {
          break
        }
        reached = ends[at]
        at += 1
      }
      if (!isBreaks(source, reached, end)) {
        out.problem = describe(lexer, start, end, ours.place(at))
        return out
      }
      at -= 1
    } else if (
      ends[at] !== end ||
      !(kind === TOK_IDENT ? isNameKind(source, start, end, kinds[at]) : isSame(kind, kinds[at]))
    ) {
      out.problem = describe(lexer, start, end, ours.place(at))
      return out
    }
    out.count += 1
    at += 1
    lexer.next()
  }
  if (at < kinds.length) {
    out.problem = `the end, and the editor has ${ours.place(at)}`
  }
  return out
}

export const main = (): number => {
  let problems = 0
  let tokens = 0
  const line = new LineTokens()
  const regExps: string[] = []
  const mistakes: string[] = []
  for (let i = 1; i < process.argv.length; i++) {
    const path = process.argv[i]
    const read = readFileSync(path)
    if (read.isErr()) {
      console.error(`${path}: cannot be read`)
      return 2
    }
    const outcome = compare(read.value, line)
    tokens += outcome.count
    if (outcome.problem !== "") {
      console.log(`${path}: ${outcome.problem}`)
      problems += 1
    }
    if (outcome.hasRegExp) {
      regExps.push(path)
    }
    if (outcome.hasMistake) {
      mistakes.push(path)
    }
  }
  console.log(`regular expressions: ${regExps.join(" ")}`)
  console.log(`mistakes: ${mistakes.join(" ")}`)
  console.log(`${process.argv.length - 1} files, ${tokens} tokens, ${problems} differ`)
  return problems > 0 ? 1 : 0
}
