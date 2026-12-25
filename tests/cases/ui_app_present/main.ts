// nish/ui/app: with no painter of the program's own, the runner is given the picture.
import { GFX_FRAMEBUFFER, GFX_FRAMEBUFFER_WINDOW } from 'nish/gfx/framebuffer'
import { GFX_FRAME } from 'nish/gfx/sprite'
import { Rt } from 'nish/signals'
import { Suite } from 'nish/testing'
import { UiApp } from 'nish/ui/app'
import { makeUi, Ui } from 'nish/ui/node'

const RED: i32 = 0xff0000
const WHITE: i32 = 0xffffff

// A painter that presents nothing, so what is presented would be the app's. It leaves a mark that it was called.
const marks = (_ui: Ui): void => {
  GFX_FRAMEBUFFER[0] = 0x123456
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
  app.painter = marks
  start()
  app.draw()
  t.ok('a painter of its own is called in its place', has(0, 0) && GFX_FRAMEBUFFER[0] === 0x123456)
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

// How many of 100 frames, each of another width than the one before, took memory for a picture. The arena gives none of it back.
const kept = (app: UiApp, isDrag: boolean): i32 => {
  let count: i32 = 0
  for (let i: i32 = 0; i < 100; i++) {
    GFX_FRAMEBUFFER_WINDOW[0] = isDrag ? 22 + i : (i % 2 === 0 ? 20 : 21)
    const before = Arena.mark()
    app.draw()
    // 20 by 8 pixels are 640 bytes.
    if (toF64(Arena.mark()) - toF64(before) >= 640) {
      count++
    }
  }
  return count
}

// The pictures are small: the arena puts a large array where its mark does not show it.
const resizes = (t: Suite): void => {
  const app = new UiApp(makeUi(new Rt()))
  app.ui.row().width(20).height(8).background(RED)
  GFX_FRAMEBUFFER_WINDOW[1] = 8
  // The first turn makes room for both sizes.
  kept(app, false)
  t.ok('a window that goes back and forth between two sizes takes no memory for a picture', kept(app, false) === 0)
  const steps = kept(app, true)
  t.ok('and one dragged larger takes some a few times and not at each step', app.paint.damageRight(0) === 121 && steps > 0 && steps < 10)
}

// No runner takes a picture this large here, so what is read is the damage: the whole of a picture of a new size.
const caps = (t: Suite): void => {
  const app = new UiApp(makeUi(new Rt()))
  const { list } = app.paint
  const drawn = (width: i32, height: i32): boolean => app.paint.damageRight(0) === width && app.paint.damageBottom(0) === height
  const board = app.ui.row().width(3840).height(2160).background(RED)
  for (let i: i32 = 0; i < 3; i++) {
    board.child(app.ui.row().width(17).height(17).background(0x0000ff))
  }
  GFX_FRAMEBUFFER_WINDOW[0] = 3840
  GFX_FRAMEBUFFER_WINDOW[1] = 2048
  app.draw()
  t.ok('a window the runner takes has a picture of its own size', drawn(3840, 2048))
  GFX_FRAMEBUFFER_WINDOW[1] = 2160
  app.draw()
  t.ok('a larger one has a picture made smaller, of the same proportions', drawn(3739, 2103))
  t.ok('which the nodes are made smaller with', list.num(1, 2) === 3739 && list.num(1, 3) === 2103)
  t.ok('and still touch where they touched', list.num(3, 0) === 17 && list.num(3, 0) + list.num(3, 2) === list.num(4, 0))
  t.ok('while the layout keeps the pixels of the window', board.w() === 3840 && board.h() === 2160)
}

export const main = (): i32 => {
  const t = new Suite('ui_app_present')
  presents(t)
  fills(t)
  resizes(t)
  caps(t)
  return t.done()
}
