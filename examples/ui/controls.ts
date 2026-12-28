// The basic controls (WP92 S9): a panel of settings with a button, a checkbox, a
// toggle, a slider, an image and a text that follows them. Each works by mouse
// and by keyboard: Tab goes from one to the next, with a ring around the one that
// has the keyboard, Space or Enter clicks it, and the arrows move the slider.
// The same file runs natively, and in the browser under nish/page/gfx, which
// calls the exported `start` and `draw` itself.
//   NISH_GFX_PREFIX=build/gfx/linux-x86_64 nish examples/ui/controls.ts --link build/controls
//   ./build/controls
// The app has no `onEvent` and no painter: the runner finds the node an event is
// for, and draws the tree. It answers 77 when no GPU adapter answers.
// smoke: skip links SDL3 and wgpu-native, which the examples job does not install; tests/gfx.js runs it
import { App, runApp } from "nish/gfx"
import { GFX_RUN_WAIT_EVENTS } from "nish/gfx/clock"
import { Rt, Signal, Store, signal, TextBuf } from "nish/signals"
import { UiApp } from "nish/ui/app"
import { makeControls } from "nish/ui/controls"
import { Fit, makeUi, Ui, UiNode } from "nish/ui/node"

const WIDTH: i32 = 320
const HEIGHT: i32 = 320
const PAD: i32 = 16
const GAP: i32 = 16
const LABEL_WIDE: i32 = 144
// What the padding leaves right of a label.
const SLIDER_WIDE: i32 = 144
const ROW_HIGH: i32 = 28
const PICTURE_SIDE: i32 = 32

const INK: i32 = 0x1f2933
const HALF: f64 = 0.5
const FULL: f64 = 1

/** What the panel sets, and the clicks its button took. */
class Settings {
  app: UiApp
  clicks: Signal<i32>
  sound: Signal<boolean>
  dark: Signal<boolean>
  volume: Signal<f64>

  constructor(rt: Rt, app: UiApp) {
    this.app = app
    this.clicks = signal(rt, toI32(0))
    this.sound = signal(rt, true)
    this.dark = signal(rt, false)
    this.volume = signal(rt, HALF)
  }
}

const SETTINGS = new Array<Settings | null>(1)
const STORE = new Array<Store<Settings> | null>(1)

const update = (_rt: Rt, n: i32): boolean => STORE[0]?.update(n) ?? false

const count = (s: Settings): void => {
  const clicks = s.clicks.peek()
  if (clicks < 999) {
    s.clicks.set(clicks + 1)
  }
}

const saved = (s: Settings, out: TextBuf): void => {
  out.str("Saved: ")
  out.i32(s.clicks.get())
}

const loudness = (s: Settings, out: TextBuf): void => {
  if (s.sound.get()) {
    out.str("Volume: ")
    out.f64(Math.round(s.volume.get() * 100))
  } else {
    out.str("Muted")
  }
}

/** A square whose red grows to the right and whose green grows downwards. */
const picture = (): u8[] => {
  const rgba: u8[] = []
  for (let y: i32 = 0; y < PICTURE_SIDE; y++) {
    for (let x: i32 = 0; x < PICTURE_SIDE; x++) {
      rgba.push(toU8((x * 8) & 255))
      rgba.push(toU8((y * 8) & 255))
      rgba.push(160)
      rgba.push(255)
    }
  }
  return rgba
}

/** One line of the panel: what it is, then the control. */
const line = (ui: Ui, label: UiNode, control: UiNode): UiNode =>
  ui.row().height(ROW_HIGH).itemsCenter().child(label.width(LABEL_WIDE).color(INK)).child(control)

const makePanel = (): void => {
  const rt = new Rt()
  const store = new Store<Settings>(rt, rt.addStore(update))
  STORE[0] = store
  const ui = makeUi(rt)
  const controls = makeControls(ui)
  const app = new UiApp(ui)
  const s = new Settings(rt, app)
  SETTINGS[0] = s
  const save = controls.button("Save").onClick(store.handler(s, count))
  const page = ui.column().padding(PAD).gap(GAP)
  page.child(controls.text("Settings").fontSize(24).color(INK))
  page.child(line(ui, ui.text("").bindText(store.computedStr(s, saved)), save))
  page.child(line(ui, ui.text("Sound"), controls.checkbox(s.sound)))
  page.child(line(ui, ui.text("Dark mode"), controls.toggle(s.dark)))
  page.child(
    line(
      ui,
      ui.text("").bindText(store.computedStr(s, loudness)),
      controls.slider(s.volume, 0, FULL, 0.05).width(SLIDER_WIDE)
    )
  )
  page.child(
    controls.image(picture(), PICTURE_SIDE, PICTURE_SIDE).width(LABEL_WIDE).height(64).fit(Fit.Contain)
  )
}

/**
 * Draws the frame: the export nish/page/gfx calls by name.
 *
 * @param _alpha how far the frame lies past the last step, which a panel that never moves ignores
 */
export const draw = (_alpha: f64): void => {
  const s = SETTINGS[0]
  if (s !== null) {
    s.app.draw()
  }
}

const makeApp = (): App => {
  makePanel()
  const app = new App(draw)
  app.title = "nish-controls"
  app.width = WIDTH
  app.height = HEIGHT
  app.mode = GFX_RUN_WAIT_EVENTS
  return app
}

/**
 * Starts the panel: what nish/page/gfx calls in a page.
 *
 * @returns what `runApp` answers
 */
export const start = (): i32 => runApp(makeApp())

const told = (): string => {
  const s = SETTINGS[0]
  if (s === null) {
    return "none"
  }
  return `clicks ${s.clicks.peek()} sound ${s.sound.peek()} dark ${s.dark.peek()} volume ${s.volume.peek()}`
}

export const main = (): number => {
  const app = makeApp()
  const status = runApp(app)
  console.log(`controls status ${status} frames ${app.framesDrawn} waits ${app.waits} ${told()}`)
  return status
}
