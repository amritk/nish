// A heads-up display over a game (WP92 S4): std/ui's tree drawn after the
// game's own pass, in the same frame, while the loop keeps the game's rate. A
// ball crosses the window and costs a point of health each time it meets a
// wall; the bar at the top left shows the health, and turns red when it is low.
// The same file runs natively, and in the browser under nish/page/gfx, which
// calls the exported `start`, then `step` and `draw`, itself.
//   NISH_GFX_PREFIX=build/gfx/linux-x86_64 nish examples/ui/hud.ts --link build/hud
//   ./build/hud
// The game sets a signal from its step and never touches a node. `onEvent`
// stays null, which leaves the input to the game; this one reads none. It
// answers 77 when no GPU adapter answers.
// smoke: skip links SDL3 and wgpu-native, which the examples job does not install; tests/gfx.js runs it
import { App, runApp } from "nish/gfx"
import { Camera2D, SpriteBatch } from "nish/gfx/sprite"
import { Rt, Signal, Store, signal } from "nish/signals"
import { UiApp } from "nish/ui/app"
import { makeUi, Ui, UiNode } from "nish/ui/node"

const SIZE: i32 = 64
const SIDE: f64 = 64.0
const BALL: f64 = 16.0
// How far the ball moves in a step: 8 steps from one wall to the other.
const PACE: f64 = 6.0

const HEALTH: i32 = 5
const LOW: i32 = 2
const POINT_WIDE: i32 = 8
const BAR_HIGH: i32 = 4
const PAD: i32 = 2

const GREEN: i32 = 0x00ff00
const RED: i32 = 0xff0000
const SHADE: i32 = 0x000000

// Typed constants: a bare literal handed to a method is a `number`.
const NONE: f64 = 0.0
const FULL: f64 = 1.0
const DARK: f64 = 0.2

/** The game. Its `health` is all the display reads. */
class Game {
  x: f64 = 0
  pace: f64
  health: Signal<i32>

  constructor(rt: Rt) {
    this.pace = PACE
    this.health = signal(rt, HEALTH)
  }
}

/** The display: its nodes, and the frame both it and the game draw into. */
class Hud {
  app: UiApp
  panel: UiNode
  bar: UiNode
  batch: SpriteBatch

  constructor(app: UiApp, panel: UiNode, bar: UiNode) {
    this.app = app
    this.panel = panel
    this.bar = bar
    this.batch = new SpriteBatch(new Camera2D(SIDE, SIDE))
  }
}

// Where the hooks find them: a function reference carries no state.
const STORE = new Array<Store<Game> | null>(1)
const GAMES = new Array<Game | null>(1)
const HUDS = new Array<Hud | null>(1)

const update = (_rt: Rt, node: i32): boolean => {
  const store = STORE[0]
  return store === null ? false : store.update(node)
}

const barWide = (game: Game): i32 => {
  const health = game.health.get()
  return health > 0 && health <= HEALTH ? health * POINT_WIDE : 0
}

const colour = (game: Game): i32 => (game.health.get() <= LOW ? RED : GREEN)

const channel = (rgb: i32, shift: i32): f64 => toF64((rgb >> (shift & 31)) & 255) / 255.0

const box = (batch: SpriteBatch, node: UiNode, at: f64): void => {
  const rgb = node.fill
  const wide = toF64(node.widthPx)
  const high = toF64(node.heightPx)
  batch.rect(at, at, wide, high, channel(rgb, 16), channel(rgb, 8), channel(rgb, 0), node.alpha)
}

const paint = (_ui: Ui): void => {
  const hud = HUDS[0]
  if (hud === null) {
    return
  }
  const batch = hud.batch
  box(batch, hud.panel, NONE)
  box(batch, hud.bar, toF64(hud.panel.paddingPx))
}

const setup = (): void => {
  const rt = new Rt()
  const store = new Store<Game>(rt, rt.addStore(update))
  STORE[0] = store
  const game = new Game(rt)
  GAMES[0] = game
  const ui = makeUi(rt)
  const bar = ui
    .row()
    .height(BAR_HIGH)
    .bindWidth(store.computedI32(game, barWide))
    .bindBackground(store.computedI32(game, colour))
  const panel = ui
    .row()
    .width(HEALTH * POINT_WIDE + PAD * 2)
    .height(BAR_HIGH + PAD * 2)
    .padding(PAD)
    .background(SHADE)
    .child(bar)
  const app = new UiApp(ui)
  app.painter = paint
  HUDS[0] = new Hud(app, panel, bar)
}

/** Runs one fixed step of the game: the export nish/page/gfx calls by name. */
export const step = (): void => {
  const game = GAMES[0]
  if (game === null) {
    return
  }
  game.x += game.pace
  if (game.x <= NONE || game.x >= SIDE - BALL) {
    game.pace = -game.pace
    const health = game.health.peek()
    game.health.set(health > 0 ? health - 1 : HEALTH)
  }
}

/**
 * Draws the frame, the game first and the display over it: the export
 * nish/page/gfx calls by name.
 *
 * @param alpha how far the frame lies past the last step
 */
export const draw = (alpha: f64): void => {
  const game = GAMES[0]
  const hud = HUDS[0]
  if (game === null || hud === null) {
    return
  }
  // One batch, on one camera, for every frame: a new camera each time would keep its memory.
  const batch = hud.batch
  batch.count = 0
  batch.clear(DARK, DARK, DARK)
  batch.rect(game.x + game.pace * alpha, NONE, BALL, SIDE, NONE, NONE, FULL, FULL)
  hud.app.draw()
  batch.end()
}

const makeApp = (): App => {
  setup()
  const app = new App(draw)
  app.step = step
  app.title = "nish-hud"
  app.width = SIZE
  app.height = SIZE
  return app
}

/**
 * Starts the game: what nish/page/gfx calls in a page.
 *
 * @returns what `runApp` answers
 */
export const start = (): i32 => runApp(makeApp())

export const main = (): number => start()
