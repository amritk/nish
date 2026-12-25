// nish/ui/app: with no painter of the program's own, the runner is given the picture.
import { GFX_FRAMEBUFFER, GFX_FRAMEBUFFER_WINDOW } from 'nish/gfx/framebuffer'
import { GFX_FRAME } from 'nish/gfx/sprite'
import { Rt } from 'nish/signals'
import { Suite } from 'nish/testing'
import { UiApp } from 'nish/ui/app'
import { makeUi, Ui } from 'nish/ui/node'

const RED: i32 = 0xff0000
const WHITE: i32 = 0xffffff

const nothing = (_ui: Ui): void => {
  // A painter that draws nothing, so what is presented would be the app's.
}

// What the runner does at the start of a frame.
const start = (): void => {
  GFX_FRAME[4] = 0
  GFX_FRAME[5] = 0
  GFX_FRAMEBUFFER[0] = 0
}

const has = (width: f64, height: f64): boolean => GFX_FRAME[4] === width && GFX_FRAME[5] === height

const presents = (t: Suite): void => {
  const ui = makeUi(new Rt())
  const app = new UiApp(ui)
  const dot = ui.row().width(2).height(1).background(RED)
  start()
  app.draw()
  t.ok('with no window and no viewport nothing is presented', has(0, 0))
  ui.viewport(4, 3, 2)
  start()
  app.draw()
  t.ok('a viewport is presented in device pixels', has(8, 6))
  t.ok('with the node in it', GFX_FRAMEBUFFER[0] === RED && GFX_FRAMEBUFFER[11] === RED)
  t.ok('and the backdrop around it', GFX_FRAMEBUFFER[4] === WHITE && GFX_FRAMEBUFFER[16] === WHITE)
  start()
  app.draw()
  t.ok('a frame that changed nothing presents the same picture', has(8, 6) && GFX_FRAMEBUFFER[0] === RED)
  app.paint.backdrop = 0x102030
  app.draw()
  t.ok('the backdrop can be set', GFX_FRAMEBUFFER[4] === 0x102030)
  GFX_FRAMEBUFFER_WINDOW[0] = 5
  GFX_FRAMEBUFFER_WINDOW[1] = 4
  start()
  app.draw()
  t.ok('a viewport larger than the window is cut to it', has(5, 4) && GFX_FRAMEBUFFER[0] === RED)
  app.painter = nothing
  start()
  app.draw()
  t.ok('a painter of its own is called in its place', has(0, 0))
  app.painter = null
  dot.background(0x00ff00)
  app.draw()
  t.ok('and null brings the picture back, up to date', has(5, 4) && GFX_FRAMEBUFFER[0] === 0x00ff00)
}

const fills = (t: Suite): void => {
  const ui = makeUi(new Rt())
  const app = new UiApp(ui)
  ui.row().width(100).height(100).background(RED)
  GFX_FRAMEBUFFER_WINDOW[0] = 7
  GFX_FRAMEBUFFER_WINDOW[1] = 3
  start()
  app.draw()
  t.ok('with no viewport the picture is as large as the window', has(7, 3) && GFX_FRAMEBUFFER[20] === RED)
  ui.viewport(0, 3, 1)
  start()
  app.draw()
  ui.viewport(3, 0, 1)
  app.draw()
  t.ok('a viewport with no area presents nothing', has(0, 0))
}

export const main = (): i32 => {
  const t = new Suite('ui_app_present')
  presents(t)
  fills(t)
  return t.done()
}
