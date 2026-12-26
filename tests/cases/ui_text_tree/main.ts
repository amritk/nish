// Text nodes with a font of their own: how large they are laid out, which ops draw them,
// what a change to one is damage in, and that a frame drawn in parts is the one drawn whole.
import { Font } from 'nish/font/ttf'
import { Rt } from 'nish/signals'
import { Suite } from 'nish/testing'
import { GlyphAtlas } from 'nish/ui/atlas'
import { Op } from 'nish/ui/display-list'
import { makeUi, Ui, UiNode } from 'nish/ui/node'
import { Paint } from 'nish/ui/paint'
import { CpuPainter } from 'nish/ui/paint-cpu'
import { Face } from 'nish/ui/text'
import { fixture } from '../ui_text_lines/spell'

const WIDE: i32 = 120
const HIGH: i32 = 80

const TEXT: string = 'AV and a well-known fox'

const box = (n: UiNode): string => `${n.x()},${n.y()},${n.w()},${n.h()}`

const frame = (paint: Paint): string => {
  paint.ui.dirty.frame()
  paint.update(WIDE, HIGH)
  const parts: string[] = []
  for (let i: i32 = 0; i < paint.damageCount; i++) {
    parts.push(`${paint.damageLeft(i)},${paint.damageTop(i)},${paint.damageRight(i)},${paint.damageBottom(i)}`)
  }
  return parts.join(' ')
}

const isEqual = (a: CpuPainter, b: CpuPainter): boolean => {
  for (let y: i32 = 0; y < HIGH; y++) {
    for (let x: i32 = 0; x < WIDE; x++) {
      if (a.pixel(x, y) !== b.pixel(x, y)) {
        return false
      }
    }
  }
  return true
}

// Lays a text out alone in a column of `room` pixels, and answers its box.
const laid = (face: Face, text: string, room: i32, most: i32): string => {
  const ui = makeUi(new Rt())
  const n = ui.text(text).font(face).fontSize(16).maxLines(most)
  ui.column().width(room).child(n.selfStart())
  ui.dirty.frame()
  return box(n)
}

const sizes = (t: Suite, face: Face): void => {
  t.eqStr('a text with room is as wide as its line', laid(face, TEXT, 400, 0), '0,0,173,19')
  t.eqStr('one without is broken', laid(face, TEXT, 80, 0), '0,0,80,56')
  t.eqStr('and is as high as the lines it may have', laid(face, TEXT, 80, 2), '0,0,80,38')
  t.eqStr('an empty text takes no room', laid(face, '', 80, 0), '0,0,0,0')
  t.eqStr('fewer lines than none are as many as fit', laid(face, TEXT, 80, -3), laid(face, TEXT, 80, 0))
}

const setters = (t: Suite, face: Face): void => {
  const ui = makeUi(new Rt())
  const old = ui.text('AV')
  ui.font(face)
  const made = ui.text('AV').fontSize(16)
  t.ok('a text made before the font was set keeps its own', old.face === null)
  t.ok('and one made after has it', made.face !== null)
  ui.column().width(100).child(old.selfStart()).child(made.selfStart())
  ui.dirty.frame()
  const before = box(old)
  t.eqStr('the bitmap font lays out as it did', before, '0,0,24,16')
  old.fontSize(16).font(face)
  ui.dirty.frame()
  t.eqStr('a font set later lays the text out again', `${old.w()},${old.h()}`, `${made.w()},${made.h()}`)
  made.text(TEXT)
  ui.dirty.frame()
  const all = box(made)
  made.maxLines(1)
  ui.dirty.frame()
  t.ok('so does a limit on the lines', all !== box(made))
  t.eqStr('which leaves one', box(made), '0,19,100,19')
}

const ops = (t: Suite, face: Face): void => {
  const ui = makeUi(new Rt())
  ui.font(face)
  const n = ui.text(TEXT).fontSize(16).color(0x102030)
  ui.column().width(80).height(HIGH).child(n)
  const paint = new Paint(ui)
  frame(paint)
  const { list } = paint
  const parts: string[] = []
  for (let op: i32 = 0; op < list.length; op++) {
    if (list.kind(op) === Op.Glyphs) {
      parts.push(`${list.num(op, 0)} ${list.num(op, 1)} ${list.num(op, 2)} ${list.num(op, 4)}`)
      t.ok('a line names its font', list.face(op) !== null)
    }
  }
  // Six bytes a glyph, and a space is none: "AV and a", "well-known", "fox".
  t.eqLines('an op for each line, with its place, size and bytes of glyphs', parts, [
    '0 14.84375 16 36',
    '0 33.59375 16 60',
    '0 52.34375 16 18',
  ])
}

const damage = (t: Suite, face: Face): void => {
  const ui = makeUi(new Rt())
  const n = ui.text('fox').font(face).fontSize(16).absolute().left(20).top(10)
  ui.row().width(WIDE).height(HIGH).background(0xffffff).child(n)
  const paint = new Paint(ui)
  frame(paint)
  t.eqStr('nothing changed', frame(paint), '')
  n.color(0xff0000)
  const colour = frame(paint)
  t.eqStr('a colour is damage in the text and half its size around it', colour, '12,2,51,37')
  n.font(face).maxLines(0).color(0xff0000)
  t.eqStr('what was set already is no damage', frame(paint), '')
  const other = new Face(face.font)
  n.font(other)
  t.eqStr('another font is, where the text is as large', frame(paint), colour)
}

// Draws each step twice, in parts over the last one and whole, and compares them.
const partly = (t: Suite, face: Face): void => {
  const ui = makeUi(new Rt())
  ui.font(face)
  const line = ui.text('').fontSize(14)
  const mark = ui.text('Q').fontSize(30).absolute().left(60).top(20).color(0x3060a0)
  ui.row().width(WIDE).height(HIGH).background(0xffffff).child(ui.column().width(90).child(line)).child(mark)
  const paint = new Paint(ui)
  const kept = new CpuPainter()
  const fresh = new CpuPainter()
  if (!kept.resize(WIDE, HIGH) || !fresh.resize(WIDE, HIGH)) {
    t.fail('the painters have no room', '')
    return
  }
  let isRight = true
  let isDrawn = false
  for (let step: i32 = 0; step < 40; step++) {
    line.text(TEXT.substring(0, step))
    if (step >= 24) {
      line.color(step * 0x050301).fontSize(step - 12)
      mark.left(step).opacity(step % 2 === 0 ? 0.5 : 1)
    }
    if (step === 30) {
      line.maxLines(2)
    }
    frame(paint)
    kept.repaint(paint)
    const all = new Paint(ui)
    all.update(WIDE, HIGH)
    fresh.repaint(all)
    isRight = isRight && isEqual(kept, fresh)
    isDrawn = isDrawn || kept.pixel(2, 8) !== kept.pixel(0, HIGH - 1)
  }
  t.ok('a picture drawn in parts is the one drawn whole', isRight)
  t.ok('and has the text in it', isDrawn)
}

const isSame = (a: GlyphAtlas | null, b: GlyphAtlas | null): boolean => a !== null && b !== null && a === b

const kept = (t: Suite, font: Font): void => {
  const face = new Face(font)
  const first = face.atlas(10, 1)
  let isFull = true
  for (let i: i32 = 1; i < 8; i++) {
    isFull = isFull && face.atlas(toF64(10 + i), 2) !== null
  }
  t.ok('eight sizes are kept', first !== null && isFull)
  t.ok('a ninth takes the oldest one', isSame(face.atlas(30, 3), first))
  if (first !== null) {
    t.eqF64('which is of that size then', first.size(), 30)
  }
  for (let i: i32 = 1; i < 8; i++) {
    face.atlas(toF64(10 + i), 3)
  }
  t.ok('and there is none while a frame uses all eight', face.atlas(31, 3) === null)
  t.ok('but the ones in use are there', isSame(face.atlas(30, 3), first))
  t.ok('and the next frame has room again', face.atlas(31, 4) !== null)
}

// Two painters, each with a count of its own, that draw in one font.
const shared = (t: Suite, font: Font): void => {
  const face = new Face(font)
  const first = face.atlas(10, 1000)
  for (let i: i32 = 1; i < 8; i++) {
    face.atlas(toF64(10 + i), 1000)
  }
  t.ok('a painter that began later finds room too', isSame(face.atlas(30, 1), first))
  const made = new Face(font)
  const atlas = made.atlas(10, 5)
  if (atlas !== null) {
    t.eqI32('an atlas starts in its first frame', atlas.frame, 1)
    made.atlas(10, 6)
    t.eqI32('and is told of the next', atlas.frame, 2)
    for (let i: i32 = 1; i < 8; i++) {
      made.atlas(toF64(10 + i), 7)
    }
    made.atlas(30, 7)
    t.eqI32('and of the one it is taken in', atlas.frame, 3)
  }
}

// Texts of one node in turn, each of which could be mistaken for the one before it, and
// the frames that the atlas is told of as they are painted.
const texts = (t: Suite, font: Font): void => {
  const face = new Face(font)
  const ui = makeUi(new Rt())
  const text = ui.text('iii').font(face).fontSize(16)
  ui.column().width(WIDE).child(text.selfStart())
  const paint = new Paint(ui)
  const painter = new CpuPainter()
  t.ok('there is a picture', painter.resize(WIDE, HIGH))
  const atlas = face.atlas(16, 0)
  if (atlas === null) {
    return
  }
  frame(paint)
  painter.repaint(paint)
  const thin = text.w()
  const first = atlas.frame
  text.text('WWW')
  frame(paint)
  painter.repaint(paint)
  const wide = text.w()
  t.ok('as many other letters are as wide as they are', wide > 2 * thin)
  t.eqI32('a frame that is painted is a frame of the atlas', atlas.frame, first + 1)
  text.text('WW')
  frame(paint)
  t.ok('the start of a text is narrower than it', text.w() < wide)
}

export const main = (): i32 => {
  const t = new Suite('ui_text_tree')
  const font = fixture()
  if (font === null) {
    t.fail('the fixture font cannot be read', '')
    return t.done()
  }
  const face = new Face(font)
  sizes(t, face)
  setters(t, face)
  ops(t, face)
  damage(t, face)
  partly(t, face)
  kept(t, font)
  shared(t, font)
  texts(t, font)
  return t.done()
}
