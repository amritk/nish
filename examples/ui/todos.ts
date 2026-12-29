// A todo list on the idle loop (WP92 S4): std/ui's tree in a window that
// sleeps until something changes. Up and down move the selection, space or a
// click ticks a row. A ticked row is red until it is saved, and then green. The
// selected row is the brighter one.
// The same file runs natively, and in the browser under nish/page/gfx, which
// calls the exported `start` and `draw` itself.
//   NISH_GFX_PREFIX=build/gfx/linux-x86_64 nish examples/ui/todos.ts --link build/todos
//   ./build/todos
// The painter keeps a look for each row and reads a node again only when the
// frame lists it, so what a frame costs in reads is what changed. There is no
// text on the screen: std/ui has no font yet. It answers 77 when no GPU
// adapter answers.
// smoke: skip links SDL3 and wgpu-native, which the examples job does not install; tests/gfx.js runs it
import { App, runApp } from "nish/gfx"
import { GFX_RUN_WAIT_EVENTS } from "nish/gfx/clock"
import { Camera2D, SpriteBatch } from "nish/gfx/sprite"
import { Rt, Signal, Store, signal } from "nish/signals"
import {
  ACTION_PRESS,
  EVENT_KEY,
  EVENT_MOUSE,
  KEY_DOWN,
  KEY_SPACE,
  KEY_UP,
  MOUSE_LEFT,
  TermEvent,
} from "nish/term"
import { UiApp } from "nish/ui/app"
import { makeUi, Ui, UiNode } from "nish/ui/node"

const WIDTH: i32 = 96
const HEIGHT: i32 = 72
const ROWS: i32 = 3
const ROW_HIGH: i32 = 24
// The space between two rows, taken from the bottom of each.
const LINE: i32 = 2

// Typed constants: a bare literal handed to a method is a `number`.
const NONE: f64 = 0.0
const FULL: f64 = 1.0
const DARK: f64 = 0.1

// Where the count of reads stops.
const MOST_READS: i32 = 1000000

// What a row is.
const OPEN: i32 = 0
const TICKED: i32 = 1
const SAVED: i32 = 2

const GREY: i32 = 0x808080
const DIM: i32 = 0x404040
const DIM_GREEN: i32 = 0x008000
// Full or empty channels, which look the same in a window that stores sRGB.
const RED: i32 = 0xff0000
const GREEN: i32 = 0x00ff00

/** One thing to do. */
class Todo {
  index: i32
  /** `OPEN`, `TICKED` or `SAVED`. */
  state: Signal<i32>
  /** The index of the selected row, which every row reads. */
  picked: Signal<i32>

  constructor(rt: Rt, index: i32, picked: Signal<i32>) {
    this.index = index
    this.state = signal(rt, OPEN)
    this.picked = picked
  }
}

/** A row on the screen: what it shows, its node, and what the painter last read from it. */
class Look {
  todo: Todo
  node: UiNode
  red: f64 = 0
  green: f64 = 0
  blue: f64 = 0

  constructor(todo: Todo, node: UiNode) {
    this.todo = todo
    this.node = node
  }
}

/** The program's state. */
class Todos {
  app: UiApp
  picked: Signal<i32>
  looks: Look[] = []
  batch: SpriteBatch
  /** How many times the painter read a node. */
  reads: i32 = 0

  constructor(app: UiApp, picked: Signal<i32>) {
    this.app = app
    this.picked = picked
    this.batch = new SpriteBatch(new Camera2D(toF64(WIDTH), toF64(HEIGHT)))
  }
}

// Where the hooks find them: a function reference carries no state.
const STORE = new Array<Store<Todo> | null>(1)
const TODOS = new Array<Todos | null>(1)

const update = (_rt: Rt, node: i32): boolean => {
  const store = STORE[0]
  return store === null ? false : store.update(node)
}

const colour = (todo: Todo): i32 => {
  const state = todo.state.get()
  if (state === TICKED) {
    return RED
  }
  const selected = todo.picked.get() === todo.index
  if (state === SAVED) {
    return selected ? GREEN : DIM_GREEN
  }
  return selected ? GREY : DIM
}

const tick = (todo: Todo): void => {
  todo.state.set(todo.state.peek() === OPEN ? TICKED : OPEN)
}

const fire = (all: Todos, index: i32): void => {
  if (index < 0 || index >= toI32(all.looks.length)) {
    return
  }
  const click = all.looks[index].node.click
  if (click !== null) {
    click.fire()
  }
}

// The painter stretches HEIGHT over the window and an event counts in pixels, so
// a dense or resized window has taller rows than ROW_HIGH.
const rowAt = (all: Todos, y: i32): i32 => {
  const high = all.app.height
  return high <= 0 ? -1 : toI32((toF64(y) * toF64(HEIGHT)) / toF64(high) / toF64(ROW_HIGH))
}

const onEvent = (event: TermEvent): void => {
  const all = TODOS[0]
  if (all === null || event.action !== ACTION_PRESS) {
    return
  }
  const picked = all.picked.peek()
  if (event.type === EVENT_MOUSE) {
    // A turn of the wheel is a press too, of another button.
    if (event.button === MOUSE_LEFT) {
      fire(all, rowAt(all, event.y))
    }
  } else if (event.type === EVENT_KEY) {
    if (event.key === KEY_SPACE) {
      fire(all, picked)
    } else if (event.key === KEY_UP && picked > 0) {
      all.picked.set(picked - 1)
    } else if (event.key === KEY_DOWN && picked >= 0 && picked < ROWS - 1) {
      all.picked.set(picked + 1)
    }
  }
}

const channel = (rgb: i32, shift: i32): f64 => toF64((rgb >> (shift & 31)) & 255) / 255.0

const look = (all: Todos, changed: UiNode[]): void => {
  for (const node of changed) {
    for (const row of all.looks) {
      if (row.node === node) {
        row.red = channel(node.fill, 16)
        row.green = channel(node.fill, 8)
        row.blue = channel(node.fill, 0)
        const reads = all.reads
        if (reads >= 0 && reads < MOST_READS) {
          all.reads = reads + 1
        }
      }
    }
  }
}

const paint = (ui: Ui): void => {
  const all = TODOS[0]
  if (all === null) {
    return
  }
  look(all, ui.dirty.laidOut)
  look(all, ui.dirty.painted)
  // One batch, on one camera, for every frame: a new camera each time would keep its memory.
  const batch = all.batch
  batch.count = 0
  batch.clear(DARK, DARK, DARK)
  let y: f64 = NONE
  for (const row of all.looks) {
    batch.rect(NONE, y, toF64(row.node.widthPx), toF64(row.node.heightPx), row.red, row.green, row.blue, FULL)
    y += toF64(ROW_HIGH)
  }
  batch.end()
  // The save. It changes the tree while the frame is drawn, so it is on the
  // screen in the next one, which the change asks for.
  for (const row of all.looks) {
    const todo = row.todo
    if (todo.state.peek() === TICKED) {
      todo.state.set(SAVED)
    }
  }
}

const makeTodos = (): void => {
  const rt = new Rt()
  const store = new Store<Todo>(rt, rt.addStore(update))
  STORE[0] = store
  const ui = makeUi(rt)
  const picked = signal(rt, toI32(1))
  const app = new UiApp(ui)
  const all = new Todos(app, picked)
  // The painter stretches the rows over the window, so this program finds the row under a
  // click itself. The app's own input would find another, and tick a row twice.
  const page = ui.column().pointerEvents(false)
  for (let i: i32 = 0; i < ROWS; i++) {
    const todo = new Todo(rt, i, picked)
    const row = ui
      .row()
      .width(WIDTH)
      .height(ROW_HIGH - LINE)
      .bindBackground(store.computedI32(todo, colour))
      .onClick(store.handler(todo, tick))
      .tabIndex(-1)
    page.child(row)
    all.looks.push(new Look(todo, row))
  }
  app.painter = paint
  app.onEvent = onEvent
  TODOS[0] = all
}

/**
 * Draws the frame: the export nish/page/gfx calls by name.
 *
 * @param _alpha how far the frame lies past the last step, which a list that never moves ignores
 */
export const draw = (_alpha: f64): void => {
  const all = TODOS[0]
  if (all !== null) {
    all.app.draw()
  }
}

const makeApp = (): App => {
  makeTodos()
  const app = new App(draw)
  app.title = "nish-todos"
  app.width = WIDTH
  app.height = HEIGHT
  app.mode = GFX_RUN_WAIT_EVENTS
  return app
}

/**
 * Starts the list: what nish/page/gfx calls in a page.
 *
 * @returns what `runApp` answers
 */
export const start = (): i32 => runApp(makeApp())

export const main = (): number => {
  const app = makeApp()
  const status = runApp(app)
  const all = TODOS[0]
  const reads = all === null ? 0 : all.reads
  console.log(`todos status ${status} frames ${app.framesDrawn} waits ${app.waits} reads ${reads}`)
  return status
}
