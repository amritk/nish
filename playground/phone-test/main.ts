// The phone test page's program: text we draw ourselves, with a cursor, a
// selection and touch, over the parts of `nish/ui` that ship today. It knows
// nothing of keyboards: the page's `mirror.mjs` turns those into `edit` and
// `chooseRange`. Nor does it scroll by a finger: the browser does, and the page
// hands over where to. A key, a frame and a gesture allocate nothing, once every row
// on the screen has been filled and every character met.

import { copyBytes } from "nish/bytes"
import { Font, parseFont } from "nish/font/ttf"
import { App, runApp } from "nish/gfx"
import { GFX_RUN_WAIT_EVENTS, requestRedraw } from "nish/gfx/clock"
import { GFX_FRAMEBUFFER_WINDOW, gfxPresentPixels } from "nish/gfx/framebuffer"
import {
  GFX_EVENT_TOUCH,
  GFX_EVENT_WORDS,
  GFX_INPUT,
  GFX_TIME_FIXED,
  GfxInput,
  GfxTouch,
} from "nish/gfx/input"
import { GfxDrag } from "nish/gfx/touch"
import { ringShift, ringSize } from "nish/host/ring"
import { ACTION_PRESS, ACTION_RELEASE } from "nish/term"
import { DisplayList, opaque, Shape } from "nish/ui/display-list"
import { CpuPainter } from "nish/ui/paint-cpu"
import { Face, TextLines } from "nish/ui/text"
import {
  colOf,
  GRID,
  GRID_COLS,
  GRID_LENGTH,
  GRID_ROWS,
  codeAt,
  isBoundary,
  isJoined,
  layOut,
  nextAt,
  placeAt,
  replaceText,
  rowEnd,
  rowOf,
  rowStart,
  SELECT_MAX,
  startOf,
  TEXT,
  TEXT_MAX,
} from "./grid"
import { fillSample } from "./sample"

// Sizes in CSS pixels; `scale` makes them the canvas's.
const FONT_SIZE: f64 = 16
const ADVANCE: f64 = 9.6
const ROW: f64 = 22
const PAD: f64 = 8
const SLOP: f64 = 10
const HANDLE: f64 = 8
const REACH: f64 = 24

const LONG_PRESS_MS: f64 = 450
// How fast a handle held at an edge brings more of the text in, in rows a millisecond.
const EDGE: f64 = 0.03
// The most time one frame moves things by: after a hitch the text goes on from
// near where the eye left it. A long press counts all of the time.
const LONGEST_MS: f64 = 1000.0 / 15.0
// `GfxDrag` counts from 0 at the landing. A frame after a sleep takes no time,
// and has to leave a mark on that count all the same.
const SHORTEST_MS: f64 = 0.001
const NONE: f64 = 0
const ONE_LINE: f64 = 1000000000
const SIGHT_MAX: i32 = 1000000000

const PAPER: i32 = 0x16181d
const INK: i32 = 0xe6e8ec
const CHOSEN: i32 = 0x2f4f7f
const ACCENT: i32 = 0x5aa9ff

const FONT_BYTES_MAX: i32 = 65536
/** Where the page leaves the font's bytes for `loadFont`. */
export const FONT_BYTES: u8[] = new Array<u8>(FONT_BYTES_MAX)
/** The arena bytes that updates, frames and edits have taken since `start`. */
export const ARENA: Float64Array = new Float64Array(1)
/** How many rows of the canvas's pixels were painted since `start`. */
export const PAINTED: Float64Array = new Float64Array(1)

enum Gesture {
  Idle,
  // A finger is down, and what it means is not known yet.
  Pending,
  Cursor,
  Handle,
  // The long press has chosen its word; the finger has not lifted.
  Selecting,
  // The finger is the browser's: it scrolls the text, or it stopped a scroll. It
  // means nothing here until it lifts.
  Browser,
}

class Editor {
  painter: CpuPainter
  list: DisplayList
  drag: GfxDrag
  // Kept, as only its touches are read; see `readTouches`.
  input: GfxInput = new GfxInput()
  box: Shape
  face: Face | null
  // One for each row that can be seen; grown by a resize only.
  lines: TextLines[]
  scale: f64 = 1
  width: i32 = 0
  height: i32 = 0
  // How much of the canvas shows, from its top: a keyboard covers the rest.
  sight: i32 = SIGHT_MAX
  scroll: f64 = 0
  // The whole pixels the kept picture is scrolled by, and whether anything but
  // the scroll has changed since it was painted.
  painted: i32 = 0
  stale: boolean = true
  anchor: i32 = 0
  head: i32 = 0
  // Moves with everything the page would have to follow.
  version: i32 = 0
  // Whether a resize keeps the cursor in sight: not once it was scrolled away.
  following: boolean = true
  gesture: Gesture = Gesture.Idle
  startX: f64 = 0
  startY: f64 = 0
  // From the finger to the place it moves, in the text's own coordinates.
  offsetX: f64 = 0
  offsetY: f64 = 0
  // The row a sideways drag moves the cursor along.
  row: i32 = 0

  constructor(painter: CpuPainter, list: DisplayList, drag: GfxDrag, box: Shape) {
    this.painter = painter
    this.list = list
    this.drag = drag
    this.box = box
    this.face = null
    this.lines = []
  }
}

const EDITOR: (Editor | null)[] = new Array<Editor | null>(1)

const theEditor = (): Editor => {
  const e = EDITOR[0]
  if (e === null) {
    panic("the page called the editor before start")
  }
  return e
}

const rowHeight = (e: Editor): f64 => ROW * e.scale

// Where the text in sight ends.
const bottomEdge = (e: Editor): f64 => toF64(Math.min(e.height, e.sight))

// What a selection's handle needs under its row: itself, and a row to be clear of
// the last one in sight, where a finger starts the text scrolling.
const handleRoom = (e: Editor): f64 => rowHeight(e) + 2.0 * HANDLE * e.scale

// How far the text can scroll. It can always leave the edge by a handle's room, so
// that a selection on the last line has it, and nothing jumps when the selection goes.
const furthestOf = (e: Editor): f64 =>
  Math.max(NONE, toF64(GRID[GRID_ROWS]) * rowHeight(e) + PAD * e.scale + handleRoom(e) - bottomEdge(e))

const clampScroll = (e: Editor, to: f64): f64 => Math.max(NONE, Math.min(to, furthestOf(e)))

// The scroll as it is drawn: in whole pixels, so that a picture moved along by
// some of them is the picture that painting it again would give.
const shown = (e: Editor): i32 => toI32(Math.round(e.scroll))

const scrollTo = (e: Editor, to: f64): void => {
  const next = clampScroll(e, to)
  if (next !== e.scroll) {
    e.scroll = next
    e.version += 1
  }
}

// Scrolls no further than it takes to show the cursor's whole row, and the
// handle that a selection has under it.
const reveal = (e: Editor): void => {
  const top = toF64(rowOf(e.head)) * rowHeight(e)
  const under = e.anchor === e.head ? PAD * e.scale : handleRoom(e)
  const bottom = top + rowHeight(e) + PAD * e.scale + under
  // With less in sight than all of that, the row goes first: each change of what
  // is in sight would move the text to the other end otherwise.
  if (top < e.scroll || bottom - top > bottomEdge(e)) {
    scrollTo(e, top)
  } else if (bottom > e.scroll + bottomEdge(e)) {
    scrollTo(e, bottom - bottomEdge(e))
  }
}

// After a change of what is in sight.
const keepInSight = (e: Editor): void => {
  e.scroll = clampScroll(e, e.scroll)
  if (e.following) {
    reveal(e)
  }
  e.version += 1
}

const choose = (e: Editor, anchor: i32, head: i32): void => {
  if (anchor !== e.anchor || head !== e.head) {
    e.anchor = anchor
    e.head = head
    e.version += 1
    e.stale = true
  }
  e.following = true
}

// The row under a point of the canvas.
const rowUnder = (e: Editor, y: f64): i32 => {
  const row = Math.floor((y + e.scroll - PAD * e.scale) / rowHeight(e))
  return toI32(Math.max(NONE, Math.min(row, toF64(GRID[GRID_ROWS] - 1))))
}

// The place on `row` nearest `x`; `shift` is 0.5 for the gap between two
// characters and 0 for the character itself.
const placeOn = (e: Editor, row: i32, x: f64, shift: f64): i32 => {
  const col = Math.floor((x / e.scale - PAD) / ADVANCE + shift)
  return placeAt(row, toI32(Math.max(NONE, Math.min(col, toF64(GRID[GRID_COLS])))))
}

// The same, but always on `row`: the end of a wrapped row is the start of the
// next, so the last character before it is the furthest a finger there gets.
const placeWithin = (e: Editor, row: i32, x: f64, shift: f64): i32 => {
  const at = placeOn(e, row, x, shift)
  return rowOf(at) === row ? at : placeAt(row, GRID[GRID_COLS] - 1)
}

const xOf = (e: Editor, at: i32): f64 => (PAD + toF64(colOf(rowOf(at), at)) * ADVANCE) * e.scale

// The top of a row on the canvas.
const topOf = (e: Editor, row: i32): f64 => PAD * e.scale + toF64(row) * rowHeight(e) - toF64(shown(e))

const yOf = (e: Editor, at: i32): f64 => topOf(e, rowOf(at))

// Whether the character at `at` belongs to a word: every letter of every script
// (`ª`, `µ` and `º` are the three among Latin-1's signs),
// so beyond ASCII it is the blocks of punctuation and of emoji that are left out.
const isWord = (at: i32): boolean => {
  if (!(at >= 0 && at < GRID[GRID_LENGTH])) {
    return false
  }
  const code = codeAt(at)
  if (code < 0xc0) {
    return (
      (code >= 48 && code <= 57) ||
      (code >= 65 && code <= 90) ||
      (code >= 97 && code <= 122) ||
      code === 95 ||
      code === 0xaa ||
      code === 0xb5 ||
      code === 0xba
    )
  }
  return !(
    code === 0xd7 ||
    code === 0xf7 ||
    (code >= 0x2000 && code < 0x2c00) ||
    (code >= 0x3000 && code < 0x3040) ||
    (code >= 0xfe00 && code < 0xfe10) ||
    (code >= 0xff00 && code < 0xff10) ||
    (code >= 0x1f000 && code < 0x20000)
  )
}

// Chooses the word at `at`, or the one character when it is not in a word. The
// end of a row has nothing under it, so there the cursor moves and no more.
const chooseWord = (e: Editor, at: i32): void => {
  if (at >= rowEnd(rowOf(at))) {
    choose(e, at, at)
    return
  }
  let from = at
  let to = nextAt(at)
  if (isWord(at)) {
    while (isWord(startOf(from - 1)) && at - from < SELECT_MAX / 2 - 4) {
      from = startOf(from - 1)
    }
    while (isWord(to) && to - at < SELECT_MAX / 2 - 4) {
      to = nextAt(to)
    }
  }
  while (to < GRID[GRID_LENGTH] && isJoined(to) && to - from < SELECT_MAX - 4) {
    to = nextAt(to)
  }
  choose(e, from, to)
}

// Whether a finger at `x`, `y` is on the handle under `at`.
const onHandle = (e: Editor, at: i32, x: f64, y: f64): boolean => {
  const dx = x - xOf(e, at)
  const dy = y - (yOf(e, at) + rowHeight(e) + HANDLE * e.scale)
  const reach = REACH * e.scale
  return dx * dx + dy * dy <= reach * reach
}

// Takes the nearer handle within reach; the selection's head is the one that moves.
const grab = (e: Editor, x: f64, y: f64): boolean => {
  const onHead = onHandle(e, e.head, x, y)
  const onAnchor = onHandle(e, e.anchor, x, y)
  if (e.anchor === e.head || !(onHead || onAnchor)) {
    return false
  }
  const toHead = Math.abs(x - xOf(e, e.head)) + Math.abs(y - yOf(e, e.head))
  const toAnchor = Math.abs(x - xOf(e, e.anchor)) + Math.abs(y - yOf(e, e.anchor))
  if (!onHead || (onAnchor && toAnchor < toHead)) {
    choose(e, e.head, e.anchor)
  }
  e.offsetX = xOf(e, e.head) - x
  e.offsetY = yOf(e, e.head) + rowHeight(e) / 2.0 - y
  return true
}

const begin = (e: Editor, x: f64, y: f64): void => {
  e.startX = x
  e.startY = y
  e.gesture = grab(e, x, y) ? Gesture.Handle : Gesture.Pending
}

const dragHandle = (e: Editor, x: f64, y: f64, ms: f64): void => {
  // Held at an edge, it brings more of the text in.
  if (y < rowHeight(e)) {
    scrollTo(e, e.scroll - rowHeight(e) * EDGE * ms)
  } else if (y > bottomEdge(e) - rowHeight(e)) {
    scrollTo(e, e.scroll + rowHeight(e) * EDGE * ms)
  }
  // Not kept on its row: the end of a row is a place for a selection to end.
  const at = placeOn(e, rowUnder(e, y + e.offsetY), x + e.offsetX, 0.5)
  if (at !== e.anchor && Math.abs(at - e.anchor) <= SELECT_MAX) {
    choose(e, e.anchor, at)
  }
}

const follow = (e: Editor, ms: f64): void => {
  const drag = e.drag
  const x = toF64(drag.x)
  const y = toF64(drag.y)
  if (e.gesture === Gesture.Pending) {
    if (drag.longPressed) {
      chooseWord(e, placeWithin(e, rowUnder(e, e.startY), e.startX, 0.0))
      e.gesture = Gesture.Selecting
    } else if (drag.moved) {
      if (Math.abs(x - e.startX) > Math.abs(y - e.startY)) {
        e.gesture = Gesture.Cursor
        e.offsetX = xOf(e, e.head) - e.startX
        e.row = rowOf(e.head)
      } else {
        // Up or down is the browser's, whether or not it has more to scroll.
        e.gesture = Gesture.Browser
      }
    }
  }
  if (e.gesture === Gesture.Cursor) {
    // Sideways means along the cursor's row; a finger never holds a level line.
    const at = placeWithin(e, e.row, x + e.offsetX, 0.5)
    choose(e, at, at)
    reveal(e)
  } else if (e.gesture === Gesture.Handle && drag.moved) {
    dragHandle(e, x, y, ms)
  }
}

const finish = (e: Editor, tapped: boolean): void => {
  // A handle's reach covers text beside it, where a tap means the text.
  if ((e.gesture === Gesture.Pending || e.gesture === Gesture.Handle) && tapped) {
    const at = placeWithin(e, rowUnder(e, e.startY), e.startX, 0.5)
    choose(e, at, at)
    reveal(e)
  }
  e.gesture = Gesture.Idle
}

// Moves the kept touches by one of the ring's records, as `gfxReadInput` does.
const touch = (input: GfxInput, id: i32, action: i32, x: i32, y: i32, time: f64): void => {
  let free: GfxTouch | null = null
  for (const t of input.touches) {
    if (t.down && t.id === id) {
      if (action === ACTION_RELEASE) {
        t.down = false
        t.released = true
      }
      t.changedAt = time
      t.x = x
      t.y = y
      return
    }
    if (free === null && !t.down && !t.released) {
      free = t
    }
  }
  if (free !== null && action === ACTION_PRESS) {
    free.id = id
    free.down = true
    free.pressed = true
    free.downAt = time
    free.changedAt = time
    free.x = x
    free.y = y
  }
}

// Reads the frame's touches into the one input the editor keeps. `gfxReadInput`
// makes a new one each call and keeps about 1 KB of the arena doing it (GFX-34).
// A lift ends the frame's reading, because of two taps in one frame `GfxDrag`
// would see only the first. What is left is read on the next frame,
// which `draw` asks for.
const readTouches = (input: GfxInput): void => {
  for (const t of input.touches) {
    t.pressed = false
    t.released = false
  }
  while (ringSize(GFX_INPUT) >= GFX_EVENT_WORDS) {
    const type = ringShift(GFX_INPUT)
    const what = ringShift(GFX_INPUT)
    // A touch has no code and no modifiers.
    ringShift(GFX_INPUT)
    ringShift(GFX_INPUT)
    const action = ringShift(GFX_INPUT)
    const x = ringShift(GFX_INPUT)
    const y = ringShift(GFX_INPUT)
    // `GfxDrag` tells two taps from two fingers by it.
    const time = toF64(ringShift(GFX_INPUT)) / toF64(GFX_TIME_FIXED)
    if (type === GFX_EVENT_TOUCH) {
      touch(input, what, action, x, y, time)
      if (action === ACTION_RELEASE) {
        break
      }
    }
  }
}

const touchFrame = (e: Editor, ms: f64): void => {
  const drag = e.drag
  readTouches(e.input)
  drag.update(e.input, Math.max(ms, SHORTEST_MS))
  const landed = drag.down && drag.heldMs === 0
  const had = e.gesture !== Gesture.Idle
  if (had && !drag.down) {
    finish(e, drag.tapped)
  }
  if (landed) {
    begin(e, toF64(drag.x), toF64(drag.y))
  } else if (drag.down) {
    follow(e, Math.min(ms, LONGEST_MS))
  } else if (drag.tapped && !had) {
    // Landed and lifted between two frames: the only sight of this finger.
    begin(e, toF64(drag.startX), toF64(drag.startY))
    finish(e, true)
  }
}

export const update = (seconds: f64): void => {
  const mark = Arena.mark()
  touchFrame(theEditor(), seconds * 1000.0)
  ARENA[0] += toF64(Arena.mark()) - toF64(mark)
}

// Takes the canvas's size, and lays the text out again when its columns change.
const resize = (e: Editor, width: i32, height: i32): boolean => {
  if (!e.painter.resize(width, height)) {
    return false
  }
  if (width === e.width && height === e.height) {
    return true
  }
  e.width = width
  e.height = height
  const cols = Math.max(1, toI32((toF64(width) / e.scale - 2.0 * PAD) / ADVANCE))
  if (cols !== GRID[GRID_COLS]) {
    // The row at the top stays at the top, however its text wraps now.
    const top = rowStart(rowUnder(e, PAD * e.scale))
    GRID[GRID_COLS] = cols
    layOut()
    e.scroll = toF64(rowOf(top)) * rowHeight(e)
    // A sideways drag goes on, along the row the cursor is on now.
    e.row = rowOf(e.head)
  }
  // Two for the rows cut at either edge, and the two beyond them of `paintRows`.
  const seen = toI32(toF64(height) / rowHeight(e)) + 4
  while (toI32(e.lines.length) < seen) {
    e.lines.push(new TextLines())
  }
  keepInSight(e)
  e.stale = true
  return true
}

const drawRow = (e: Editor, face: Face, line: TextLines, row: i32, y: f64): void => {
  line.open(face)
  const end = rowEnd(row)
  let at = rowStart(row)
  while (at < end) {
    const next = nextAt(at)
    if (!isJoined(at)) {
      while (at >= 0 && at < next && at < TEXT_MAX) {
        line.byte(toI32(TEXT[at]))
        at++
      }
    }
    at = next
  }
  line.close()
  line.fit(FONT_SIZE * e.scale, ONE_LINE, 1)
  e.list.typeset(PAD * e.scale, y + (rowHeight(e) - line.lineHeight) / 2.0, 1.0, opaque(INK), line)
}

const drawChosen = (e: Editor, row: i32, y: f64): void => {
  const from = Math.max(Math.min(e.anchor, e.head), rowStart(row))
  const to = Math.min(Math.max(e.anchor, e.head), rowStart(row + 1))
  if (from >= to) {
    return
  }
  const left = colOf(row, from)
  // A chosen line feed shows as half a cell, so an empty line is seen to be in.
  const cells = toF64(colOf(row, Math.min(to, rowEnd(row))) - left) + (to > rowEnd(row) ? 0.5 : 0.0)
  const x = (PAD + toF64(left) * ADVANCE) * e.scale
  e.list.fill(e.box.place(x, y, cells * ADVANCE * e.scale, rowHeight(e)).round(0.0), opaque(CHOSEN))
}

/** The upright line of the cursor, and of each handle, before the character at `at`. */
const drawBar = (e: Editor, at: i32): void => {
  e.list.fill(e.box.place(xOf(e, at) - e.scale, yOf(e, at), 2.0 * e.scale, rowHeight(e)).round(0.0), opaque(ACCENT))
}

const drawHandle = (e: Editor, at: i32): void => {
  const size = HANDLE * e.scale
  const x = xOf(e, at)
  const y = yOf(e, at)
  drawBar(e, at)
  e.list.fill(
    e.box.place(x - size, y + rowHeight(e), 2.0 * size, 2.0 * size).round(size),
    opaque(ACCENT),
  )
}

// Paints the canvas's rows of pixels from `from` up to `to`, and leaves the rest.
const paintRows = (e: Editor, from: i32, to: i32): void => {
  e.list.clear()
  // A row more at either end, for what a letter may reach out of its own.
  const over = PAD * e.scale - toF64(shown(e))
  const first = Math.max(0, toI32(Math.floor((toF64(from) - over) / rowHeight(e))) - 1)
  const last = Math.min(GRID[GRID_ROWS] - 1, toI32(Math.floor((toF64(to) - over) / rowHeight(e))) + 1)
  const face = e.face
  for (let i: i32 = 0; i < toI32(e.lines.length); i++) {
    const row = first + i
    if (row <= last) {
      const y = topOf(e, row)
      drawChosen(e, row, y)
      if (face !== null) {
        drawRow(e, face, e.lines[i], row, y)
      }
    }
  }
  if (e.anchor === e.head) {
    drawBar(e, e.head)
  } else {
    drawHandle(e, e.anchor)
    drawHandle(e, e.head)
  }
  e.painter.limit(0, from, e.width, to)
  e.painter.clear(PAPER)
  e.painter.draw(e.list)
  PAINTED[0] += toF64(to - from)
}

// Moves the kept picture up by `by` rows of pixels, or down for less than 0.
const movePicture = (pixels: i32[], width: i32, height: i32, by: i32): void => {
  const end = Math.min(width * height, toI32(pixels.length))
  const gap = by * width
  if (gap > 0) {
    for (let at: i32 = 0; at < end - gap; at++) {
      pixels[at] = pixels[at + gap]
    }
  } else {
    for (let at = end - 1; at >= -gap; at--) {
      pixels[at] = pixels[at + gap]
    }
  }
}

const paint = (e: Editor): void => {
  const width = GFX_FRAMEBUFFER_WINDOW[0]
  const height = GFX_FRAMEBUFFER_WINDOW[1]
  if (width <= 0 || height <= 0 || !resize(e, width, height)) {
    return
  }
  const frame = e.painter.frame
  if (frame === null) {
    return
  }
  // A scroll changes no letter: the picture is moved, and only what came in at
  // the edge is painted. Painting every letter again was most of a frame's work.
  const now = shown(e)
  const by = now - e.painted
  if (e.stale || Math.abs(by) >= height) {
    paintRows(e, 0, height)
  } else if (by !== 0) {
    movePicture(frame.pixelData(), width, height, by)
    if (by > 0) {
      paintRows(e, height - by, height)
    } else {
      paintRows(e, 0, -by)
    }
  }
  e.painted = now
  e.stale = false
  gfxPresentPixels(frame.pixelData(), width, height)
}

export const draw = (_alpha: f64): void => {
  const mark = Arena.mark()
  const e = theEditor()
  paint(e)
  // Asked for here, or the page sleeps on a held finger, whose time counts, or on
  // an event still unread.
  if (e.gesture !== Gesture.Idle || ringSize(GFX_INPUT) > 0) {
    requestRedraw()
  }
  ARENA[0] += toF64(Arena.mark()) - toF64(mark)
}

/** Tells the program how many canvas pixels a CSS pixel is; the next frame uses it. */
export const setScale = (scale: f64): void => {
  const e = theEditor()
  if (scale >= 0.5 && scale <= 8.0 && scale !== e.scale) {
    e.scroll = e.scroll * (scale / e.scale)
    e.scale = scale
    e.drag.slop = SLOP * scale
    // Whatever the canvas measures now, the next frame lays out again.
    e.width = 0
    requestRedraw()
  }
}

/**
 * Tells the program how many of the canvas's rows of pixels show, from its top.
 * A keyboard that opens changes this and not the canvas's size, because a canvas
 * that takes a new size is empty until the next frame, which is seen as a flash.
 */
export const setSight = (height: i32): void => {
  const e = theEditor()
  if (height > 0 && height !== e.sight) {
    e.sight = height
    keepInSight(e)
    requestRedraw()
  }
}

/** Reads the font whose first `length` bytes are in `FONT_BYTES`; false when it is not one. */
export const loadFont = (length: i32): boolean => {
  if (length < 0 || length > FONT_BYTES_MAX) {
    return false
  }
  const bytes: u8[] = new Array<u8>(length)
  copyBytes(bytes, 0, FONT_BYTES, 0, length)
  const font: Result<Font, string> = parseFont(bytes)
  if (font.isErr()) {
    return false
  }
  const e = theEditor()
  e.face = new Face(font.value)
  e.stale = true
  requestRedraw()
  return true
}

/**
 * Puts the first `length` bytes of `INPUT` over a range of the text, and the
 * cursor after them; false, with nothing changed, for what `replaceText` refuses.
 */
export const edit = (from: i32, to: i32, length: i32): boolean => {
  const mark = Arena.mark()
  const e = theEditor()
  const done = replaceText(from, to, length)
  if (done) {
    e.anchor = from + length
    e.head = e.anchor
    e.version += 1
    e.stale = true
    e.following = true
    e.scroll = clampScroll(e, e.scroll)
    reveal(e)
    requestRedraw()
  }
  ARENA[0] += toF64(Arena.mark()) - toF64(mark)
  return done
}

/** Moves the cursor or the selection; false for a place inside a character, or too much. */
export const chooseRange = (anchor: i32, head: i32): boolean => {
  if (!isBoundary(anchor) || !isBoundary(head) || Math.abs(anchor - head) > SELECT_MAX) {
    return false
  }
  const e = theEditor()
  choose(e, anchor, head)
  reveal(e)
  requestRedraw()
  return true
}

export const textLength = (): i32 => GRID[GRID_LENGTH]
export const selectionAnchor = (): i32 => theEditor().anchor
export const selectionHead = (): i32 => theEditor().head
/** Moves whenever the text, the selection, the scroll or the layout does. */
export const version = (): i32 => theEditor().version
/** The top of the cursor's row, in canvas pixels from the canvas's top. */
export const cursorY = (): f64 => yOf(theEditor(), theEditor().head)
/** The cursor's left, in canvas pixels. */
export const cursorX = (): f64 => xOf(theEditor(), theEditor().head)
/** How far the text is scrolled, in canvas pixels. */
export const scrolled = (): f64 => theEditor().scroll
/** How far the text can scroll, in canvas pixels: 0 when all of it is in sight. */
export const furthest = (): f64 => furthestOf(theEditor())

/** Whether the text keeps the cursor in sight: from a choice or an edit until the browser scrolls. */
export const follows = (): boolean => theEditor().following

/** Puts the text where the browser has scrolled it to, in canvas pixels from the text's top. */
export const scrollText = (to: f64): void => {
  const e = theEditor()
  const had = e.scroll
  scrollTo(e, to)
  // Past an end the browser goes on, and the text does not.
  if (e.scroll !== had) {
    e.following = false
  }
}

/**
 * Reads the fingers' events that no frame has read yet. The page needs it to
 * answer the browser inside an event: what a finger means is decided here, and by
 * the next frame the browser may have begun to scroll with it.
 */
export const catchUp = (): void => {
  const mark = Arena.mark()
  while (ringSize(GFX_INPUT) >= GFX_EVENT_WORDS) {
    touchFrame(theEditor(), 0.0)
  }
  ARENA[0] += toF64(Arena.mark()) - toF64(mark)
}

/** Leaves the finger that is down to the browser: until it lifts it is no tap, no long press and no drag. */
export const leaveTouch = (): void => {
  catchUp()
  const e = theEditor()
  if (e.gesture !== Gesture.Idle) {
    e.gesture = Gesture.Browser
  }
}

/** Whether the finger that is down is ours, so that the browser must not scroll with it. */
export const holdsTouch = (): boolean => {
  const gesture = theEditor().gesture
  return gesture === Gesture.Cursor || gesture === Gesture.Handle || gesture === Gesture.Selecting
}

/**
 * Whether the finger that lifts now asks for the keyboard. The page has to know
 * inside its `touchend`, before the frame that sees the finger lift, or an iPhone
 * shows no keyboard. A handle says yes only while `finish` would still take the
 * lift for a tap on the text.
 */
export const wantsKeyboard = (): boolean => {
  const e = theEditor()
  if (e.gesture === Gesture.Handle) {
    return !e.drag.moved && e.drag.heldMs < LONG_PRESS_MS
  }
  return e.gesture === Gesture.Pending || e.gesture === Gesture.Selecting
}

const makeApp = (): App => {
  EDITOR[0] = new Editor(
    new CpuPainter(),
    new DisplayList(),
    new GfxDrag(SLOP, LONG_PRESS_MS),
    new Shape(),
  )
  GRID[GRID_COLS] = 40
  fillSample()
  layOut()
  const app = new App(draw)
  app.title = "Phone test"
  app.mode = GFX_RUN_WAIT_EVENTS
  app.update = update
  return app
}

export const start = (): i32 => runApp(makeApp())

export const main = (): i32 => start()
