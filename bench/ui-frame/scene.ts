// The reference scene of WP92's 240 Hz budget: a settings panel of about 2,000 nodes, a
// list of 1,000,000 rows, and a HUD over both. `main.ts` times it, and `ui-pixels/frame.js`
// of tests/ counts its draw calls and its memory.
import { monotonicNanos } from "nish:process"
import { wrappingAdd, wrappingSub } from "nish:unsafe"
import { Font } from "nish/font/ttf"
import { Rt, Signal, signal, Store, TextBuf } from "nish/signals"
import { Controls, makeControls } from "nish/ui/controls"
import { Input } from "nish/ui/events"
import { makeUi, Ui, UiError, UiNode } from "nish/ui/node"
import { Paint } from "nish/ui/paint"
import { GpuPainter } from "nish/ui/paint-gpu"
import { Face } from "nish/ui/text"
import { darkTheme, lightTheme, Theme } from "nish/ui/theme"
import {
  UI_GPU,
  UI_GPU_BATCH_COUNT,
  UI_GPU_QUAD_COUNT,
  UI_GPU_READY,
  UI_GPU_SHOW,
  UI_GPU_UPLOAD_COUNT,
} from "nish/ui/ui-shader"
import { Row, VirtualList, virtualList } from "nish/ui/virtual-list"

/** The size of the window, in pixels: all of the scene shows at once. */
export const WIDTH: i32 = 2560
export const HEIGHT: i32 = 1440

const COLUMNS: i32 = 10
const LINES: i32 = 48
const LINE_HIGH: i32 = 28
const LINE_WIDE: i32 = 200
const LABEL_WIDE: i32 = 84
const LIST_WIDE: i32 = 500
const ROWS: i32 = 1000000
const ROW_HIGH: i32 = 24

const HEALTH: i32 = 100
const LOW: i32 = 25
const POINT_WIDE: i32 = 3
const BAR_HIGH: i32 = 20
const PAD: i32 = 6
const HALF: f64 = 0.5

const STORE = new Array<Store<Row> | null>(1)

const update = (_rt: Rt, node: i32): boolean => STORE[0]?.update(node) ?? false

const title = (row: Row, out: TextBuf): void => {
  out.str("item ")
  out.i32(row.index.get())
}

const buildRow = (row: Row): UiNode => {
  const store = STORE[0]
  const ui = row.ui
  const line = ui.row().itemsCenter().gap(8).height(ROW_HIGH)
  line.child(ui.row().width(16).height(16).rounded(4).background(0x4060a0))
  const text = ui.text("").fontSize(12).grow(1.0).color(0x607080)
  if (store !== null) {
    text.bindText(store.computedStr(row, title))
  }
  return line.child(text)
}

const barWide = (health: Signal<i32>): i32 => {
  const points = health.get()
  return points > 0 && points <= HEALTH ? points * POINT_WIDE : 0
}

const barColour = (health: Signal<i32>): i32 => (health.get() <= LOW ? 0xff0000 : 0x00ff00)

const paper = (theme: Signal<Theme>): i32 => theme.get().surface

// A light and a dark theme differ in their colours alone, which lays nothing out. The
// second one has larger text and corners too, so a swap lays out again the
// controls that are sized by their text, and what is around them.
const secondTheme = (): Theme => {
  const theme = darkTheme()
  theme.fontSizeMd += 1
  theme.radiusMd += 1
  return theme
}

/** What one kind of frame does before it is laid out and encoded. */
export type Change = (scene: Scene, k: i32) => void

/** The scene, with the painter it is encoded by. */
export class Scene {
  readonly rt: Rt
  readonly ui: Ui
  readonly input: Input
  readonly paint: Paint
  readonly painter: GpuPainter
  readonly list: VirtualList
  readonly health: Signal<i32>
  readonly themes: readonly Theme[]
  /** The frames the painter did not take. */
  refused: i32

  constructor(rt: Rt, font: Font) {
    this.rt = rt
    const ui = makeUi(rt)
    ui.font(new Face(font))
    this.ui = ui
    this.input = new Input(ui)
    this.paint = new Paint(ui)
    this.themes = [lightTheme(), secondTheme()]
    this.health = signal(rt, HEALTH)
    this.refused = 0
    const rows = new Store<Row>(rt, rt.addStore(update))
    STORE[0] = rows
    this.list = virtualList(ui, signal(rt, ROWS), ROW_HIGH, buildRow)
    this.list.view.width(LIST_WIDE).height(HEIGHT)
    // No window runs here, so the scene says a device is ready, as the runner would.
    this.painter = new GpuPainter()
    UI_GPU[UI_GPU_READY] = 1
    this.painter.resize(WIDTH, HEIGHT)
    this.build()
  }

  private build(): void {
    const { rt, ui, health } = this
    const colours = new Store<Signal<Theme>>(rt, rt.addStore(themed))
    THEMED[0] = colours
    const bars = new Store<Signal<i32>>(rt, rt.addStore(barred))
    BARS[0] = bars
    const controls = makeControls(ui)
    const page = ui.row().width(WIDTH).height(HEIGHT).gap(8)
    page.bindBackground(colours.computedI32(ui.theme(), paper))
    for (let c: i32 = 0; c < COLUMNS; c++) {
      const column = ui.column().width(LINE_WIDE).height(HEIGHT)
      for (let i: i32 = 0; i < LINES; i++) {
        column.child(this.line(controls, i))
      }
      page.child(column)
    }
    page.child(this.list.view)
    const bar = ui
      .row()
      .height(BAR_HIGH)
      .bindWidth(bars.computedI32(health, barWide))
      .bindBackground(bars.computedI32(health, barColour))
    const hud = ui
      .row()
      .absolute()
      .left(16)
      .top(16)
      .width(HEALTH * POINT_WIDE + PAD * 2)
      .height(BAR_HIGH + PAD * 2)
      .padding(PAD)
      .background(0)
      .child(bar)
    page.child(hud)
    ui.viewport(WIDTH, HEIGHT, 1.0)
  }

  // One setting: its name, and one of five controls.
  private line(controls: Controls, i: i32): UiNode {
    const { rt, ui } = this
    const line = ui.row().height(LINE_HIGH).itemsCenter()
    line.child(controls.text("A setting").width(LABEL_WIDE))
    const kind = i % 5
    if (kind === 0) {
      return line.child(controls.toggle(signal(rt, i % 2 === 0)))
    }
    if (kind === 1) {
      return line.child(controls.checkbox(signal(rt, i % 2 === 0)))
    }
    if (kind === 2) {
      return line.child(controls.slider(signal(rt, HALF), 0.0, 1.0, 0.1).width(100))
    }
    return line.child(kind === 3 ? controls.button("Apply") : controls.text("12 px"))
  }

  /** The time of one frame in nanoseconds: the change, its layout and its encoding. */
  frame(change: Change, k: i32): i64 {
    const start = monotonicNanos()
    change(this, k)
    this.ui.dirty.frame()
    this.paint.update(WIDTH, HEIGHT, 1.0)
    if (!this.painter.repaint(this.paint)) {
      this.refused = wrappingAdd(this.refused, 1)
    }
    const end = monotonicNanos()
    // What the runner does with the frame, which is the GPU's half and not timed.
    UI_GPU[UI_GPU_SHOW] = 0
    UI_GPU[UI_GPU_UPLOAD_COUNT] = 0
    return wrappingSub(end, start)
  }

  /** The draw calls of the last frame. */
  draws(): i32 {
    return UI_GPU[UI_GPU_BATCH_COUNT]
  }

  /** The quads of the last frame. */
  quads(): i32 {
    return UI_GPU[UI_GPU_QUAD_COUNT]
  }

  /** Whether every setter and the list took what they were given. */
  isSound(): boolean {
    return this.refused === 0 && this.list.view.error === UiError.None
  }
}

const THEMED = new Array<Store<Signal<Theme>> | null>(1)
const themed = (_rt: Rt, node: i32): boolean => THEMED[0]?.update(node) ?? false

const BARS = new Array<Store<Signal<i32>> | null>(1)
const barred = (_rt: Rt, node: i32): boolean => BARS[0]?.update(node) ?? false

/** A value of the HUD changes: its bar gets another width. */
export const hud = (scene: Scene, k: i32): void => {
  scene.health.set(HEALTH - 1 - (k % 60))
}

/** The theme is swapped for one of another text size, so the controls sized by their text are laid out again. */
export const swap = (scene: Scene, k: i32): void => {
  scene.ui.theme().set(scene.themes[(k + 1) % 2])
}

/** The list scrolls by one row. */
export const scroll = (scene: Scene, _k: i32): void => {
  scene.input.wheel(0.0, toF64(ROW_HIGH))
}
