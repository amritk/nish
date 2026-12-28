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
  return t.done()
}
