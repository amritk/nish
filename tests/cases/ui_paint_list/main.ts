// nish/ui/display-list and nish/ui/paint-cpu: what they do with values that are
// out of range, and with clips and opacities that do not pair up. How each op
// looks is in tests/ui-pixels.
import { Suite } from 'nish/testing'
import { DisplayList, Op, opaque, Picture, Shape } from 'nish/ui/display-list'
import { CpuPainter } from 'nish/ui/paint-cpu'

const SIDE: i32 = 16
const EDGE: f64 = 16
const RED: i32 = 0xff0000
const BLUE: i32 = 0x0000ff
const WHITE: i32 = 0xffffff
const ZERO: f64 = 0

const drawn = (list: DisplayList): CpuPainter => {
  const painter = new CpuPainter()
  if (painter.resize(SIDE, SIDE)) {
    painter.clear(WHITE)
    painter.draw(list)
  }
  return painter
}

// How many pixels are not the white they were cleared to.
const marked = (painter: CpuPainter): i32 => {
  let count: i32 = 0
  for (let y: i32 = 0; y < SIDE; y++) {
    for (let x: i32 = 0; x < SIDE; x++) {
      if (painter.pixel(x, y) !== WHITE && count < 1000) {
        count++
      }
    }
  }
  return count
}

const numbers = (t: Suite): void => {
  const s = new Shape()
  const list = new DisplayList()
  const nan = ZERO / ZERO
  const huge = 1 / ZERO
  list.fill(s.place(nan, -huge, huge, -4), opaque(RED))
  t.ok('NaN is 0, and an infinity a finite number', list.num(0, 0) === 0 && list.num(0, 1) < -EDGE && list.num(0, 1) > -huge)
  t.ok('so is an infinite width, and a negative height is 0', list.num(0, 2) > EDGE && list.num(0, 2) < huge && list.num(0, 3) === 0)
  t.ok('a colour is opaque', list.colour(0, 0) === 0xffff0000)
  t.ok('a box with square corners is a rect', list.kind(0) === Op.Rect)
  list.fill(s.place(0, 0, 8, 8).corners(0, 0, 0, 2), opaque(RED))
  t.ok('and one with a round corner is not', list.kind(1) === Op.Rounded)
  list.pushOpacity(7)
  list.pushOpacity(-1)
  list.pushOpacity(nan)
  t.ok('an opacity is from 0 to 1', list.num(2, 0) === 1 && list.num(3, 0) === 0 && list.num(4, 0) === 0)
  t.ok('an op that is not there has no numbers', list.num(5, 0) === 0 && list.num(-1, 0) === 0 && list.colour(9, 0) === 0)
  t.ok('nor a picture, nor a byte', list.picture(9) === null && list.picture(0) === null && list.byte(0) === 0)
}

// The arrays keep what an op held once it is taken out, so each reader has to know that it is gone.
const gone = (t: Suite): void => {
  const s = new Shape()
  const list = new DisplayList()
  const none: u32[] = []
  const last = (what: string): void => {
    t.ok(`${what}, an op has no number, colour or kind`, list.num(1, 2) === 0 && list.colour(1, 0) === 0 && list.kind(1) === Op.ClipPop)
    t.ok(`${what}, it has no picture and its text no bytes`, list.picture(1) === null && list.byte(0) === 0)
  }
  const fills = (): void => {
    list.fill(s.place(1, 2, 3, 4).round(2), opaque(RED))
    list.image(s.place(5, 6, 7, 8), new Picture(none, 4, 4))
  }
  fills()
  list.clear()
  last('after clear')
  list.glyphs(1, 2, 3, opaque(RED), 'one')
  list.glyphs(1, 2, 3, opaque(RED), 'two')
  list.clear()
  last('after a clear of text')
  fills()
  list.cut(1, 0)
  last('after cut')
  list.clear()
  list.arc(8, 8, 6, 0, 0, 360, opaque(RED))
  t.ok('an op made where another was has none of its numbers', list.length === 1 && list.num(0, 6) === 0 && list.colour(0, 1) === 0)
}

const stops = (t: Suite): void => {
  const s = new Shape()
  const list = new DisplayList()
  t.ok('a stop needs an op', !list.stop(0, opaque(RED)))
  list.fill(s.place(0, 0, 8, 8), opaque(RED))
  t.ok('which is a gradient', !list.stop(0, opaque(RED)))
  list.clear()
  list.gradient(s.place(0, 0, 16, 16), 90)
  t.ok('a gradient with no stop draws nothing', marked(drawn(list)) === 0)
  t.ok('it has room for four', list.stop(0.5, opaque(RED)) && list.stop(0.2, opaque(BLUE)))
  t.ok('and one before the last is moved to it', list.num(0, 11) === 0.5)
  t.ok('one after the end is at the end', list.stop(1, opaque(RED)) && list.stop(9, opaque(RED)) && list.num(0, 13) === 1)
  t.ok('a fifth is refused', !list.stop(1, opaque(RED)) && list.num(0, 9) === 4)
  const one = new DisplayList()
  one.gradient(s, 90)
  one.stop(0.5, opaque(RED))
  const painter = drawn(one)
  t.ok('one stop is a colour', painter.pixel(0, 0) === RED && painter.pixel(15, 15) === RED)
}

const pairs = (t: Suite): void => {
  const s = new Shape()
  const list = new DisplayList()
  list.popClip()
  list.popOpacity()
  list.fill(s.place(0, 0, 4, 4), opaque(RED))
  t.eqI32('a clip and an opacity that end too early are ignored', marked(drawn(list)), 16)
  list.clear()
  list.pushClip(s.place(0, 0, 2, 2))
  list.pushOpacity(0)
  list.fill(s.place(0, 0, 4, 4), opaque(RED))
  const painter = drawn(list)
  t.eqI32('nothing shows at no opacity', marked(painter), 0)
  const after = new DisplayList()
  after.fill(s.place(0, 0, 4, 4), opaque(RED))
  painter.draw(after)
  t.eqI32('and what a list leaves open ends with it', marked(painter), 16)
  painter.draw(list)
  painter.clear(BLUE)
  t.eqI32('for a clear as well', painter.pixel(9, 9), BLUE)
  list.clear()
  list.pushClip(s.place(4.4, 4.4, 0, 8))
  list.fill(s.place(0, 0, 16, 16), opaque(RED))
  t.eqI32('nothing shows in a clip with no area', marked(drawn(list)), 0)
  list.clear()
  for (let i: i32 = 0; i < 100; i++) {
    list.pushClip(s.place(0, 0, 8, 8))
    list.pushOpacity(1)
  }
  list.pushClip(s.place(0, 0, 3, 3))
  list.fill(s.place(0, 0, 16, 16), opaque(RED))
  list.popClip()
  for (let i: i32 = 0; i < 100; i++) {
    list.popOpacity()
    list.popClip()
  }
  list.fill(s.place(15, 15, 1, 1), opaque(RED))
  t.eqI32('a hundred clips and opacities are kept apart', marked(drawn(list)), 10)
}

const pictures = (t: Suite): void => {
  const s = new Shape()
  const list = new DisplayList()
  const none: u32[] = []
  list.image(s.place(0, 0, 8, 8), new Picture(none, 4, 4))
  list.image(s, new Picture(none, 0, -1))
  t.eqI32('an image with fewer pixels than its size draws nothing', marked(drawn(list)), 0)
  const dots: u32[] = []
  dots.push(opaque(RED))
  dots.push(opaque(BLUE))
  list.clear()
  list.image(s.place(4, 4, 2, 1), new Picture(dots, 2, 1))
  const painter = drawn(list)
  t.ok('one at its own size is copied', painter.pixel(4, 4) === RED && painter.pixel(5, 4) === BLUE)
  t.eqI32('and nothing next to it', marked(painter), 2)
}

// What `Paint` asks of the list, to find a node that would look as it did.
const sameness = (t: Suite): void => {
  const s = new Shape()
  const list = new DisplayList()
  const none: u32[] = []
  const first = new Picture(none, 4, 4)
  list.image(s.place(0, 0, 8, 8), first)
  list.image(s, first)
  list.image(s, new Picture(none, 4, 4))
  t.ok('two images of one picture are the same', list.same(0, 1, 1))
  t.ok('and of two pictures are not', !list.same(1, 2, 1))
  list.clear()
  list.glyphs(0, 0, 1, opaque(RED), 'one')
  list.glyphs(0, 8, 1, opaque(RED), 'two')
  list.glyphs(0, 0, 1, opaque(RED), 'one')
  list.glyphs(0, 8, 1, opaque(RED), 'two')
  list.glyphs(0, 0, 1, opaque(RED), 'one')
  list.glyphs(0, 8, 1, opaque(RED), 'ten')
  t.ok('runs of the same text are the same, wherever their bytes are', list.same(0, 2, 2))
  t.ok('and a second run of other text is not', !list.same(2, 4, 2))
}

const sizes = (t: Suite): void => {
  const s = new Shape()
  const painter = new CpuPainter()
  t.eqI32('a painter with no size has no pixels', painter.pixel(0, 0), 0)
  t.ok('a negative size is refused', !painter.resize(-1, 4) && !painter.resize(4, -1))
  t.ok('one with no area has no pixels', painter.resize(0, 4) && painter.pixel(0, 0) === 0)
  t.ok('it can be made larger later', painter.resize(SIDE, SIDE))
  painter.clear(WHITE)
  t.ok('the same size keeps the pixels', painter.resize(SIDE, SIDE) && painter.pixel(15, 15) === WHITE)
  t.ok('and so does a refused one', !painter.resize(1000000, 1000000) && painter.pixel(15, 15) === WHITE)
  painter.limit(-5, 2, 4, 99)
  painter.clear(RED)
  t.eqI32('a limit is cut to the picture', marked(painter), 56)
  const list = new DisplayList()
  list.fill(s.place(0, 0, 16, 16), opaque(BLUE))
  painter.draw(list)
  t.ok('and holds what is drawn', painter.pixel(3, 2) === BLUE && painter.pixel(4, 2) === WHITE && painter.pixel(3, 1) === WHITE)
}

export const main = (): i32 => {
  const t = new Suite('ui_paint_list')
  numbers(t)
  gone(t)
  stops(t)
  pairs(t)
  pictures(t)
  sameness(t)
  sizes(t)
  return t.done()
}
