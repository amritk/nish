// nish/ui/paint: the image of a node, by its pixels. `fit` stretches it, shows all
// of it or fills the box with it, and none of it is drawn outside the padding.
import { Rt } from 'nish/signals'
import { Suite } from 'nish/testing'
import { makeControls } from 'nish/ui/controls'
import { Fit, makeUi, Ui, UiNode } from 'nish/ui/node'
import { Paint } from 'nish/ui/paint'
import { CpuPainter } from 'nish/ui/paint-cpu'

const SIDE: i32 = 24

// A red pixel, two green ones and a blue one, twice.
const rgba = (): u8[] => [
  255, 0, 0, 255, 0, 255, 0, 255, 0, 255, 0, 255, 0, 0, 255, 255,
  255, 0, 0, 255, 0, 255, 0, 255, 0, 255, 0, 255, 0, 0, 255, 255,
]

// The colour that a pixel has most of: `.` is the window and `-` the node's background.
const letter = (rgb: i32): string => {
  const r = (rgb >> 16) & 255
  const g = (rgb >> 8) & 255
  const b = rgb & 255
  if (r === g && g === b) {
    return r === 0 ? '.' : '-'
  }
  if (r > g && r > b) {
    return 'R'
  }
  return g > b ? 'G' : 'B'
}

const across = (screen: CpuPainter, y: i32): string => {
  const found: string[] = []
  for (let x: i32 = 0; x < SIDE; x++) {
    found.push(letter(screen.pixel(x, y)))
  }
  return found.join('')
}

// Where one colour is and nothing else is mixed in, so an edge between two pixels shows as `?`.
const exact = (rgb: i32): string => {
  if (rgb === 0) {
    return '.'
  }
  if (rgb === 0x808080) {
    return '-'
  }
  return rgb === 0xff0000 ? 'R' : '?'
}

const exactly = (screen: CpuPainter, isDown: boolean): string => {
  const found: string[] = []
  for (let i: i32 = 0; i < SIDE; i++) {
    found.push(exact(isDown ? screen.pixel(12, i) : screen.pixel(i, 12)))
  }
  return found.join('')
}

const down = (screen: CpuPainter, x: i32): string => {
  const found: string[] = []
  for (let y: i32 = 0; y < SIDE; y++) {
    found.push(letter(screen.pixel(x, y)))
  }
  return found.join('')
}

const show = (ui: Ui, paint: Paint, screen: CpuPainter): void => {
  ui.dirty.frame()
  paint.update(SIDE, SIDE)
  screen.repaint(paint)
}

// An image in a tree: `left` and `top` are from the corner of a parent.
const put = (ui: Ui, at: i32, side: i32): UiNode => {
  const n = makeControls(ui).image(rgba(), 4, 2)
  n.absolute().left(at).top(at).width(side).height(side).background(0x808080)
  ui.row().child(n)
  return n
}

// An image with nothing else to draw is damage of its own.
const checkBare = (t: Suite, screen: CpuPainter): void => {
  const ui = makeUi(new Rt())
  ui.viewport(24, 24, 1)
  const paint = new Paint(ui)
  paint.backdrop = 0
  const root = ui.row().width(24).height(24)
  show(ui, paint, screen)
  const n = makeControls(ui).image(rgba(), 4, 2)
  root.child(n.absolute().left(4).top(4).width(16).height(16))
  show(ui, paint, screen)
  t.eqStr('an image alone is drawn', across(screen, 12), '....RRRRGGGGGGGGBBBB....')
  t.ok('its damage is one rectangle', paint.damageCount === 1)
  t.ok('from its left edge', paint.damageLeft(0) === 4)
  t.ok('to its right one', paint.damageRight(0) === 20)
}

// A padding of 1 at 1.5 pixels each starts between two of them: 3 to 13 is 4.5 to 19.5.
const atEdges = (screen: CpuPainter, fit: Fit, isTall: boolean, isDown: boolean): string => {
  const ui = makeUi(new Rt())
  ui.viewport(16, 16, 1.5)
  const paint = new Paint(ui)
  paint.backdrop = 0
  const red: u8[] = [255, 0, 0, 255, 255, 0, 0, 255]
  const n = makeControls(ui).image(red, isTall ? 1 : 2, isTall ? 2 : 1).fit(fit)
  ui.row().child(n.absolute().left(2).top(2).width(12).height(12).padding(1).background(0x808080))
  show(ui, paint, screen)
  return exactly(screen, isDown)
}

const checkEdges = (t: Suite, screen: CpuPainter): void => {
  t.eqStr('a cover is cut at whole pixels', atEdges(screen, Fit.Cover, false, false), '...--RRRRRRRRRRRRRRR-...')
  t.eqStr('top and bottom', atEdges(screen, Fit.Cover, true, true), '...--RRRRRRRRRRRRRRR-...')
  t.eqStr('a contain ends on whole pixels', atEdges(screen, Fit.Contain, true, false), '...-----RRRRRRRR-----...')
  t.eqStr('down too', atEdges(screen, Fit.Contain, false, true), '...-----RRRRRRRR-----...')
}

export const main = (): i32 => {
  const t = new Suite('ui_paint_image')
  const screen = new CpuPainter()
  if (!screen.resize(SIDE, SIDE)) {
    return 1
  }
  const ui = makeUi(new Rt())
  ui.viewport(24, 24, 1)
  const paint = new Paint(ui)
  paint.backdrop = 0
  const n = put(ui, 4, 16)

  show(ui, paint, screen)
  t.eqStr('fill stretches it across', across(screen, 12), '....RRRRGGGGGGGGBBBB....')
  t.eqStr('and down', down(screen, 12), '....GGGGGGGGGGGGGGGG....')

  n.fit(Fit.Contain)
  show(ui, paint, screen)
  t.eqStr('contain shows its whole width', across(screen, 12), '....RRRRGGGGGGGGBBBB....')
  t.eqStr('and leaves the background above and below', down(screen, 12), '....----GGGGGGGG----....')

  n.fit(Fit.Cover)
  show(ui, paint, screen)
  t.eqStr('cover cuts its two ends off', across(screen, 12), '....GGGGGGGGGGGGGGGG....')
  t.eqStr('and fills the height', down(screen, 12), '....GGGGGGGGGGGGGGGG....')

  n.padding(4)
  show(ui, paint, screen)
  t.eqStr('cover stays inside the padding', across(screen, 12), '....----GGGGGGGG----....')
  t.eqStr('on each side', down(screen, 12), '....----GGGGGGGG----....')

  n.borderLeft(2).color(0xff0000)
  show(ui, paint, screen)
  t.eqStr('and inside the border', across(screen, 12), '....RR----GGGGGG----....')

  // From 3 to 13 at 1.5 pixels each is 4.5 to 19.5, which rounds as the background does.
  const dense = makeUi(new Rt())
  dense.viewport(16, 16, 1.5)
  put(dense, 3, 10)
  const sharp = new Paint(dense)
  sharp.backdrop = 0
  show(dense, sharp, screen)
  t.eqStr('a scale rounds it to whole pixels', across(screen, 12), '.....RRRRGGGGGGGBBBB....')
  t.eqStr('down too', down(screen, 12), '.....GGGGGGGGGGGGGGG....')
  checkBare(t, screen)
  checkEdges(t, screen)
  return t.done()
}
