// nish/ui/atlas: where the glyphs go, which are taken out when the bitmap is full, and
// which part of it changed.
import { Outline } from 'nish/font/ttf'
import { Coverage } from 'nish/font/raster'
import { Suite } from 'nish/testing'
import { ATLAS_SIDE, drawGlyph, GlyphAtlas } from 'nish/ui/atlas'
import { fixture } from '../ui_text_lines/spell'

// The part that changed, as `left,top,right,bottom`, which is then clean.
const dirty = (atlas: GlyphAtlas): string => {
  const { dirtyLeft, dirtyTop, dirtyRight, dirtyBottom } = atlas
  atlas.clean()
  return `${dirtyLeft},${dirtyTop},${dirtyRight},${dirtyBottom}`
}

// Where a glyph is, as `x,y,width,height`.
const where = (atlas: GlyphAtlas, place: i32): string =>
  `${atlas.x(place)},${atlas.y(place)},${atlas.width(place)},${atlas.height(place)}`

// Whether the bitmap has a glyph where the atlas says, as it is drawn alone, with
// nothing in the column and the row after it.
const isThere = (atlas: GlyphAtlas, glyph: i32, quarter: i32, place: i32): boolean => {
  const out = new Coverage()
  drawGlyph(atlas.font, glyph, atlas.size(), quarter, new Outline(), out)
  const { alpha } = atlas
  const { width, height } = out
  const left = atlas.x(place)
  const top = atlas.y(place)
  if (atlas.width(place) !== width || atlas.height(place) !== height) {
    return false
  }
  if (atlas.left(place) !== out.left || atlas.top(place) !== out.top) {
    return false
  }
  for (let y: i32 = 0; y <= height; y++) {
    for (let x: i32 = 0; x <= width; x++) {
      if (toI32(alpha[(top + y) * ATLAS_SIDE + left + x]) !== toI32(out.at(x, y))) {
        return false
      }
    }
  }
  return true
}

const places = (t: Suite, small: GlyphAtlas): void => {
  const font = small.font
  const upper = font.glyphOf(65)
  const lower = font.glyphOf(120)
  t.eqStr('nothing changed yet', dirty(small), '0,0,0,0')
  small.frame = 1
  const first = small.find(upper, 0)
  t.eqStr('the first glyph is in the corner', where(small, first), '0,0,11,12')
  t.eqStr('and it and the gap changed', dirty(small), '0,0,12,13')
  t.eqBool('it is drawn there', isThere(small, upper, 0, first), true)
  t.eqI32('it is found again', small.find(upper, 0), first)
  t.eqStr('which changes nothing', dirty(small), '0,0,0,0')
  const shifted = small.find(upper, 2)
  t.eqBool('another quarter is another glyph', shifted !== first, true)
  t.eqBool('drawn half a pixel to the right', isThere(small, upper, 2, shifted), true)
  t.eqStr('beside it on the shelf', where(small, shifted), '12,0,11,12')
  t.eqStr('so only that part changed', dirty(small), '12,0,24,13')
  const low = small.find(lower, 0)
  t.eqStr('a low glyph fits on that shelf', where(small, low), '24,0,8,9')
  const dot = small.find(font.glyphOf(46), 0)
  t.eqStr('one that would waste it gets its own', where(small, dot), '0,16,2,3')
  t.eqStr('the changes add up', dirty(small), '0,0,33,20')
  t.eqBool('the first is still whole', isThere(small, upper, 0, first), true)
  const space = small.find(font.glyphOf(32), 0)
  t.eqStr('a glyph without ink has a place without a width', where(small, space), '0,0,0,0')
  small.frame = 2
  t.eqI32('the same every time', small.find(font.glyphOf(32), 0), space)
  t.eqStr('and changes nothing', dirty(small), '0,0,0,0')
  t.eqStr('no place is no size', where(small, -1), '0,0,0,0')
}

const refused = (t: Suite, small: GlyphAtlas): void => {
  const count = small.font.glyphCount
  small.frame = 2
  t.eqI32('a glyph the font lacks has no place', small.find(count, 0), -1)
  t.eqI32('nor has a bitmap', small.drawn.width, 0)
  small.find(1, 0)
  t.eqI32('one below 0', small.find(-1, 0), -1)
  t.eqI32('a quarter past the last', small.find(1, 4), -1)
  t.eqI32('one below 0', small.find(1, -1), -1)
  t.eqI32('nor that', small.drawn.width, 0)
  const huge = new GlyphAtlas(small.font, 1500)
  const glyph = small.font.glyphOf(77)
  huge.frame = 1
  t.eqI32('a glyph larger than the atlas has no place', huge.find(glyph, 0), -1)
  t.eqBool('but it is drawn', huge.drawn.width > ATLAS_SIDE, true)
  t.eqStr('elsewhere', dirty(huge), '0,0,0,0')
  huge.reset(2000)
  t.eqI32('nor has one that is only too high', huge.find(small.font.glyphOf(108), 0), -1)
  t.eqBool('which is narrow', huge.drawn.width < ATLAS_SIDE, true)
  huge.reset(2700)
  t.eqI32('nor one that is only too wide', huge.find(small.font.glyphOf(0x2013), 0), -1)
  t.eqBool('which is low', huge.drawn.height < ATLAS_SIDE, true)
  huge.reset(1000000)
  t.eqI32('nor has one that cannot be drawn', huge.find(glyph, 0), -1)
  t.eqI32('which is empty', huge.drawn.width, 0)
}

// Glyphs so large that a shelf holds a few, and the bitmap three shelves.
const evicted = (t: Suite, atlas: GlyphAtlas): void => {
  const { font } = atlas
  atlas.reset(400)
  t.eqStr('all of it changed at another size', dirty(atlas), '0,0,1024,1024')
  t.eqF64('which it has', atlas.size(), 400)
  const m = font.glyphOf(77)
  const h = font.glyphOf(72)
  const e = font.glyphOf(69)
  atlas.frame = 1
  const first = atlas.find(m, 0)
  t.eqStr('the first shelf', where(atlas, first), '0,0,284,285')
  atlas.find(m, 1)
  atlas.find(m, 2)
  atlas.frame = 2
  const second = atlas.find(h, 0)
  t.eqStr('the second', where(atlas, second), '0,288,219,285')
  for (let quarter: i32 = 1; quarter < 4; quarter++) {
    atlas.find(h, quarter)
  }
  atlas.frame = 3
  const third = atlas.find(e, 0)
  t.eqStr('the third', where(atlas, third), '0,576,181,285')
  for (let quarter: i32 = 1; quarter < 4; quarter++) {
    atlas.find(e, quarter)
  }
  // The first shelf is used again, so the second is the one that waited longest.
  atlas.frame = 4
  t.eqI32('a glyph that is there stays', atlas.find(m, 0), first)
  dirty(atlas)
  const next = atlas.find(font.glyphOf(87), 0)
  t.eqI32('a full bitmap empties the shelf that waited longest', atlas.y(next), 288)
  t.eqBool('and draws the glyph there', isThere(atlas, font.glyphOf(87), 0, next), true)
  t.eqBool('the shelf that is used is whole', isThere(atlas, m, 0, first), true)
  t.eqBool('and the one after it', isThere(atlas, e, 0, third), true)
  atlas.frame = 5
  const again = atlas.find(h, 0)
  t.eqBool('a glyph that was taken out is drawn again', isThere(atlas, h, 0, again), true)
}

const full = (t: Suite, atlas: GlyphAtlas): void => {
  const font = atlas.font
  atlas.reset(400)
  let last: i32 = 0
  let refused: i32 = 0
  const held: i32[] = []
  atlas.frame = 7
  for (let code: i32 = 65; code < 91 && last >= 0; code++) {
    last = atlas.find(font.glyphOf(code), 0)
    if (last >= 0) {
      held.push(last)
    } else {
      refused = code
    }
  }
  t.eqI32('a frame that needs more than fits is told', last, -1)
  // A to N fill the shelves there are, all in this frame.
  t.eqI32('by the first letter there is no room for, an O', refused, 79)
  let whole: i32 = 0
  for (let i: i32 = 0; i < toI32(held.length); i++) {
    whole += isThere(atlas, font.glyphOf(65 + i), 0, held[i]) ? 1 : 0
  }
  t.eqI32('and each glyph in front of it is where it was', whole, 14)
  t.eqBool('and the glyph is in `drawn`', atlas.drawn.width > 100, true)
  atlas.frame = 8
  t.eqBool('the next frame has room', atlas.find(font.glyphOf(90), 0) >= 0, true)
}

// Shelves for low glyphs, and then one that none of them can hold.
const tall = (t: Suite, atlas: GlyphAtlas): void => {
  const font = atlas.font
  atlas.reset(700)
  const dash = font.glyphOf(45)
  const wide = font.glyphOf(0x2014)
  atlas.frame = 1
  for (let quarter: i32 = 0; quarter < 4; quarter++) {
    atlas.find(dash, quarter)
    atlas.find(wide, quarter)
    atlas.find(font.glyphOf(95), quarter)
  }
  atlas.find(font.glyphOf(65), 0)
  const j = font.glyphOf(106)
  t.eqI32('no shelf is high enough, and each is in use', atlas.find(j, 0), -1)
  dirty(atlas)
  atlas.frame = 2
  const place = atlas.find(j, 0)
  t.eqStr('one frame later it starts over', `${atlas.x(place)},${atlas.y(place)}`, '0,0')
  t.eqBool('with the glyph', isThere(atlas, j, 0, place), true)
  t.eqStr('and all of it changed', dirty(atlas), '0,0,1024,1024')
  t.eqI32('nothing else is there', toI32(atlas.alpha[1023 * 1024]), 0)
}

export const main = (): i32 => {
  const t = new Suite('ui_atlas_shelves')
  const font = fixture()
  if (font === null) {
    t.fail('the font is read', 'it is not')
    return t.done()
  }
  const atlas = new GlyphAtlas(font, 16)
  places(t, atlas)
  refused(t, atlas)
  evicted(t, atlas)
  full(t, atlas)
  tall(t, atlas)
  return t.done()
}
