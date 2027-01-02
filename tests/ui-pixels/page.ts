// Draws the pictures of the package `ui-shots` in a browser, for tests/gfx/checks/ui-page.js:
// the page asks for one by its number, and the next frame draws it with the CPU painter
// into `PIXELS`, and with the GPU painter into the canvas through runtime/page-gfx.mjs.
import { parseFont } from 'nish/font/ttf'
import { App, runApp } from 'nish/gfx'
import { wrappingAdd, wrappingMul } from 'nish:unsafe'
import { GpuPainter } from 'nish/ui/paint-gpu'
import { Shot, takeShots } from 'ui-shots'
import { takeHardShots } from 'ui-shots/hard'

const WHITE: i32 = 0xffffff
const SIDE: i32 = 320

// What the page and the program tell each other: the bytes of the font, which the page
// writes once; the picture asked for, from 1; the last one that the GPU painter drew;
// its size; how many frames it was handed back; and how many pictures there are.
const FONT_BYTES: i32 = 0
const ASKED: i32 = 1
const DRAWN: i32 = 2
const WIDE: i32 = 3
const HIGH: i32 = 4
const BACK: i32 = 5
const COUNT: i32 = 6
const TOLD = new Int32Array(8)
const FONT = new Array<u8>(16384)
const PIXELS = new Int32Array(102400)

// The painter, the picture it shows and the name of each one. The pictures are made again
// for each one asked for, because a change (`Shot.change`) is a closure, and root storage
// does not keep what a closure captures from one call of the page to the next. So nothing
// here runs the change of `shown`.
class Gallery {
  readonly gpu: GpuPainter = new GpuPainter()
  readonly names: string[] = []
  shown: Shot | null = null
}

const GALLERY = new Array<Gallery | null>(1)

const make = (bytes: i32): Shot[] => {
  const file: u8[] = []
  for (let i: i32 = 0; i < bytes && i < 16384; i++) {
    file.push(FONT[i])
  }
  const font = parseFont(file)
  if (font.isErr()) {
    return []
  }
  const shots = takeShots(font.value)
  for (const shot of takeHardShots(font.value)) {
    shots.push(shot)
  }
  return shots
}

// The pictures of one UI follow each other, and each changes what the one before it left.
const pick = (shots: readonly Shot[], at: i32): Shot | null => {
  if (at < 0 || at >= toI32(shots.length)) {
    return null
  }
  const asked = shots[at]
  const { screen } = asked
  for (let i: i32 = 0; i < at && i < toI32(shots.length); i++) {
    const earlier = shots[i]
    const before = earlier.screen
    if (screen !== null && before !== null && before.ui === screen.ui) {
      earlier.update()
      earlier.draw(false)
    }
  }
  asked.update()
  return asked
}

// What the CPU painter draws of it.
const keep = (shot: Shot): void => {
  const painter = shot.draw(false)
  TOLD[WIDE] = shot.wide
  TOLD[HIGH] = shot.high
  for (let y: i32 = 0; y < shot.high; y++) {
    for (let x: i32 = 0; x < shot.wide; x++) {
      const at: i32 = wrappingAdd(wrappingMul(y, shot.wide), x)
      if (at >= 0 && at < 102400) {
        PIXELS[at] = painter.pixel(x, y)
      }
    }
  }
}

const show = (shot: Shot, gpu: GpuPainter): boolean => {
  const { list, screen } = shot
  if (!gpu.resize(SIDE, SIDE)) {
    return false
  }
  return screen !== null ? gpu.repaint(screen.paint) : list !== null && gpu.draw(list, WHITE)
}

export const draw = (_alpha: f64): void => {
  const gallery = GALLERY[0]
  if (gallery === null) {
    return
  }
  const { names, gpu } = gallery
  if (TOLD[COUNT] === 0 && TOLD[FONT_BYTES] > 0) {
    for (const shot of make(TOLD[FONT_BYTES])) {
      names.push(shot.name)
    }
    TOLD[COUNT] = toI32(names.length)
  }
  const asked: i32 = TOLD[ASKED]
  if (asked < 1) {
    return
  }
  if (TOLD[BACK] === 0 && TOLD[DRAWN] !== asked) {
    const picked = pick(make(TOLD[FONT_BYTES]), wrappingAdd(asked, -1))
    if (picked !== null) {
      keep(picked)
    }
    gallery.shown = picked
    gpu.forget()
  }
  // A later frame shows the same picture again, which the page may read at any time.
  const { shown } = gallery
  if (shown !== null && show(shown, gpu)) {
    TOLD[DRAWN] = asked
  } else {
    TOLD[BACK] = wrappingAdd(TOLD[BACK], 1)
  }
}

/** The name of a picture, from 1. */
export const nameOf = (at: i32): string => {
  const gallery = GALLERY[0]
  if (gallery === null) {
    return ''
  }
  const { names } = gallery
  return at > 0 && at <= toI32(names.length) ? names[at - 1] : ''
}

export const start = (): i32 => {
  // Made here, because the page takes the shader when `start` returns.
  GALLERY[0] = new Gallery()
  const app = new App(draw)
  app.width = SIDE
  app.height = SIDE
  return runApp(app)
}

export const main = (): i32 => start()
