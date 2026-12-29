// nish/ui/editor/tokens: an edit costs the lines it changed, and leaves what a full read would.
import { Suite } from 'nish/testing'
import { makeBuffer, Selection, TextBuffer } from 'nish/ui/editor/buffer'
import {
  FIRST_STATE,
  Highlighter,
  LINE_TOKENS,
  LineTokens,
  lexLine,
  TokenKind,
  TokenWalk,
  UPDATE_LINES,
} from 'nish/ui/editor/tokens'

const EDITS: i32 = 4000

class Rng {
  state: u32 = 40961

  below(limit: i32): i32 {
    this.state = this.state * 1664525 + 1013904223
    return limit > 0 ? toI32((this.state >>> 8) % toU32(limit)) : 0
  }
}

const opened = (t: Suite, text: string): TextBuffer => {
  const made = makeBuffer(text)
  if (made.isErr()) {
    t.ok('a text opens', false)
    return new TextBuffer()
  }
  return made.value
}

const linesOf = (line: string, count: i32): string => {
  const lines: string[] = []
  for (let i: i32 = 0; i < count; i++) {
    lines.push(line)
  }
  return lines.join('\n')
}

const pieceOf = (pick: i32): string => {
  switch (pick) {
    case 0:
      return '/*'
    case 1:
      return '*/'
    case 2:
      return '`'
    case 3:
      return '${'
    case 4:
      return '}'
    case 5:
      return '{'
    case 6:
      return '('
    case 7:
      return ')'
    case 8:
      return "'\\\n"
    case 9:
      return '//'
    case 10:
      return ' é '
    case 11:
      return '[1]\r\n'
    case 12:
    case 13:
    case 14:
      return '\n'
    case 15:
      return '/'
    case 16:
    case 17:
    case 18:
      return ''
    default:
      return 'ab '
  }
}

// A text read from its first line each time, to hold the other one to.
class Whole {
  readonly line: u8[] = new Array<u8>(4096)
  readonly tokens: LineTokens = new LineTokens()
  readonly states: i32[] = new Array<i32>(20000)
  // The states of the text before the last edit.
  readonly before: i32[] = new Array<i32>(20000)
  // The partner of the bracket at each offset, or -1, and -2 where there is no bracket.
  readonly partners: i32[] = new Array<i32>(100000)
  readonly stack: i32[] = new Array<i32>(30000)
  readonly depths: i32[] = [0, 0, 0]

  read(buffer: TextBuffer): void {
    const { line, tokens, states, before, partners, depths } = this
    for (let i: i32 = 0; i < toI32(states.length) && i < toI32(before.length); i++) {
      before[i] = states[i]
    }
    partners.fill(-2)
    depths.fill(0)
    let state: u32 = FIRST_STATE
    for (let i: i32 = 0; i < buffer.lineCount() && i < toI32(states.length); i++) {
      states[i] = toI32(state)
      const length = buffer.lineInto(i, line)
      state = lexLine(line, 0, length, state, tokens)
      for (let j: i32 = 0; j < tokens.count; j++) {
        if (tokens.kindOf(j) === TokenKind.Punctuation) {
          this.bracket(toI32(line[tokens.startOf(j)]), buffer.lineStart(i) + tokens.startOf(j))
        }
      }
    }
  }

  private bracket(c: i32, at: i32): void {
    const { partners, stack, depths } = this
    // The place of a bracket in its family, 0 for one that opens and 1 for one that closes.
    let family: i32 = 0
    let side: i32 = 0
    if (c === 40 || c === 41) {
      side = c - 40
    } else if (c === 91 || c === 93) {
      family = 1
      side = c === 93 ? 1 : 0
    } else if (c === 123 || c === 125 || c === 36) {
      family = 2
      side = c === 125 ? 1 : 0
    } else {
      return
    }
    partners[at] = -1
    if (side === 0) {
      stack[family * 10000 + depths[family]] = at
      depths[family] += 1
    } else if (depths[family] > 0) {
      depths[family] -= 1
      const open = stack[family * 10000 + depths[family]]
      partners[at] = open
      partners[open] = at
    }
  }

  // How many lines an edit can cost: from the first it changed until a line after the last
  // one starts in the state it had.
  cost(first: i32, last: i32, moved: i32, count: i32): i32 {
    let at: i32 = last + 1
    while (at < count && this.states[at] !== this.before[at - moved]) {
      at += 1
    }
    return at - first
  }
}

const isSame = (buffer: TextBuffer, highlighter: Highlighter, whole: Whole): boolean => {
  for (let i: i32 = 0; i < buffer.lineCount(); i++) {
    if (toI32(highlighter.stateOf(i)) !== whole.states[i]) {
      return false
    }
  }
  return true
}

const arePartners = (buffer: TextBuffer, highlighter: Highlighter, whole: Whole, at: i32): boolean => {
  const wanted = whole.partners[at]
  const partner = highlighter.partnerOf(buffer, at)
  // The `{` of a `${` is no token of its own, and has the partner of the `$`.
  if (wanted === -2 && at > 0 && buffer.byteAt(at) === 123 && buffer.byteAt(at - 1) === 36) {
    return partner === (whole.partners[at - 1] < 0 ? -1 : whole.partners[at - 1])
  }
  return partner === (wanted < 0 ? -1 : wanted)
}

const checkRandom = (t: Suite): void => {
  const rng = new Rng()
  const buffer = opened(t, `#!a\n${linesOf('a = `b$' + '{(1)}`', 60)}`)
  const highlighter = new Highlighter()
  const whole = new Whole()
  whole.read(buffer)
  let isRead = highlighter.update(buffer, 0, 10)
  let isRight = isSame(buffer, highlighter, whole)
  let isCheap = true
  let isPaired = true
  let isFree = true
  let read: i32 = 0
  let lines: i32 = 0
  for (let i: i32 = 0; i < EDITS; i++) {
    const length = buffer.length()
    const from = buffer.boundary(rng.below(length + 1))
    const to = buffer.boundary(from + rng.below(length > 1200 ? 9 : 3))
    const piece = pieceOf(rng.below(24))
    const count = buffer.lineCount()
    const first = buffer.lineOf(from)
    isRead = isRead && buffer.replace(from, to, piece).isOk()
    whole.read(buffer)
    const start = highlighter.linesRead
    const marked = Arena.mark()
    isRead = highlighter.update(buffer, 0, 10) && isRead
    isFree = isFree && Arena.mark() === marked
    const cost = highlighter.linesRead - start
    const last = buffer.lineOf(from + toI32(piece.length))
    isCheap = isCheap && cost <= whole.cost(first, last, buffer.lineCount() - count, buffer.lineCount())
    isRight = isRight && isSame(buffer, highlighter, whole)
    for (let at: i32 = i % 7; at < buffer.length(); at += 7) {
      isPaired = isPaired && arePartners(buffer, highlighter, whole, at)
    }
    read += cost
    lines += buffer.lineCount()
  }
  t.ok('each edit is read in one call', isRead)
  t.ok('each leaves the states of a full read', isRight)
  t.ok('each reads no line after the state is what it was', isCheap)
  t.ok('each leaves the partners of a full read', isPaired)
  t.ok('none allocates', isFree)
  t.ok(`all read less than a third of ${lines} lines`, read < toI32(lines / 3))
}

// The lines that an edit costs, or -1 when one call does not finish.
const costOf = (
  buffer: TextBuffer,
  highlighter: Highlighter,
  from: i32,
  to: i32,
  text: string
): i32 => {
  const start = highlighter.linesRead
  if (buffer.replace(from, to, text).isErr() || !highlighter.update(buffer, 0, 40)) {
    return -1
  }
  return highlighter.linesRead - start
}

const checkCosts = (t: Suite): void => {
  const buffer = opened(t, linesOf('a = (1)', 1000))
  const highlighter = new Highlighter()
  t.ok('a thousand lines are read at once', highlighter.update(buffer, 0, 40))
  t.eqI32('each once', highlighter.linesRead, 1000)
  t.ok('and no more when nothing changed', highlighter.update(buffer, 500, 540))
  t.eqI32('at all', highlighter.linesRead, 1000)
  t.eqI32('a letter costs its line', costOf(buffer, highlighter, 80, 80, 'b'), 1)
  t.eqI32('a letter taken away too', costOf(buffer, highlighter, 80, 81, ''), 1)
  t.eqI32('a line break costs two', costOf(buffer, highlighter, 81, 81, '\n'), 2)
  t.eqI32('and one taken away one', costOf(buffer, highlighter, 81, 82, ''), 1)
  t.eqI32('a comment that closes on its line costs it', costOf(buffer, highlighter, 80, 80, '/**/'), 1)
  t.eqI32('one that does not costs the rest', costOf(buffer, highlighter, 82, 84, ''), 990)
  t.eqI32('and so does closing it', costOf(buffer, highlighter, 82, 82, '*/'), 990)
  t.eqI32('the last line costs one', costOf(buffer, highlighter, buffer.length(), buffer.length(), 'c'), 1)
  t.ok('undo is an edit', buffer.undo(new Selection()) && highlighter.update(buffer, 0, 40))
  t.eqI32('another text of as many lines is read', costOf(buffer, highlighter, 0, buffer.length(), 'x'), 1)
  t.eqI32('an empty one too', costOf(buffer, highlighter, 0, 1, ''), 1)
}

// Work that is too much for one call.
const checkCut = (t: Suite): void => {
  const buffer = opened(t, linesOf('a = `(${1})`', 7000))
  const highlighter = new Highlighter()
  const tokens = new LineTokens()
  t.ok('seven thousand lines take more than one call', !highlighter.update(buffer, 5000, 5040))
  t.eqI32('which reads its share', highlighter.linesRead, UPDATE_LINES)
  highlighter.tokens(buffer, 5020, tokens)
  t.ok('with those in view', tokens.count === 7 && tokens.kindOf(4) === TokenKind.Number)
  const end = buffer.length()
  t.eqI32('a bracket that is not read has no partner', highlighter.partnerOf(buffer, end - 6), -1)
  t.eqI32('nor has the one that closes it', highlighter.partnerOf(buffer, end - 3), -1)
  t.ok('a second', !highlighter.update(buffer, 5000, 5040))
  t.ok('a third', !highlighter.update(buffer, 5000, 5040))
  t.ok('and the fourth is the last', highlighter.update(buffer, 5000, 5040))
  t.eqI32('a bracket then has one', highlighter.partnerOf(buffer, end - 6), end - 3)
  t.eqI32('and so has the other', highlighter.partnerOf(buffer, end - 3), end - 6)

  // A view of the whole text does not stop the rest from getting on.
  const wide = new Highlighter()
  let calls: i32 = 1
  while (!wide.update(buffer, 1, 6999) && calls < 100) {
    calls += 1
  }
  t.ok('a view of every line ends too', calls < 10)

  const isOpen = buffer.replace(0, 0, '/*').isOk()
  t.ok('a comment at the top is taken', isOpen && !highlighter.update(buffer, 3000, 3040))
  highlighter.tokens(buffer, 1, tokens)
  t.ok('and read from there', tokens.count === 1 && tokens.kindOf(0) === TokenKind.Comment)
}

// Lines in view before the ones above them are read.
const checkView = (t: Suite): void => {
  const buffer = opened(t, linesOf('a = `\nb`', 3500))
  const highlighter = new Highlighter()
  const tokens = new LineTokens()
  t.ok('a template in view does not wait', !highlighter.update(buffer, 5000, 5040))
  highlighter.tokens(buffer, 5001, tokens)
  t.ok('for the lines above it', tokens.count > 0 && tokens.kindOf(0) === TokenKind.Template)
  while (!highlighter.update(buffer, 5000, 5040)) {
    // The rest is read.
  }
  const isOpen = buffer.replace(0, 0, '/*').isOk()
  t.ok('an edit above it', isOpen && !highlighter.update(buffer, 5001, 5040))
  highlighter.tokens(buffer, 5001, tokens)
  t.ok('leaves it as it was until then', tokens.count > 0 && tokens.kindOf(0) === TokenKind.Template)
}

// Letters that are typed while a long text is read for the first time.
const checkTyping = (t: Suite): void => {
  const buffer = opened(t, linesOf('a = (1)', 40000))
  const highlighter = new Highlighter()
  let calls: i32 = 1
  let typed: i32 = 0
  while (!highlighter.update(buffer, 0, 40) && calls < 100) {
    if (calls % 3 === 0 && buffer.replace(0, 0, 'b').isOk()) {
      typed += 1
    }
    calls += 1
  }
  t.ok('a text ends while letters are typed at its top', calls < 100 && typed > 2)
  const extra = highlighter.linesRead - 40000
  t.ok(`which read ${extra} lines more than it has`, extra >= typed && extra < 41 * calls)
  t.eqI32('a bracket at its end has a partner', highlighter.partnerOf(buffer, buffer.length() - 1), buffer.length() - 3)

  // One that changes the state of the lines behind it reads them again, and no more.
  const other = opened(t, linesOf('a = (1)', 40000))
  const half = new Highlighter()
  half.update(other, 0, 40)
  half.update(other, 0, 40)
  const isOpen = other.replace(0, 0, '/*').isOk()
  calls = 1
  while (!half.update(other, 0, 40) && calls < 100) {
    calls += 1
  }
  t.ok('a comment at its top is read to the end', isOpen && calls < 100 && half.stateOf(39999) === half.stateOf(1))
}

// An edit in lines that an edit above them left behind.
const checkBehind = (t: Suite): void => {
  const buffer = opened(t, linesOf('a = (1)', 10000))
  const highlighter = new Highlighter()
  const whole = new Whole()
  const tokens = new LineTokens()
  while (!highlighter.update(buffer, 5000, 5040)) {
    // The rest is read.
  }
  t.ok('a comment opens at the top', buffer.replace(0, 0, '/*').isOk() && !highlighter.update(buffer, 5000, 5040))
  t.ok('and closes', buffer.replace(0, 2, '').isOk() && !highlighter.update(buffer, 5000, 5040))
  t.ok('a line behind it changes', buffer.replace(buffer.lineStart(5020), buffer.lineStart(5020), '`').isOk())
  highlighter.update(buffer, 5000, 5040)
  highlighter.tokens(buffer, 5021, tokens)
  t.ok('and the next one with it', tokens.count > 0 && tokens.kindOf(0) === TokenKind.Template)
  let calls: i32 = 0
  while (!highlighter.update(buffer, 5000, 5040) && calls < 100) {
    calls += 1
  }
  whole.read(buffer)
  t.ok('the end has the states of a full read', calls < 100 && isSame(buffer, highlighter, whole))
}

// A view behind the walk, which an edit has left with a state that no line after it follows.
const checkStale = (t: Suite): void => {
  const buffer = opened(t, linesOf('a = (1)', 10000))
  const highlighter = new Highlighter()
  while (!highlighter.update(buffer, 0, 40)) {
    // All of it is read.
  }
  t.ok('a comment opens at the top', buffer.replace(0, 0, '/*').isOk() && !highlighter.update(buffer, 0, 40))
  t.ok('the walk stops before the end', !highlighter.isInText(5000))
  t.ok('a text opens in it', buffer.replace(0, 0, '`').isOk() && !highlighter.update(buffer, 2000, 2040))
  t.ok('a view past it keeps the comment', highlighter.isInText(2000))
}

// What the first line in view starts as while the walk is not there yet.
const checkFirst = (t: Suite): void => {
  const buffer = opened(t, linesOf('a = (1)', 10000))
  const highlighter = new Highlighter()
  while (!highlighter.update(buffer, 5000, 5040)) {
    // The rest is read.
  }
  // The first in view is read again, because it starts after a `)` and not in plain code.
  t.eqI32('the lines in view are read once', highlighter.linesRead, buffer.lineCount() + 1)
  t.ok('a comment opens at the top', buffer.replace(0, 0, '/*').isOk())
  while (!highlighter.update(buffer, 5000, 5040)) {
    // Every line is in the comment now.
  }
  t.ok('it reaches the view', highlighter.isInText(5000))
  t.ok('and closes', buffer.replace(0, 2, '').isOk() && !highlighter.update(buffer, 5000, 5040))
  const before = buffer.lineStart(4999)
  t.ok('the line before the view changes', buffer.replace(before, before, 'b').isOk())
  highlighter.update(buffer, 5000, 5040)
  t.ok('the first line in view keeps its state', highlighter.isInText(5000))
  t.ok('another text comes', buffer.replace(0, buffer.length(), linesOf('b = [2]', 10000)).isOk())
  highlighter.update(buffer, 5000, 5040)
  t.ok('a line that was never read is plain code', !highlighter.isInText(5000) && !highlighter.isInText(5040))
}

// A walk ends at the tokens that a line has no room for, and does not step over them.
const checkWalk = (t: Suite): void => {
  const commas: string[] = []
  for (let i: i32 = 0; i <= LINE_TOKENS; i++) {
    commas.push(',')
  }
  const buffer = opened(t, `a\n${commas.join('')}\nb`)
  const highlighter = new Highlighter()
  t.ok('a long line is read', highlighter.update(buffer, 0, 3))
  const walk = new TokenWalk(buffer, highlighter)
  t.ok('a walk goes into it', walk.after(0) && walk.next() && walk.start === 2)
  t.ok('up to the last that is kept', walk.after(LINE_TOKENS + 1) && walk.start === LINE_TOKENS + 1)
  t.ok('and no further', !walk.next())
  t.ok('nor back into it', walk.before(buffer.length()) && !walk.previous())
}

// Edits that come before the last one is read to its end, in a text that a call does not read.
const checkInterrupted = (t: Suite): void => {
  const rng = new Rng()
  const buffer = opened(t, linesOf('a(`${{}}`)', 5000))
  const highlighter = new Highlighter()
  const whole = new Whole()
  let isRight = true
  let isPaired = true
  let unfinished: i32 = 0
  for (let i: i32 = 0; i < 150; i++) {
    const edits = 1 + rng.below(4)
    for (let j: i32 = 0; j < edits; j++) {
      const from = buffer.boundary(rng.below(buffer.length() + 1))
      const to = buffer.boundary(from + rng.below(30))
      isRight = buffer.replace(from, to, pieceOf(rng.below(24))).isOk() && isRight
      const view = rng.below(buffer.lineCount())
      unfinished += highlighter.update(buffer, view, view + rng.below(60)) ? 0 : 1
    }
    let calls: i32 = 0
    while (!highlighter.update(buffer, 100, 140) && calls < 10) {
      calls += 1
    }
    whole.read(buffer)
    isRight = isRight && calls < 10 && isSame(buffer, highlighter, whole)
    for (let at: i32 = i; at < buffer.length(); at += 997) {
      isPaired = isPaired && arePartners(buffer, highlighter, whole, at)
    }
  }
  t.ok('many calls do not finish', unfinished > 50)
  t.ok('and the last leaves the states of a full read', isRight)
  t.ok('with its partners', isPaired)
}

const checkPartners = (t: Suite): void => {
  const buffer = opened(t, 'f(a, [\n  "(", `${ {b} }`, // )\n], (c)\n)\n}(')
  const highlighter = new Highlighter()
  t.eqI32('before the first read there are none', highlighter.partnerOf(buffer, 1), -1)
  t.ok('a text is read', highlighter.update(buffer, 0, 10))
  t.eqI32('a bracket closed three lines on', highlighter.partnerOf(buffer, 1), 38)
  t.eqI32('and back', highlighter.partnerOf(buffer, 38), 1)
  t.eqI32('a square one', highlighter.partnerOf(buffer, 5), 31)
  t.eqI32('and back', highlighter.partnerOf(buffer, 31), 5)
  t.eqI32('a dollar', highlighter.partnerOf(buffer, 15), 22)
  t.eqI32('its brace', highlighter.partnerOf(buffer, 16), 22)
  t.eqI32('and back', highlighter.partnerOf(buffer, 22), 15)
  t.eqI32('a brace in it', highlighter.partnerOf(buffer, 18), 20)
  t.eqI32('one in a string is none', highlighter.partnerOf(buffer, 10), -1)
  t.eqI32('one that nothing opens', highlighter.partnerOf(buffer, 40), -1)
  t.eqI32('one that nothing closes', highlighter.partnerOf(buffer, 41), -1)
  t.eqI32('a name', highlighter.partnerOf(buffer, 0), -1)
  t.eqI32('a place before the text', highlighter.partnerOf(buffer, -1), -1)
  t.eqI32('a place past it', highlighter.partnerOf(buffer, 100), -1)
  const tokens = new LineTokens()
  highlighter.tokens(buffer, 99, tokens)
  t.eqI32('a line the text does not have is empty', tokens.count, 0)
  const marked = Arena.mark()
  let sum: i32 = 0
  for (let at: i32 = 0; at < buffer.length(); at++) {
    sum += highlighter.partnerOf(buffer, at) > 0 ? 1 : 0
  }
  t.ok('a partner allocates nothing', sum > 8 && Arena.mark() === marked)
}

export const main = (): i32 => {
  const t = new Suite('ui editor tokens update')
  checkRandom(t)
  checkCosts(t)
  checkCut(t)
  checkView(t)
  checkTyping(t)
  checkBehind(t)
  checkStale(t)
  checkFirst(t)
  checkWalk(t)
  checkInterrupted(t)
  checkPartners(t)
  return t.done()
}
