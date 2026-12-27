/**
 * `nish/ui/app` — runs a `nish/ui/node` tree on `nish/gfx`'s frame loop. The
 * first change since the last frame asks the loop for a frame, so an app in
 * `GFX_RUN_WAIT_EVENTS` sleeps while nothing changes.
 *
 *     import { signal, Rt } from "nish/signals"
 *     import { gfxTakeRedraw } from "nish/gfx/clock"
 *     import { UiApp } from "nish/ui/app"
 *     import { makeUi } from "nish/ui/node"
 *
 *     export const main = (): i32 => {
 *       const rt = new Rt()
 *       const app = new UiApp(makeUi(rt))
 *       const gap = signal(rt, 8)
 *       app.ui.row().bindGap(gap.ref)
 *       app.draw()
 *       gfxTakeRedraw()
 *       gap.set(12)
 *       return gfxTakeRedraw() ? 0 : 1
 *     }
 *
 * **In a window**, the program exports a `draw` that calls `UiApp.draw`, and
 * hands it to `runApp`. A user interface sets the `App`'s `mode` to
 * `GFX_RUN_WAIT_EVENTS`. A game leaves the mode alone, draws its own pass first
 * and then calls `UiApp.draw`, which puts the tree over the game in the same
 * frame. The program holds the `App` itself because in the browser the page
 * calls the hooks the program exports.
 *
 * **One frame** hands the waiting events to `onEvent`, lays out and paints what
 * is marked, and then calls `painter`. So a change an event makes is on the
 * screen in the frame the event caused. A change `painter` makes is not: it asks
 * for the next frame.
 *
 * `nish/ui/layout` gives each node its box. There is no painter yet, so a program
 * sets `painter` to draw the nodes itself.
 */

import { requestRedraw } from "../gfx/clock"
import { GFX_EVENT_WORDS, GFX_INPUT, gfxReadInput } from "../gfx/input"
import { ringFree } from "../host/ring"
import { TermEvent } from "../term"
import { Dirty } from "./dirty"
import { Ui } from "./node"

/**
 * What `UiApp.painter` holds. It is called once for each frame, after layout.
 * `ui.dirty.laidOut` and `ui.dirty.painted` are the nodes that changed. The
 * frame starts empty, so it draws the others too, from what it kept of them.
 */
export type Painter = (ui: Ui) => void

/** What `UiApp.onEvent` holds: called with each key, mouse and focus event, oldest first. */
export type OnEvent = (event: TermEvent) => void

const noPainter = (_ui: Ui): void => {
  // Nothing is drawn until the program sets one.
}

const wake = (_dirty: Dirty): void => {
  requestRedraw()
}

const already = (_dirty: Dirty): void => {
  // The frame being drawn has yet to lay out and paint, so it shows the change.
}

/** One `Ui`, on the frame loop. */
export class UiApp {
  /** The tree this draws. */
  readonly ui: Ui
  /** Draws the tree. It draws nothing until it is set. */
  painter: Painter
  /**
   * Given each event before the frame it caused is laid out. Leave it `null` in
   * a game that calls `gfxReadInput()` itself: an event is read once, so the two
   * would each see some of them.
   */
  onEvent: OnEvent | null = null
  /**
   * The frame's width in pixels, as the events last read left it: the unit an
   * event's `x` counts in. It is 0 until events are read, so a program with no
   * `onEvent` never has it.
   */
  width: i32 = 0
  /** The frame's height in pixels, the unit of an event's `y`. It is read with `width`. */
  height: i32 = 0
  private drawing: boolean = false

  /**
   * Connects a tree to the loop, by setting its `dirty.requestRedraw`.
   *
   * @param ui - the tree. What was marked before this gets its frame too.
   */
  constructor(ui: Ui) {
    this.ui = ui
    this.painter = noPainter
    ui.dirty.requestRedraw = wake
    if (ui.dirty.waiting) {
      requestRedraw()
    }
  }

  /**
   * Draws one frame of the tree. Call it once from the program's `draw`, after
   * whatever the tree is drawn over.
   *
   * @returns `false`, and does nothing, when `painter` or `onEvent` calls it: this frame is already being drawn.
   */
  draw(): boolean {
    if (this.drawing) {
      return false
    }
    this.drawing = true
    const dirty = this.ui.dirty
    // Without this, each event that changes something would cost a second, idle frame.
    const ask = dirty.requestRedraw
    dirty.requestRedraw = already
    const onEvent = this.onEvent
    // The read keeps about 1 KB of the arena each time, so a frame with nothing to read skips it (GFX-34).
    // An empty ring's head and tail are equal, which is all this asks: `ringSize` costs each idle frame a division.
    if (onEvent !== null && GFX_INPUT[0] !== GFX_INPUT[1]) {
      // A full ring may have refused a release, which is sent again only after this read. A waiting app has no
      // later frame to take it in.
      if (ringFree(GFX_INPUT) < GFX_EVENT_WORDS) {
        requestRedraw()
      }
      const input = gfxReadInput()
      this.width = input.width
      this.height = input.height
      for (const event of input.step.events) {
        onEvent(event)
      }
    }
    dirty.frame()
    dirty.requestRedraw = ask
    // What a measure function marked waits for the next frame, and asked `already` for it.
    if (dirty.waiting) {
      ask(dirty)
    }
    this.painter(this.ui)
    this.drawing = false
    return true
  }
}
