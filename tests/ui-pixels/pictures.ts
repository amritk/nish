// The pictures of tests/ui-pixels/*.png: one for each display-list op, one for
// each kind of clip, and one for each way that damage is found. Each is printed
// as a line `picture <name> <width> <height>` and then a line for each row, six
// hex digits to a pixel. The section `ui_paint` (tests/suite/gfx.js) compares
// them with the PNG of the same name, and UPDATE_GOLDENS=1 writes the PNGs.
import { Rt, signal } from 'nish/signals'
import { makeControls } from 'nish/ui/controls'
import { DisplayList, opaque, Picture, Shape } from 'nish/ui/display-list'
import { Input } from 'nish/ui/events'
import { makeUi, Ui, UiNode } from 'nish/ui/node'
import { Paint } from 'nish/ui/paint'
import { CpuPainter } from 'nish/ui/paint-cpu'
import { Face, TextLines } from 'nish/ui/text'
import { darkTheme } from 'nish/ui/theme'
import { fixture } from '../cases/ui_text_lines/spell'

const WIDE: i32 = 48
const HIGH: i32 = 32
const WHITE: i32 = 0xffffff
// What the damage pictures put over the last frame, so that what is not drawn again shows.
const KEPT: i32 = 0xff00ff
const HEX: string = '0123456789abcdef'

const RED: u32 = 0xffd03030
const BLUE: u32 = 0xff2050c0
const BLACK: u32 = 0xff000000
const WHITE_PAINT: u32 = 0xffffffff
const CLEAR: u32 = 0
const HALF_GREEN: u32 = 0x8020a040

const print = (name: string, painter: CpuPainter, width: i32, height: i32): void => {
  console.log(`picture ${name} ${width} ${height}`)
  for (let y: i32 = 0; y < height; y++) {
    const row: string[] = []
    for (let x: i32 = 0; x < width; x++) {
      const rgb = painter.pixel(x, y)
      for (let shift: i32 = 20; shift >= 0; shift -= 4) {
        const digit = (rgb >> (shift & 31)) & 15
        row.push(HEX.substring(digit, digit + 1))
      }
    }
    console.log(row.join(''))
  }
}

const show = (name: string, list: DisplayList): void => {
  const painter = new CpuPainter()
  if (painter.resize(WIDE, HIGH)) {
    painter.clear(WHITE)
    painter.draw(list)
    print(name, painter, WIDE, HIGH)
  }
}

const rects = (list: DisplayList): void => {
  const s = new Shape()
  list.fill(s.place(4, 4, 20, 12), RED)
  // Half a pixel on each side, then one pixel's worth of a hair line.
  list.fill(s.place(28.5, 4.5, 15, 11), BLUE)
  list.fill(s.place(4, 20.25, 40, 0.5), BLACK)
  list.fill(s.place(12, 10, 24, 18), HALF_GREEN)
}

const rounded = (list: DisplayList): void => {
  const s = new Shape()
  list.fill(s.place(3, 3, 26, 26).corners(0, 4, 13, 8), RED)
  // Radii that do not fit are made smaller together, so this one is a capsule.
  list.fill(s.place(33, 4, 10, 24).round(100), BLUE)
}

const borders = (list: DisplayList): void => {
  const s = new Shape()
  list.border(s.place(2, 3, 20, 26).round(7), 1, 1, 1, 1, BLACK)
  list.border(s.place(25, 3, 20, 26).corners(10, 0, 6, 2), 6, 2, 1, 4, BLUE)
  list.border(s.place(7, 10, 10, 10).round(0), 0, 0, 0, 3, RED)
}

const gradients = (list: DisplayList): void => {
  const s = new Shape()
  list.gradient(s.place(2, 2, 20, 28), 180)
  list.stop(0, RED)
  list.stop(0.25, BLUE)
  list.stop(0.5, opaque(0xf0d040))
  list.stop(1, HALF_GREEN)
  list.gradient(s.place(26, 2, 20, 28).round(8), 45)
  list.stop(0.2, BLACK)
  list.stop(0.8, WHITE_PAINT)
}

const shadows = (list: DisplayList): void => {
  const s = new Shape()
  list.shadow(s.place(8, 7, 14, 18).round(4), 8, 0xc0000000)
  list.fill(s.place(8, 5, 14, 18).round(4), WHITE_PAINT)
  // No blur: the shape itself.
  list.shadow(s.place(32, 8, 10, 16).round(3), 0, HALF_GREEN)
}

const arcs = (list: DisplayList): void => {
  list.arc(12, 16, 10, 6, -90, 120, RED)
  list.arc(12, 16, 10, 6, 30, 240, 0x40000000)
  // Past half a turn, a pie with no hole, and a whole ring.
  list.arc(35, 9, 7, 0, 0, 300, BLUE)
  list.arc(35, 24, 6, 3, 45, 360, BLACK)
}

const glyphs = (list: DisplayList): void => {
  list.glyphs(2, 2, 1, BLACK, 'Ag 0?')
  list.glyphs(2, 12, 1.5, BLUE, 'Nish')
  // A byte that the font lacks, and half a pixel to the right.
  list.glyphs(2.5, 24, 0.75, RED, 'half\tpx')
}

const images = (list: DisplayList): void => {
  const s = new Shape()
  const pixels: u32[] = []
  for (let i: i32 = 0; i < 16; i++) {
    const x: i32 = i & 3
    const y: i32 = i >> 2
    pixels.push(((x + y) & 1) === 0 ? RED : y > 1 ? CLEAR : BLUE)
  }
  const picture = new Picture(pixels, 4, 4)
  list.image(s.place(2, 2, 4, 4), picture)
  list.image(s.place(8, 2, 24, 28), picture)
  list.image(s.place(35, 10, 12, 12).round(6), picture)
}

const clips = (list: DisplayList): void => {
  const s = new Shape()
  list.pushClip(s.place(4, 4, 30, 20))
  list.fill(s.place(0, 0, 48, 32), RED)
  list.pushClip(s.place(20.5, 10.5, 24, 20))
  list.fill(s.place(0, 0, 48, 32), BLUE)
  list.popClip()
  list.fill(s.place(6, 6, 4, 40), BLACK)
  list.popClip()
  list.fill(s.place(40, 26, 6, 4), BLACK)
}

const roundClips = (list: DisplayList): void => {
  const s = new Shape()
  list.pushClip(s.place(4, 3, 26, 26).round(13))
  list.fill(s.place(0, 0, 48, 32).round(0), RED)
  list.pushClip(s.place(16, 8, 28, 16).corners(8, 0, 0, 4))
  list.gradient(s.place(0, 0, 48, 32).round(0), 90)
  list.stop(0, BLUE)
  list.stop(1, WHITE_PAINT)
  list.popClip()
  list.glyphs(6, 12, 1, WHITE_PAINT, 'clip')
  list.popClip()
}

// One op of each other kind across an edge that the clip makes soft.
const softClips = (list: DisplayList): void => {
  const s = new Shape()
  list.pushClip(s.place(1, 1, 21, 14).round(7))
  list.border(s.place(0, 0, 24, 16).round(0), 4, 4, 4, 4, RED)
  list.popClip()
  list.pushClip(s.place(25, 1, 21, 14).round(7))
  list.shadow(s.place(25, 1, 21, 14), 4, BLACK)
  list.popClip()
  list.pushClip(s.place(2.5, 18.5, 18, 11))
  list.arc(11, 24, 10, 3, 0, 360, BLUE)
  list.popClip()
  list.pushClip(s.place(26, 17, 19, 14).round(7))
  const dot: u32[] = []
  dot.push(BLUE)
  list.image(s.place(24, 16, 24, 16).round(0), new Picture(dot, 1, 1))
  list.glyphs(24, 16, 2, WHITE_PAINT, 'MM')
  list.popClip()
}

const opacities = (list: DisplayList): void => {
  const s = new Shape()
  list.pushOpacity(0.5)
  list.fill(s.place(3, 3, 22, 18), RED)
  list.pushOpacity(0.5)
  list.fill(s.place(14, 10, 22, 18), BLUE)
  list.popOpacity()
  list.fill(s.place(38, 3, 7, 26), BLACK)
  list.popOpacity()
  list.fill(s.place(3, 26, 6, 4), BLACK)
}

/** A tree, the display list made from it and its picture. */
class Screen {
  ui: Ui
  paint: Paint
  painter: CpuPainter = new CpuPainter()
  wide: i32
  high: i32

  constructor(ui: Ui, wide: i32, high: i32) {
    this.ui = ui
    this.wide = wide
    this.high = high
    this.paint = new Paint(ui)
  }

  frame(): void {
    const { ui, paint, painter } = this
    ui.dirty.frame()
    paint.update(this.wide, this.high)
    painter.repaint(paint)
  }

  /** Draws a frame, but over `KEPT` in place of the last one. What stays that colour was not drawn again. */
  over(): void {
    if (this.painter.resize(this.wide, this.high)) {
      this.painter.clear(KEPT)
    }
    this.frame()
  }

  print(name: string): void {
    print(name, this.painter, this.wide, this.high)
  }
}

const screenOf = (wide: i32, high: i32): Screen | null => {
  const screen = new Screen(makeUi(new Rt()), wide, high)
  return screen.painter.resize(wide, high) ? screen : null
}

const makeScreen = (): Screen | null => screenOf(WIDE, HIGH)

const square = (ui: Ui, left: i32, top: i32, rgb: i32): UiNode =>
  ui.row().absolute().left(left).top(top).width(8).height(8).background(rgb)

const damage = (): void => {
  const screen = makeScreen()
  if (screen === null) {
    return
  }
  const { ui } = screen
  const still = square(ui, 36, 20, 0x202020)
  const turned = square(ui, 4, 4, 0xd03030)
  const moved = square(ui, 16, 18, 0x2050c0)
  ui.column().width(WIDE).height(HIGH).background(0xe0e0e0).child(still).child(turned).child(moved)
  screen.frame()
  screen.print('damage-first')
  turned.background(0x20a040)
  screen.over()
  screen.print('damage-paint')
  moved.left(24)
  screen.over()
  screen.print('damage-moved')
  screen.over()
  screen.print('damage-none')
  still.opacity(0.25)
  turned.width(3)
  screen.over()
  screen.print('damage-shrunk')
}

const tree = (): void => {
  const screen = makeScreen()
  if (screen === null) {
    return
  }
  const { ui } = screen
  ui.viewport(24, 16, 2)
  const label = ui.text('Hi').fontSize(8).color(0x2050c0).padding(1).border(1)
  const faint = ui.row().width(8).height(6).background(0xd03030).opacity(0.5)
  faint.child(ui.row().width(4).height(10).background(0))
  ui.row().width(24).height(16).padding(1).gap(1).background(0xf0f0d0).child(label).child(faint)
  screen.frame()
  screen.print('tree')
}

// Corners of the fill, of the border and of the image in it, then of the same boxes once
// nothing but their corners changed.
const corners = (): void => {
  const screen = makeScreen()
  if (screen === null) {
    return
  }
  const { ui } = screen
  const rgba: u8[] = []
  for (let i: i32 = 0; i < 16; i++) {
    rgba.push(208)
    rgba.push(toU8(i * 16))
    rgba.push(48)
    rgba.push(255)
  }
  const filled = ui.row().width(18).height(24).background(0x2050c0).rounded(4)
  const framed = makeControls(ui).image(rgba, 4, 4).width(18).height(24).border(2).color(0x20a040).rounded(6)
  ui.row().width(WIDE).height(HIGH).padding(4).gap(4).background(0xe0e0e0).child(filled).child(framed)
  screen.frame()
  screen.print('corners')
  filled.rounded(9)
  framed.rounded(0)
  screen.over()
  screen.print('corners-changed')
}

// Every control in each theme, with the ring of the focus round the toggle. The dark frame
// is drawn over `KEPT`, so a control that did not follow the theme shows.
const themes = (): void => {
  const screen = screenOf(136, 88)
  if (screen === null) {
    return
  }
  const { ui } = screen
  const make = makeControls(ui)
  const input = new Input(ui)
  const on = signal(ui.rt, true)
  const half: f64 = 0.5
  const volume = signal(ui.rt, half)
  const toggle = make.toggle(on)
  const page = ui.column().width(136).height(88).padding(8).gap(8).background(ui.theme().peek().surface)
  page.child(ui.row().gap(8).itemsCenter().child(make.button('Go')).child(make.text('Hi')))
  page.child(ui.row().gap(8).itemsCenter().child(make.checkbox(on)).child(toggle))
  page.child(make.slider(volume, 0, 1, 0.1).width(120))
  ui.dirty.frame()
  input.focus.focus(toggle)
  screen.frame()
  screen.print('theme-light')
  ui.theme().set(darkTheme())
  page.background(ui.theme().peek().surface)
  screen.over()
  screen.print('theme-dark')
}

// Text in a font of its own: broken and cut, at quarters of a pixel, too large for an
// atlas, and in more sizes than there are atlases for.
const fonts = (): void => {
  const font = fixture()
  if (font === null) {
    return
  }
  const face = new Face(font)
  const lines = makeScreen()
  if (lines !== null) {
    const { ui } = lines
    ui.font(face)
    const n = ui.text('AVé fox jumps over').fontSize(13).maxLines(2).color(0x2050c0)
    ui.column().width(WIDE).height(HIGH).background(0xf0f0d0).child(n)
    lines.frame()
    lines.print('font-lines')
  }
  const text = new TextLines()
  const list = new DisplayList()
  text.read(face, 'lt')
  text.fit(20, 100, 0)
  for (let i: i32 = 0; i < 4; i++) {
    list.typeset(toF64(i) * 11.25 + 1, 4, 1, BLACK, text)
  }
  text.read(face, 'g')
  text.fit(20, 100, 0)
  list.pushOpacity(0.5)
  list.typeset(20, 8, 1, RED, text)
  list.popOpacity()
  show('font-quarters', list)
  const large = makeScreen()
  if (large !== null) {
    const { ui } = large
    ui.font(face)
    const n = ui.text('o').fontSize(2100).absolute().left(-85).top(-1200).color(0x20a040)
    ui.row().width(WIDE).height(HIGH).child(n)
    large.frame()
    large.print('font-large')
  }
  const sizes = makeScreen()
  if (sizes !== null) {
    const { ui } = sizes
    ui.font(face)
    const board = ui.row().width(WIDE).height(HIGH)
    for (let i: i32 = 0; i < 10; i++) {
      board.child(ui.text('R').fontSize(8 + i).absolute().left((i % 5) * 9).top(i < 5 ? 0 : 12))
    }
    sizes.frame()
    sizes.print('font-sizes')
  }
}

export const main = (): i32 => {
  const list = new DisplayList()
  rects(list)
  show('rect', list)
  list.clear()
  rounded(list)
  show('rounded', list)
  list.clear()
  borders(list)
  show('border', list)
  list.clear()
  gradients(list)
  show('gradient', list)
  list.clear()
  shadows(list)
  show('shadow', list)
  list.clear()
  arcs(list)
  show('arc', list)
  list.clear()
  glyphs(list)
  show('glyphs', list)
  list.clear()
  images(list)
  show('image', list)
  list.clear()
  clips(list)
  show('clip', list)
  list.clear()
  roundClips(list)
  show('clip-round', list)
  list.clear()
  softClips(list)
  show('clip-soft', list)
  list.clear()
  opacities(list)
  show('opacity', list)
  tree()
  corners()
  themes()
  damage()
  fonts()
  return 0
}
