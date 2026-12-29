// nish/ui/editor/moves: one visible character at a time, by word, line, page and file,
// and the column that a move up or down keeps.
import { Suite } from 'nish/testing'
import { makeBuffer, Selection, TextBuffer } from 'nish/ui/editor/buffer'
import { columnOf, Move, moveSelection, nextChar, offsetAt, prevChar } from 'nish/ui/editor/moves'

const PAGE: i32 = 2

const opened = (t: Suite, text: string): TextBuffer => {
  const made = makeBuffer(text)
  if (made.isErr()) {
    t.ok('a text opens', false)
    return new TextBuffer()
  }
  return made.value
}

// Each piece is one visible character: on from every start, and back from every end.
const checkPieces = (t: Suite, name: string, pieces: string[]): void => {
  const buffer = opened(t, pieces.join(''))
  let isOn = true
  let isBack = true
  let at: i32 = 0
  for (const piece of pieces) {
    const end = at + toI32(piece.length)
    isOn = isOn && nextChar(buffer, at) === end
    isBack = isBack && prevChar(buffer, end) === at
    at = end
  }
  t.ok(`${name}, on`, isOn)
  t.ok(`${name}, back`, isBack)
}

const checkCharacters = (t: Suite): void => {
  checkPieces(t, 'letters of one to four bytes', ['a', 'é', '漢', '𝒳', 'z'])
  checkPieces(t, 'an accent on its own code point', ['x', 'e\u{301}', 'o\u{302}\u{323}', 'y'])
  checkPieces(t, 'a skin tone', ['a', '👍🏽', '👍', 'b'])
  checkPieces(t, 'a family of joiners', ['a', '👩‍👩‍👧‍👦', '👩‍💻', 'b'])
  checkPieces(t, 'a joiner after a skin tone', ['👩🏽‍💻', '👩🏽'])
  checkPieces(t, 'a variation selector', ['❤\u{fe0f}', '❤', '1\u{fe0f}\u{20e3}', '2'])
  checkPieces(t, 'a joiner after a variation selector', ['❤\u{fe0f}\u{200d}🔥', '🔥'])
  checkPieces(t, 'a flag', ['a', '🇫🇷', 'b'])
  checkPieces(t, 'a row of flags', ['🇫🇷', '🇯🇵', '🇮🇳', '🇫'])
  checkPieces(t, 'a flag after half of one and a letter', ['🇫', 'a', '🇯🇵'])
  checkPieces(t, 'a flag of tags', ['🏴\u{e0067}\u{e0062}\u{e0065}\u{e007f}', 'x'])
  checkPieces(t, 'a joiner between letters', ['a\u{200d}', 'b'])
  checkPieces(t, 'a joiner between a picture and a letter', ['👩\u{200d}', 'b'])
  checkPieces(t, 'marks of other scripts', ['नि', 'ก\u{e34}', 'ب\u{64e}', 'か\u{3099}'])
  checkPieces(t, 'marks past the first block of a script', [
    'ب\u{8f0}', 'ب\u{8ca}', 'क\u{1cd0}', 'क\u{a8e0}', 'а\u{2de0}', 'а\u{a674}', 'а\u{a69e}', 'а\u{1e08f}', 'ו\u{fb1e}',
    'ক\u{1cf7}',
  ])
  checkPieces(t, 'CRLF', ['a', '\r\n', '\r\n', 'b'])
  checkPieces(t, 'a carriage return or a line feed alone', ['\r', '\r', 'a', '\n', '\n', '\r'])
  checkPieces(t, 'a mark after a line break', ['a', '\r\n', '\u{301}', '\n', '\u{301}', 'b'])

  const buffer = opened(t, 'é')
  t.ok('nothing is before the start', prevChar(buffer, 0) === 0 && prevChar(buffer, -5) === 0)
  t.ok('nor after the end', nextChar(buffer, 2) === 2 && nextChar(buffer, 99) === 2)
  t.eqI32('a place inside a character counts as its start', nextChar(buffer, 1), 2)
}

// Goes on or back until it is at the end, and gives the places as text.
const walk = (buffer: TextBuffer, move: Move): string => {
  const cursor = new Selection()
  const isBack = move === Move.WordLeft || move === Move.Left || move === Move.Up || move === Move.PageUp
  const end = isBack ? toI32(0) : buffer.length()
  cursor.place(isBack ? buffer.length() : toI32(0))
  const places: string[] = []
  for (let i: i32 = 0; i < 40 && cursor.head !== end; i++) {
    moveSelection(buffer, cursor, move, false, PAGE)
    places.push(`${cursor.head}`)
  }
  return places.join(' ')
}

const checkWords = (t: Suite): void => {
  const code = opened(t, 'let x1 = foo.bar()')
  t.eqStr('on by word', walk(code, Move.WordRight), '3 6 8 12 13 16 18')
  t.eqStr('back by word', walk(code, Move.WordLeft), '16 13 12 9 7 4 0')
  const lines = opened(t, 'ab \r\n\t cd\n')
  t.eqStr('a line break is one move on', walk(lines, Move.WordRight), '2 3 5 9 10')
  t.eqStr('and one back', walk(lines, Move.WordLeft), '9 7 5 3 0')
  const wide = opened(t, 'né 漢字 _a')
  t.eqStr('what is not ASCII is part of a word', walk(wide, Move.WordRight), '3 10 13')
  t.eqStr('back too', walk(wide, Move.WordLeft), '11 4 0')
  // The mark over `)` is part of it, and not of the word.
  const marked = opened(t, 'a)\u{301}bc')
  t.eqStr('a mark stays with its character', walk(marked, Move.WordRight), '1 4 6')
  t.eqStr('back from the word after it', walk(marked, Move.WordLeft), '4 1 0')
  const row = opened(t, '=)\u{301}=')
  t.eqStr('a mark does not end a run of punctuation', walk(row, Move.WordRight), '5')
  t.eqStr('back too', walk(row, Move.WordLeft), '0')
  const gap = opened(t, 'a \u{301}b')
  t.eqStr('nor is one over a blank a word', walk(gap, Move.WordRight), '1 5')
  t.eqStr('back too', walk(gap, Move.WordLeft), '4 0')
  t.eqStr('nothing to go over', walk(opened(t, ''), Move.WordRight), '')
}

const moved = (buffer: TextBuffer, from: i32, move: Move): i32 => {
  const cursor = new Selection()
  cursor.place(from)
  moveSelection(buffer, cursor, move, false, PAGE)
  return cursor.head
}

const checkLines = (t: Suite): void => {
  const buffer = opened(t, 'one\r\ntwo\nthree')
  t.eqI32('to the start of a line', moved(buffer, 7, Move.LineStart), 5)
  t.eqI32('to its end', moved(buffer, 5, Move.LineEnd), 8)
  t.eqI32('which is before CRLF', moved(buffer, 0, Move.LineEnd), 3)
  t.eqI32('to the start of the text', moved(buffer, 7, Move.FileStart), 0)
  t.eqI32('to its end', moved(buffer, 7, Move.FileEnd), 14)
  t.eqI32('up from the first line', moved(buffer, 2, Move.Up), 0)
  t.eqI32('down from the last', moved(buffer, 10, Move.Down), 14)
  t.eqI32('left at the start', moved(buffer, 0, Move.Left), 0)
  t.eqI32('right at the end', moved(buffer, 14, Move.Right), 14)
  t.eqI32('right over CRLF', moved(buffer, 3, Move.Right), 5)
  t.eqI32('left over CRLF', moved(buffer, 5, Move.Left), 3)
  t.eqI32('a cursor past the end counts as at it', moved(buffer, 99, Move.Left), 13)

  t.eqI32('a column counts visible characters', columnOf(opened(t, 'x\n👍🏽e\u{301}z'), 13), 2)
  t.eqI32('and is found by them', offsetAt(opened(t, 'x\n👍🏽e\u{301}z'), 1, 2), 13)
  t.eqI32('in a short line it is the end', offsetAt(buffer, 0, 50), 3)
}

const checkPages = (t: Suite): void => {
  const buffer = opened(t, 'a0\nb1\nc2\nd3\ne4')
  t.eqStr('down by the page', walk(buffer, Move.PageDown), '6 12 14')
  t.eqStr('up by the page', walk(buffer, Move.PageUp), '8 2 0')
  t.eqI32('a page past the end keeps the column', moved(opened(t, 'abc\ndef'), 1, Move.PageDown), 5)
  t.eqI32('and one past the start', moved(opened(t, 'abc\ndef'), 5, Move.PageUp), 1)
  const cursor = new Selection()
  moveSelection(buffer, cursor, Move.PageDown, false, 0)
  t.eqI32('a page of no lines is one', cursor.head, 3)
  moveSelection(buffer, cursor, Move.PageDown, false, 2147483647)
  t.eqI32('one longer than the text goes to its last line', cursor.head, 12)
  moveSelection(buffer, cursor, Move.PageUp, false, 2147483647)
  t.eqI32('or its first', cursor.head, 0)
}

const checkGoal = (t: Suite): void => {
  const buffer = opened(t, 'abcdef\nxy\n\n👍🏽bcdef\nlonger line')
  const cursor = new Selection()
  cursor.place(5)
  moveSelection(buffer, cursor, Move.Down, false, PAGE)
  t.eqI32('down to a short line is its end', cursor.head, 9)
  moveSelection(buffer, cursor, Move.Down, false, PAGE)
  t.eqI32('and to an empty one', cursor.head, 10)
  moveSelection(buffer, cursor, Move.Down, false, PAGE)
  t.eqI32('the column comes back, by characters', cursor.head, 23)
  moveSelection(buffer, cursor, Move.PageUp, false, 3)
  t.eqI32('and after a page', cursor.head, 5)
  moveSelection(buffer, cursor, Move.Down, false, PAGE)
  moveSelection(buffer, cursor, Move.Left, false, PAGE)
  moveSelection(buffer, cursor, Move.Up, false, PAGE)
  t.eqI32('a move along the line sets another', cursor.head, 1)
}

const checkSelecting = (t: Suite): void => {
  const buffer = opened(t, 'one two\nthree')
  const cursor = new Selection()
  cursor.place(4)
  moveSelection(buffer, cursor, Move.WordRight, true, PAGE)
  t.ok('extending keeps the anchor', cursor.anchor === 4 && cursor.head === 7)
  moveSelection(buffer, cursor, Move.Down, true, PAGE)
  t.ok('down too', cursor.anchor === 4 && cursor.head === 13)
  moveSelection(buffer, cursor, Move.Left, false, PAGE)
  t.ok('left goes to the start of it', cursor.isEmpty() && cursor.head === 4)
  cursor.select(7, 4)
  moveSelection(buffer, cursor, Move.Right, false, PAGE)
  t.ok('right goes to the end of it', cursor.isEmpty() && cursor.head === 7)
  cursor.select(7, 4)
  moveSelection(buffer, cursor, Move.Left, true, PAGE)
  t.ok('extending goes on from the head', cursor.anchor === 7 && cursor.head === 3)
  moveSelection(buffer, cursor, Move.FileEnd, false, PAGE)
  t.ok('any other move leaves nothing selected', cursor.isEmpty() && cursor.head === 13)
}

// Every move from every one of these places, and whether each ends where it can: `starts`
// has every place that one can end at.
const moveAll = (buffer: TextBuffer, cursor: Selection, stops: readonly i32[], starts: Set<i32>): boolean => {
  const moves: readonly Move[] = [
    Move.Left, Move.Right, Move.WordLeft, Move.WordRight, Move.LineStart, Move.LineEnd, Move.Up, Move.Down,
    Move.PageUp, Move.PageDown, Move.FileStart, Move.FileEnd,
  ]
  let isAtStart = true
  for (const at of stops) {
    for (const move of moves) {
      cursor.place(at)
      moveSelection(buffer, cursor, move, (at & 1) === 0, PAGE)
      isAtStart = isAtStart && starts.has(cursor.head)
    }
  }
  return isAtStart
}

const checkArena = (t: Suite): void => {
  const pieces: readonly string[] = [
    'l', 'e\u{301}', 't', ' ', 'é', ' ', '=', ' ', '"', '👩‍💻', '"', '\r\n', '\t', '🇫🇷', '🇯🇵', ' ', '(', 'x', ')\u{301}',
    '\n', '\n', 'e', 'n', 'd',
  ]
  const buffer = opened(t, pieces.join(''))
  const stops: i32[] = [0]
  const starts = new Set<i32>()
  starts.add(0)
  let end: i32 = 0
  for (const piece of pieces) {
    end += toI32(piece.length)
    stops.push(end)
    starts.add(end)
  }
  // A host can also place a cursor inside a visible character: between a letter and its
  // mark, in a CRLF, in a joined picture or between the halves of a flag.
  const points: i32[] = []
  const pointStarts = new Set<i32>()
  for (let at: i32 = 0; at <= buffer.length(); at++) {
    if (buffer.boundary(at) === at) {
      points.push(at)
      pointStarts.add(at)
    }
  }
  t.ok('there are places inside the visible characters', points.length > stops.length)
  const cursor = new Selection()
  moveAll(buffer, cursor, stops, starts)
  moveAll(buffer, cursor, points, pointStarts)
  const before = Arena.mark()
  const isAtStart = moveAll(buffer, cursor, stops, starts)
  const isAtPoint = moveAll(buffer, cursor, points, pointStarts)
  const isFree = Arena.mark() === before
  t.ok('every move from every visible character ends at one', isAtStart)
  t.ok('every move from every code point ends at one', isAtPoint)
  t.ok('and allocates nothing', isFree)
}

export const main = (): i32 => {
  const t = new Suite('ui editor text moves')
  checkCharacters(t)
  checkWords(t)
  checkLines(t)
  checkPages(t)
  checkGoal(t)
  checkSelecting(t)
  checkArena(t)
  return t.done()
}
