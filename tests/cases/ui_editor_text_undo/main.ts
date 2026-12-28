// nish/ui/editor/buffer: what one undo step is, and 10,000 edits taken back and made again.
import { Suite } from 'nish/testing'
import { EditKind, makeBuffer, Selection, TextBuffer, UNDO_BYTES } from 'nish/ui/editor/buffer'
import { eraseAhead, eraseBack, typeText } from 'nish/ui/editor/commands'
import { Move, moveSelection } from 'nish/ui/editor/moves'

const EDITS: i32 = 10000
const FIRST: string = 'const a = 1\r\n// é 漢 😀\n\nend'

class Rng {
  state: u32 = 77003

  below(limit: i32): i32 {
    this.state = this.state * 1664525 + 1013904223
    return limit > 0 ? toI32((this.state >>> 8) % toU32(limit)) : 0
  }
}

const pieceOf = (pick: i32): string => {
  if (pick < 2) {
    return ''
  }
  if (pick === 2) {
    return '\n'
  }
  if (pick === 3) {
    return '😀\r\n'
  }
  return pick === 4 ? 'é' : 'ab'
}

const opened = (t: Suite, text: string): TextBuffer => {
  const made = makeBuffer(text)
  if (made.isErr()) {
    t.ok('a text opens', false)
    return new TextBuffer()
  }
  return made.value
}

const repeated = (byte: u8, count: i32): string => {
  const bytes = new Array<u8>(count)
  bytes.fill(byte)
  return String.fromBytes(bytes, 0, toI32(bytes.length))
}

// Random steps of one to three edits, each with a cursor of its own. The history
// holds them all: they are under its bytes.
const runSteps = (buffer: TextBuffer, cursor: Selection, rng: Rng): i32 => {
  let steps: i32 = 0
  let edits: i32 = 0
  while (edits < EDITS) {
    buffer.begin(cursor, EditKind.Command, 0)
    const count = 1 + rng.below(3)
    let isChanged = false
    for (let i: i32 = 0; i < count; i++) {
      const length = buffer.length()
      const from = buffer.boundary(rng.below(length + 1))
      const to = buffer.boundary(from + rng.below(length > 300 ? 12 : 4))
      const piece = pieceOf(rng.below(8))
      if (buffer.replace(from, to, piece).isErr()) {
        return -1
      }
      isChanged = isChanged || to > from || piece !== ''
      cursor.select(from, from + toI32(piece.length))
      edits += 1
    }
    buffer.commit(cursor)
    steps += isChanged ? 1 : 0
  }
  return steps
}

const undoAll = (buffer: TextBuffer, cursor: Selection): i32 => {
  let steps: i32 = 0
  while (buffer.undo(cursor)) {
    steps += 1
  }
  return steps
}

const redoAll = (buffer: TextBuffer, cursor: Selection): i32 => {
  let steps: i32 = 0
  while (buffer.redo(cursor)) {
    steps += 1
  }
  return steps
}

const checkRun = (t: Suite): void => {
  const buffer = opened(t, FIRST)
  const cursor = new Selection()
  cursor.select(3, 7)
  const before = Arena.mark()
  const steps = runSteps(buffer, cursor, new Rng())
  const isRunFree = Arena.mark() - before <= 64
  const last = buffer.text()
  const anchor = cursor.anchor
  const head = cursor.head
  const lines = buffer.lineCount()
  const marked = Arena.mark()
  const undone = undoAll(buffer, cursor)
  const isUndoFree = Arena.mark() === marked
  t.ok('the steps allocate nothing but their generator', isRunFree)
  t.ok('there are thousands of steps', steps > 4000)
  t.eqI32('each is undone', undone, steps)
  t.ok('undo allocates nothing', isUndoFree)
  t.eqStr('the first text is back', buffer.text(), FIRST)
  t.eqI32('with its lines', buffer.lineCount(), 4)
  t.eqI32('and its selection', cursor.anchor, 3)
  t.eqI32('with the cursor at its end', cursor.head, 7)
  t.ok('there is no more to undo', !buffer.canUndo() && buffer.canRedo())
  const again = Arena.mark()
  const redone = redoAll(buffer, cursor)
  const isRedoFree = Arena.mark() === again
  t.eqI32('each is made again', redone, steps)
  t.ok('redo allocates nothing', isRedoFree)
  t.eqStr('the last text is back', buffer.text(), last)
  t.eqI32('with its lines', buffer.lineCount(), lines)
  t.ok('and its selection', cursor.anchor === anchor && cursor.head === head)
  t.ok('there is no more to redo', buffer.canUndo() && !buffer.canRedo())
}

// Types each character of a text as a key of its own.
const typeAt = (t: Suite, buffer: TextBuffer, cursor: Selection, text: string, now: f64): void => {
  if (typeText(buffer, cursor, text, now).isErr()) {
    t.ok('typing is taken', false)
  }
}

const back = (t: Suite, buffer: TextBuffer, cursor: Selection, now: f64): void => {
  if (eraseBack(buffer, cursor, now).isErr()) {
    t.ok('erasing is taken', false)
  }
}

const ahead = (t: Suite, buffer: TextBuffer, cursor: Selection, now: f64): void => {
  if (eraseAhead(buffer, cursor, now).isErr()) {
    t.ok('erasing ahead is taken', false)
  }
}

const undone = (buffer: TextBuffer, cursor: Selection): string => {
  buffer.undo(cursor)
  return buffer.text()
}

const checkRuns = (t: Suite): void => {
  const buffer = opened(t, '')
  const cursor = new Selection()
  typeAt(t, buffer, cursor, 'a', 1000)
  typeAt(t, buffer, cursor, 'b', 1500)
  typeAt(t, buffer, cursor, 'c', 2000)
  t.eqStr('typing with pauses of 500 ms is one step', undone(buffer, cursor), '')
  t.ok('and there is nothing before it', !buffer.canUndo())
  buffer.redo(cursor)
  t.eqStr('a redo makes all of it', buffer.text(), 'abc')
  t.eqI32('with the cursor after it', cursor.head, 3)

  typeAt(t, buffer, cursor, 'd', 2100)
  t.eqStr('typing after a redo is a new step', undone(buffer, cursor), 'abc')

  typeAt(t, buffer, cursor, 'd', 3000)
  t.ok('an edit after an undo ends what could be redone', !buffer.canRedo())
  typeAt(t, buffer, cursor, 'e', 3501)
  t.eqStr('a longer pause ends a run', undone(buffer, cursor), 'abcd')

  typeAt(t, buffer, cursor, 'e', 4000)
  typeAt(t, buffer, cursor, 'f', 3999)
  t.eqStr('a clock that went back ends one', undone(buffer, cursor), 'abcde')

  typeAt(t, buffer, cursor, 'f', 5000)
  moveSelection(buffer, cursor, Move.Left, false, 10)
  typeAt(t, buffer, cursor, 'g', 5001)
  t.eqStr('the cursor moved, and the text is typed there', buffer.text(), 'abcdegf')
  t.eqStr('a cursor move ends a run', undone(buffer, cursor), 'abcdef')
  t.eqI32('the cursor is where it was moved to', cursor.head, 5)

  cursor.place(6)
  typeAt(t, buffer, cursor, 'g', 5500)
  moveSelection(buffer, cursor, Move.Left, false, 10)
  moveSelection(buffer, cursor, Move.Right, false, 10)
  typeAt(t, buffer, cursor, 'h', 5501)
  t.eqStr('and one that comes back to where it was', undone(buffer, cursor), 'abcdefg')
  t.eqStr('with the typing before it a step', undone(buffer, cursor), 'abcdef')

  typeAt(t, buffer, cursor, 'g', 6000)
  buffer.endRun()
  typeAt(t, buffer, cursor, 'h', 6001)
  t.eqStr('endRun ends a run', undone(buffer, cursor), 'abcdefg')

  typeAt(t, buffer, cursor, 'h', 7000)
  back(t, buffer, cursor, 7001)
  back(t, buffer, cursor, 7002)
  t.eqStr('two characters are erased', buffer.text(), 'abcdef')
  t.eqStr('erasing ends typing, and is one step', undone(buffer, cursor), 'abcdefgh')
  t.eqI32('with the cursor after them', cursor.head, 8)
  t.eqStr('the typing is the step before it', undone(buffer, cursor), 'abcdefg')
}

const checkBreaks = (t: Suite): void => {
  const buffer = opened(t, '')
  const cursor = new Selection()
  typeAt(t, buffer, cursor, 'a', 0)
  typeAt(t, buffer, cursor, '\n', 1)
  typeAt(t, buffer, cursor, 'b', 2)
  t.eqStr('a line break ends a run', undone(buffer, cursor), 'a\n')
  t.eqStr('and is a step of its own', undone(buffer, cursor), 'a')
  t.eqStr('after the run before it', undone(buffer, cursor), '')

  const joined = opened(t, 'a\nb')
  cursor.place(3)
  back(t, joined, cursor, 0)
  back(t, joined, cursor, 1)
  back(t, joined, cursor, 2)
  t.eqStr('a line break erased ends a run too', undone(joined, cursor), 'a')
  t.eqStr('and is a step of its own too', undone(joined, cursor), 'a\n')
  t.eqStr('after the erasing before it', undone(joined, cursor), 'a\nb')
}

// The same rule in the buffer, for a caller that opens a step of typing by itself.
const stepAt = (buffer: TextBuffer, cursor: Selection, from: i32, to: i32, text: string, kind: EditKind): boolean => {
  buffer.begin(cursor, kind, 0)
  const isTaken = buffer.replace(from, to, text).isOk()
  cursor.place(from + toI32(text.length))
  buffer.commit(cursor)
  return isTaken
}

const checkOwnBreaks = (t: Suite): void => {
  const buffer = opened(t, '')
  const cursor = new Selection()
  const isTyped =
    stepAt(buffer, cursor, 0, 0, 'a', EditKind.Typing) &&
    stepAt(buffer, cursor, 1, 1, '\n', EditKind.Typing) &&
    stepAt(buffer, cursor, 2, 2, 'b', EditKind.Typing)
  t.ok('typing with a break in it is taken', isTyped)
  t.eqStr('nothing joins a run that has a break', undone(buffer, cursor), 'a\n')
  t.eqStr('and the break is of the run', undone(buffer, cursor), '')
  const cut = opened(t, 'ab\nc')
  cursor.place(4)
  const isCut =
    stepAt(cut, cursor, 3, 4, '', EditKind.Erasing) &&
    stepAt(cut, cursor, 2, 3, '', EditKind.Erasing) &&
    stepAt(cut, cursor, 1, 2, '', EditKind.Erasing)
  t.ok('erasing with a break in it is taken', isCut)
  t.eqStr('nor one that cut a break', undone(cut, cursor), 'ab')
  t.eqStr('which is of the run too', undone(cut, cursor), 'ab\nc')
}

// An erase that changed nothing comes between typing and an erase that does.
const checkNothing = (t: Suite): void => {
  const buffer = opened(t, '')
  const cursor = new Selection()
  typeAt(t, buffer, cursor, 'a', 0)
  typeAt(t, buffer, cursor, 'b', 1)
  ahead(t, buffer, cursor, 2)
  back(t, buffer, cursor, 3)
  t.eqStr('the character alone comes back', undone(buffer, cursor), 'ab')
  t.eqStr('and the typing goes in a step of its own', undone(buffer, cursor), '')

  buffer.begin(cursor, EditKind.Command, 0)
  buffer.commit(cursor)
  t.ok('a step that changed nothing is no step', !buffer.canUndo())
  t.ok('and leaves what can be redone', buffer.canRedo())
}

const checkMany = (t: Suite): void => {
  const buffer = opened(t, 'one two three')
  const cursor = new Selection()
  cursor.select(13, 4)
  buffer.begin(cursor, EditKind.Command, 0)
  const isTaken =
    buffer.replace(8, 13, '3').isOk() && buffer.replace(0, 3, 'first').isOk() && buffer.copy(0, 5, 9).isOk()
  t.ok('three places change', isTaken && !buffer.undo(cursor) && !buffer.redo(cursor))
  cursor.place(1)
  buffer.commit(cursor)
  t.eqStr('in one command', buffer.text(), ' twofirst two 3')
  t.eqStr('which one undo takes back', undone(buffer, cursor), 'one two three')
  t.ok('with the selection before it', cursor.anchor === 13 && cursor.head === 4)
  buffer.redo(cursor)
  t.eqStr('and one redo makes', buffer.text(), ' twofirst two 3')
  t.eqI32('with the cursor after it', cursor.head, 1)

  const isAlone = buffer.replace(0, 4, 'TWO').isOk()
  t.eqStr('a replace alone is a step', undone(buffer, cursor), ' twofirst two 3')
  t.ok('whose undo selects the part', isAlone && cursor.anchor === 0 && cursor.head === 4)
}

// Each part is within the text's cap, and the two together are over it.
const checkSwap = (t: Suite): void => {
  const buffer = opened(t, repeated(97, 600000))
  const cursor = new Selection()
  const isSwapped = buffer.replace(0, 600000, repeated(98, 600000)).isOk()
  t.ok('a large text in place of another is taken', isSwapped && buffer.byteAt(0) === 98)
  t.ok('and empties the history', !buffer.canUndo() && !buffer.undo(cursor))
  t.ok('leaving the text', buffer.length() === 600000 && buffer.byteAt(599999) === 98)
}

// Every step has bytes of its own, so bytes read from the wrong place show.
const checkDropped = (t: Suite): void => {
  const part = toI32(UNDO_BYTES / 4)
  const buffer = opened(t, '')
  const cursor = new Selection()
  let taken: i32 = 0
  for (let i: i32 = 0; i < 6; i++) {
    taken += buffer.replace(0, 0, repeated(toU8(97 + i), part)).isOk() ? 1 : 0
  }
  t.eqI32('six steps of different bytes', taken, 6)
  t.eqI32('of which two are dropped', undoAll(buffer, cursor), 4)
  t.eqI32('are made again', redoAll(buffer, cursor), 4)
  let isRight = buffer.length() === 6 * part
  for (let i: i32 = 0; i < 6; i++) {
    const at = (5 - i) * part
    isRight = isRight && buffer.byteAt(at) === 97 + i && buffer.byteAt(at + part - 1) === 97 + i
  }
  t.ok('each with its own bytes', isRight)
}

// Steps of different sizes, each at a place of its own, so a record read from the wrong
// place shows.
const checkSizes = (t: Suite): void => {
  const buffer = opened(t, '')
  const cursor = new Selection()
  let taken: i32 = 0
  for (let i: i32 = 0; i < 6; i++) {
    const end = buffer.length()
    const size: i32 = i * 1000 + 50000
    taken += buffer.replace(end, end, repeated(toU8(97 + i), size)).isOk() ? 1 : 0
  }
  t.eqI32('six steps of different sizes', taken, 6)
  t.eqI32('of which two are dropped too', undoAll(buffer, cursor), 4)
  t.ok('leaving the first two', buffer.length() === 101000 && buffer.byteAt(100999) === 98)
  t.eqI32('the rest are made again', redoAll(buffer, cursor), 4)
  let isRight = buffer.length() === 315000
  let at: i32 = 0
  for (let i: i32 = 0; i < 6; i++) {
    const end = at + 50000 + i * 1000
    isRight = isRight && buffer.byteAt(at) === 97 + i && buffer.byteAt(end - 1) === 97 + i
    at = end
  }
  t.ok('each in its own place', isRight)
}

// One step of so many edits of one byte, none of which is next to the one before.
const manyEdits = (buffer: TextBuffer, cursor: Selection, count: i32): i32 => {
  let taken: i32 = 0
  buffer.begin(cursor, EditKind.Command, 0)
  for (let i: i32 = 0; i < count; i++) {
    taken += buffer.replace(0, 0, 'a').isOk() ? 1 : 0
  }
  buffer.commit(cursor)
  return taken
}

// Steps of which each edit fits in the history, and all of them together may not.
const checkLargeSteps = (t: Suite): void => {
  const buffer = opened(t, 'end')
  const cursor = new Selection()
  const isBefore = buffer.replace(0, 0, 'x').isOk()
  const part = repeated(97, 100000)
  let taken: i32 = 0
  buffer.begin(cursor, EditKind.Command, 0)
  for (let i: i32 = 0; i < 3; i++) {
    taken += buffer.replace(0, 0, part).isOk() ? 1 : 0
  }
  buffer.commit(cursor)
  t.ok('three edits that fit each are taken', isBefore && taken === 3 && buffer.length() === 300004)
  t.ok('and together empty the history', !buffer.canUndo() && !buffer.undo(cursor))
  t.ok('leaving the text whole', buffer.length() === 300004 && buffer.byteAt(300000) === 120)

  const most = opened(t, '')
  t.eqI32('a step of 65,536 edits', manyEdits(most, cursor, 65536), 65536)
  t.ok('is kept', most.undo(cursor) && most.length() === 0 && !most.canUndo())
  t.eqI32('one of an edit more', manyEdits(most, cursor, 65537), 65537)
  t.ok('empties the history', !most.canUndo() && most.length() === 65537)
}

// A step that its caller never ended.
const checkLeftOpen = (t: Suite): void => {
  const buffer = opened(t, '')
  const cursor = new Selection()
  buffer.begin(cursor, EditKind.Command, 0)
  const isFirst = buffer.replace(0, 0, 'ab').isOk()
  cursor.place(2)
  buffer.begin(cursor, EditKind.Command, 0)
  const isSecond = buffer.replace(2, 2, 'cd').isOk()
  cursor.place(4)
  buffer.commit(cursor)
  t.ok('a step in an open one is taken', isFirst && isSecond)
  t.eqStr('and is a step of its own', undone(buffer, cursor), 'ab')
  t.eqStr('after the open one', undone(buffer, cursor), '')
  buffer.redo(cursor)
  t.eqI32('which ended where the next began', cursor.head, 2)

  const large = opened(t, '')
  cursor.place(0)
  large.begin(cursor, EditKind.Command, 0)
  const isLarge = large.replace(0, 0, repeated(97, UNDO_BYTES + 1)).isOk()
  large.begin(cursor, EditKind.Command, 0)
  const isSmall = large.replace(0, 0, 'b').isOk()
  large.commit(cursor)
  t.ok('a step after an open one that is too large', isLarge && isSmall && large.undo(cursor))
  t.ok('is the only one', large.length() === UNDO_BYTES + 1 && !large.canUndo())
}

// A step of typing that is left open, or whose run is ended while it is open: the next
// typing is a step of its own, though it starts where that one ended.
const checkRunInOpen = (t: Suite): void => {
  const cursor = new Selection()
  const left = opened(t, '0123456789')
  cursor.place(1)
  left.begin(cursor, EditKind.Typing, 0)
  const isLeft = left.replace(1, 1, 'a').isOk()
  moveSelection(left, cursor, Move.FileEnd, false, 10)
  t.ok('typing after a step left open is taken', isLeft && stepAt(left, cursor, 11, 11, 'z', EditKind.Typing))
  t.eqStr('and does not join it past a cursor move', undone(left, cursor), '0a123456789')
  t.eqStr('which is a step too', undone(left, cursor), '0123456789')

  const near = opened(t, '')
  cursor.place(0)
  near.begin(cursor, EditKind.Typing, 0)
  const isNear = near.replace(0, 0, 'a').isOk()
  cursor.place(1)
  t.ok('typing right after one left open is taken', isNear && stepAt(near, cursor, 1, 1, 'b', EditKind.Typing))
  t.eqStr('and does not join it either', undone(near, cursor), 'a')

  const moved = opened(t, '0123456789')
  cursor.place(1)
  moved.begin(cursor, EditKind.Typing, 0)
  const isMoved = moved.replace(1, 1, 'a').isOk()
  moveSelection(moved, cursor, Move.FileEnd, false, 10)
  moved.commit(cursor)
  t.ok('typing after a move in a step is taken', isMoved && stepAt(moved, cursor, 11, 11, 'z', EditKind.Typing))
  t.eqStr('and is a step of its own', undone(moved, cursor), '0a123456789')

  const ended = opened(t, '')
  cursor.place(0)
  const isFirst = stepAt(ended, cursor, 0, 0, 'a', EditKind.Typing)
  ended.begin(cursor, EditKind.Typing, 0)
  const isSecond = ended.replace(1, 1, 'b').isOk()
  ended.endRun()
  cursor.place(2)
  ended.commit(cursor)
  const isThird = stepAt(ended, cursor, 2, 2, 'c', EditKind.Typing)
  t.ok('typing around endRun in a step is taken', isFirst && isSecond && isThird)
  t.eqStr('endRun in a step ends its run', undone(ended, cursor), 'ab')
  t.eqStr('and leaves the step in the run it joined', undone(ended, cursor), '')
  const isAgain =
    stepAt(ended, cursor, 0, 0, 'd', EditKind.Typing) && stepAt(ended, cursor, 1, 1, 'e', EditKind.Typing)
  t.ok('typing after that is taken', isAgain)
  t.eqStr('and runs as before', undone(ended, cursor), '')
}

const checkHistory = (t: Suite): void => {
  const quarter = toI32(UNDO_BYTES / 4)
  const buffer = opened(t, '')
  const cursor = new Selection()
  const part = repeated(120, quarter)
  let taken: i32 = 0
  for (let i: i32 = 0; i < 5; i++) {
    taken += buffer.replace(0, 0, part).isOk() ? 1 : 0
  }
  t.eqI32('five edits of a quarter of the history', taken, 5)
  t.eqI32('leave four to undo', undoAll(buffer, cursor), 4)
  t.eqI32('and the text of the first', buffer.length(), quarter)
  t.eqI32('which are all made again', redoAll(buffer, cursor), 4)
  t.eqI32('in full', buffer.length(), 5 * quarter)

  const isLarge = buffer.replace(0, 0, repeated(121, UNDO_BYTES + 1)).isOk()
  t.ok('an edit larger than the history is taken', isLarge && buffer.byteAt(0) === 121)
  t.ok('and empties it', !buffer.canUndo() && !buffer.canRedo())
  const isExact = buffer.replace(0, UNDO_BYTES, '').isOk()
  t.ok('one as large as it is kept', isExact && buffer.undo(cursor) && !buffer.canUndo())
  t.eqI32('and undone', buffer.length(), 5 * quarter + UNDO_BYTES + 1)

  checkSwap(t)
  checkDropped(t)
  checkSizes(t)
  checkLargeSteps(t)

  const small = opened(t, '')
  let count: i32 = 0
  while (count < 20000 && small.replace(0, 0, 'a').isOk()) {
    count += 1
  }
  t.eqI32('of 20,000 small steps the last 16,384 are kept', undoAll(small, cursor), 16384)
  t.eqI32('and the rest are in the text', small.length(), 3616)
}

export const main = (): i32 => {
  const t = new Suite('ui editor text undo')
  checkRun(t)
  checkRuns(t)
  checkBreaks(t)
  checkOwnBreaks(t)
  checkNothing(t)
  checkMany(t)
  checkLeftOpen(t)
  checkRunInOpen(t)
  checkHistory(t)
  return t.done()
}
