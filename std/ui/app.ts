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
 * `GFX_RUN_WAIT_EVENTS`. A game leaves the mode alone, sets `painter`, draws its
 * own pass first and then calls `UiApp.draw`, so the tree is over the game in
 * the same frame. The program holds the `App` itself because in the browser the
 * page calls the hooks the program exports.
 *
 * **One frame** hands the waiting events to `onEvent`, lays out what is marked,
 * and then draws. So a change an event makes is on the screen in the frame the
 * event caused.
 *
 * **What draws** is `nish/ui/paint-gpu` in a window whose frame can take it, and
 * `nish/ui/paint-cpu` everywhere else: in a terminal, on a frame that also has a
 * `scene` or a `post` hook, and for a frame that has more than the GPU painter
 * holds. Both draw over the whole window, and the picture is opaque and is under
 * the frame's sprites, so a tree over a game needs `painter` instead: a function of
 * the program's own that draws the nodes. A change `painter` makes is in the next
 * frame, which it asks for.
 */

import { GFX_APP, GFX_APP_STEP_AT, requestRedraw } from "../gfx/clock"
import {
  GFX_FRAMEBUFFER_MAX_LENT,
  GFX_FRAMEBUFFER_WINDOW,
  gfxPresent,
  gfxPresentPixels,
} from "../gfx/framebuffer"
import { GFX_EVENT_TEXT, GFX_EVENT_WORDS, GFX_INPUT, GFX_TOUCHES, GfxInput, gfxReadInput } from "../gfx/input"
import { ringFree } from "../host/ring"
import { rasterFrame } from "../raster"
import {
  ACTION_MOVE,
  ACTION_PRESS,
  ACTION_RELEASE,
  EVENT_FOCUS,
  EVENT_MOUSE,
  MOUSE_LEFT,
  TermEvent,
} from "../term"
import { Dirty, takeLast } from "./dirty"
import { Input } from "./events"
import { Ui, UiNode } from "./node"
import { Paint } from "./paint"
import { CpuPainter } from "./paint-cpu"
import { GpuPainter } from "./paint-gpu"

/**
 * What `UiApp.painter` holds. It is called once for each frame, after layout.
 * `ui.dirty.laidOut` and `ui.dirty.painted` are the nodes that changed. The
 * frame starts empty, so it draws the others too, from what it kept of them.
 */
export type Painter = (ui: Ui) => void

// Whether the event lets a button go only because the window lost the focus. A
// window that does so lets go of all that was held first, each where it was pressed, and
// that must not click what the pointer has long left.
const isCut = (events: TermEvent[], at: i32): boolean => {
  if (at < 0 || at >= toI32(events.length)) {
    return false
  }
  for (let i = at; i < toI32(events.length); i += 1) {
    const e = events[i]
    if (e.type === EVENT_FOCUS) {
      return !e.gained
    }
    if (e.action !== ACTION_RELEASE) {
      return false
    }
  }
  return false
}

/** What `UiApp.onEvent` holds: called with each key, mouse and focus event, oldest first. */
export type OnEvent = (event: TermEvent) => void

// Turns the order round, so there and back a list is as it was.
const move = (from: UiNode[], to: UiNode[]): void => {
  let n = takeLast(from)
  while (n !== null) {
    to.push(n)
    n = takeLast(from)
  }
}

const wake = (_dirty: Dirty): void => {
  requestRedraw()
}

const already = (_dirty: Dirty): void => {
  // The frame being drawn has yet to lay out and paint, so it shows the change.
}

/**
 * How many device pixels of the window the tree has, along one side.
 *
 * @param asked - the side `Ui.viewport` was given, or below 0 for none.
 * @param scale - the device pixels for each of those.
 * @param window - the window's own side, or 0 when no runner has written it.
 * @returns the pixels, at most `window` when that is known: the runner draws no picture larger than the window.
 */
const sidePixels = (asked: i32, scale: f64, window: i32): i32 => {
  if (asked < 0) {
    return window
  }
  const side = Math.round(toF64(asked) * scale)
  return window > 0 && side > toF64(window) ? window : toI32(side)
}

/**
 * How much smaller a picture is than its window. The runner takes
 * `GFX_FRAMEBUFFER_MAX_LENT` pixels and stretches them over the window, so a
 * larger window (3840 by 2160 is one) shows a smaller picture and not an empty
 * frame. The layout and the events still count the window's own pixels.
 *
 * @param across - the window's width in device pixels.
 * @param down - the window's height in device pixels.
 * @returns the picture's side for each pixel of the window's, 1 when the runner takes them all.
 */
const shrinkFor = (across: i32, down: i32): f64 => {
  const most = toF64(GFX_FRAMEBUFFER_MAX_LENT)
  const area = toF64(across) * toF64(down)
  return area > most ? Math.sqrt(most / area) : 1
}

// Rounded down, so that the two sides together are never past what the runner takes.
const shrunk = (side: i32, shrink: f64): i32 => toI32(Math.floor(toF64(side) * shrink))

// How many pixels of the picture one of the window is, along one side. Below 1 the
// runner stretches the picture over a window that is larger than the viewport.
const stretchOf = (asked: i32, scale: f64, window: i32): f64 =>
  window > 0 ? toF64(sidePixels(asked, scale, window)) / toF64(window) : 1

// The pixel of the picture that is drawn at one of the window: a whole one, so that the
// last of the window is the last of the picture and not past it.
const windowToPicture = (p: i32, stretch: f64): f64 => Math.floor((toF64(p) + 0.5) * stretch)

const hasFinger = (read: GfxInput): boolean => {
  for (let i = toI32(0); i < GFX_TOUCHES; i += 1) {
    const t = read.touch(i)
    if (t !== null && (t.down || t.released)) {
      return true
    }
  }
  return false
}

// The next press of the left button in a frame's events, or how many events there are.
const nextPress = (events: TermEvent[], from: i32): i32 => {
  for (let i = from; i >= 0 && i < toI32(events.length); i += 1) {
    const e = events[i]
    if (e.type === EVENT_MOUSE && e.button === MOUSE_LEFT && e.action === ACTION_PRESS) {
      return i
    }
  }
  return toI32(events.length)
}

// The CPU painter's picture of a very large window is at a size of its own, so each frame the
// GPU painter hands back there lays the picture out twice. It is asked once a second or so.
const GPU_WAIT: i32 = 60

/** One `Ui`, on the frame loop. */
export class UiApp {
  /** The tree this draws. */
  readonly ui: Ui
  /** What is drawn while `painter` is `null`. Its `backdrop` is the colour of the window behind the nodes. */
  readonly paint: Paint
  private readonly pixels: CpuPainter = new CpuPainter()
  private readonly gpu: GpuPainter = new GpuPainter()
  /**
   * Brings the events to the nodes, after `onEvent` had each. The app reads events for it
   * once a node has a handler, `states` or a `tabIndex`. In a window larger than
   * `Ui.viewport`, it gives the pointer where it is on the stretched picture.
   */
  readonly input: Input
  /** Draws the tree in place of `paint`. `null` for the picture that `paint` describes. */
  painter: Painter | null = null
  /**
   * Given each event before the frame it caused is laid out. Leave it `null` in
   * a game that calls `gfxReadInput()` itself, and give its nodes no handler,
   * `states` or `tabIndex`: an event is read once, so the two would each see some of them.
   */
  onEvent: OnEvent | null = null
  /**
   * The frame's width in pixels, as the events last read left it: the unit an
   * event's `x` counts in. It is 0 until events are read, so a program with no
   * `onEvent`, whose nodes take no events either, never has it.
   */
  width: i32 = 0
  /** The frame's height in pixels, the unit of an event's `y`. It is read with `width`. */
  height: i32 = 0
  // How many frames go by before the GPU painter is asked again.
  private wait: i32 = 0
  private drawing: boolean = false
  // Whether `pixels` holds the last frame, so that the next changes only parts of it.
  private isOnCpu: boolean = false
  // Whether a left press was a finger's, left out because the finger itself is read too.
  private isSkipped: boolean = false
  // What the first of two passes changed. Kept, so that a frame with two makes no lists.
  private readonly laidOut: UiNode[] = []
  private readonly painted: UiNode[] = []

  /**
   * Connects a tree to the loop, by setting its `dirty.requestRedraw`.
   *
   * @param ui - the tree. What was marked before this gets its frame too.
   */
  constructor(ui: Ui) {
    this.ui = ui
    this.input = new Input(ui)
    this.paint = new Paint(ui)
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
    if ((onEvent !== null || this.ui.routing.isUsed) && GFX_INPUT[0] !== GFX_INPUT[1]) {
      // A full ring may have refused a release, which is sent again only after this read. A waiting app has no
      // later frame to take it in.
      if (ringFree(GFX_INPUT) < GFX_EVENT_WORDS) {
        requestRedraw()
      }
      const input = gfxReadInput()
      this.width = input.width
      this.height = input.height
      const { events } = input.step
      const isTouched = hasFinger(input)
      const { routing } = this.ui
      routing.now = GFX_APP[GFX_APP_STEP_AT]
      for (let i = toI32(0); i < toI32(events.length); i += 1) {
        if (onEvent !== null && events[i].type !== GFX_EVENT_TEXT) {
          onEvent(events[i])
        }
        this.route(events, i, isTouched)
      }
      if (isTouched && this.ui.routing.isUsed) {
        this.touches(input)
      }
      if (input.wheelX !== 0 || input.wheelY !== 0) {
        this.input.wheel(input.wheelX * this.stretchX(), input.wheelY * this.stretchY())
      }
    }
    const isGliding = this.ui.routing.glide !== null && this.input.tick(GFX_APP[GFX_APP_STEP_AT])
    dirty.frame()
    // The ring goes where this frame put the node, so a node that moved costs a second pass.
    if (this.input.focus.place()) {
      this.again()
    }
    const { listens } = this.ui.routing
    if (listens !== null) {
      this.ui.routing.stretchX = this.stretchX()
      this.ui.routing.stretchY = this.stretchY()
      listens.fire()
    }
    dirty.requestRedraw = ask
    // What a measure function marked waits for the next frame, and asked `already` for it.
    if (dirty.waiting || isGliding) {
      ask(dirty)
    }
    const painter = this.painter
    if (painter === null) {
      this.present()
    } else {
      painter(this.ui)
    }
    this.drawing = false
    return true
  }

  // A second pass, which looks like one frame with the first to what draws the tree. Without
  // that, a painter would miss what the first changed, and a `Paint` would draw the whole window.
  private again(): void {
    const { laidOut, painted } = this
    const { dirty } = this.ui
    move(dirty.laidOut, laidOut)
    move(dirty.painted, painted)
    dirty.frame()
    dirty.frames -= 1
    move(laidOut, dirty.laidOut)
    move(painted, dirty.painted)
  }

  // Asked for each event whether a node wants it: the one before may have added the first handler.
  private route(events: TermEvent[], at: i32, isTouched: boolean): void {
    if (!this.ui.routing.isUsed || at < 0 || at >= toI32(events.length)) {
      return
    }
    const e = events[at]
    if (isCut(events, at)) {
      this.input.leave()
    } else if (e.type === EVENT_MOUSE) {
      if (this.isFingers(e, isTouched)) {
        return
      }
      const x = windowToPicture(e.px, this.stretchX())
      const y = windowToPicture(e.py, this.stretchY())
      this.input.pointer(x, y, e.button, e.modifiers, e.action)
    } else if (e.type === GFX_EVENT_TEXT) {
      const { written } = this.ui.routing
      if (written !== null) {
        written.fire()
      }
    } else {
      this.input.take(e)
    }
  }

  // Whether a mouse event only repeats what a finger did. A native window sends both for the
  // first finger, the mouse's first. The release may be read after the finger is gone.
  private isFingers(e: TermEvent, isTouched: boolean): boolean {
    const isLeft = e.button === MOUSE_LEFT
    if (e.action === ACTION_RELEASE) {
      const was = isLeft && this.isSkipped
      this.isSkipped = this.isSkipped && !isLeft
      return was
    }
    if (isLeft && e.action === ACTION_PRESS) {
      this.isSkipped = isTouched
    }
    return isTouched && (isLeft || e.action === ACTION_MOVE)
  }

  // The runner keeps the fingers apart from the mouse, each with what it did since the last
  // read. Those that were down before go first: one that lifted makes way for one that landed.
  private touches(read: GfxInput): void {
    const { input } = this
    const { events } = read.step
    const across = this.stretchX()
    const down = this.stretchY()
    let press = toI32(0)
    for (let turn = toI32(0); turn < 2; turn += 1) {
      for (let i = toI32(0); i < GFX_TOUCHES; i += 1) {
        const t = read.touch(i)
        if (t === null || t.pressed !== (turn === 1) || !(t.down || t.released)) {
          continue
        }
        const x = windowToPicture(t.x, across)
        const y = windowToPicture(t.y, down)
        let isMoved = !t.pressed
        if (t.pressed) {
          // A finger has its last place only. Where it landed is in the press that a native
          // window sends with it. A page sends none, so there it landed where it is.
          press = nextPress(events, press)
          if (press >= 0 && press < toI32(events.length)) {
            const { px, py } = events[press]
            press += 1
            isMoved = px !== t.x || py !== t.y
            input.touch(t.id, windowToPicture(px, across), windowToPicture(py, down), ACTION_PRESS, t.downAt)
          } else {
            input.touch(t.id, x, y, ACTION_PRESS, t.changedAt)
          }
        }
        // A finger that lifted has moved up to an earlier moment, which is not known.
        if (t.released) {
          input.touch(t.id, x, y, ACTION_RELEASE, t.changedAt)
        } else if (isMoved) {
          input.touch(t.id, x, y, ACTION_MOVE, t.changedAt)
        }
      }
    }
  }

  // A `painter` draws on the window itself, so nothing is stretched.
  private stretchX(): f64 {
    return this.painter === null ? stretchOf(this.ui.windowW, this.ui.scale, this.width) : 1
  }

  private stretchY(): f64 {
    return this.painter === null ? stretchOf(this.ui.windowH, this.ui.scale, this.height) : 1
  }

  /**
   * Brings the picture up to date and gives it to the runner, from the GPU painter
   * when it takes the frame and from the CPU painter when it does not. The runner
   * starts each frame empty, so the picture is presented even when nothing in it changed.
   */
  private present(): void {
    const { ui, paint, pixels, gpu } = this
    const across = sidePixels(ui.windowW, ui.scale, GFX_FRAMEBUFFER_WINDOW[0])
    const down = sidePixels(ui.windowH, ui.scale, GFX_FRAMEBUFFER_WINDOW[1])
    const shrink = shrinkFor(across, down)
    const isAsked = this.isForGpu(across, down)
    if (isAsked) {
      paint.update(across, down, 1)
      // A frame it handed back for good, which nothing has changed since, is still in `pixels`.
      if ((!this.isOnCpu || paint.damageCount > 0 || gpu.isWaiting) && gpu.repaint(paint)) {
        this.isOnCpu = false
        // The last UI drawn is the one seen: pixels presented before it would cover it.
        gfxPresent(0, 0)
        return
      }
      if (gpu.isWaiting) {
        // A screen that stands still draws no other frame.
        requestRedraw()
      } else {
        // Nor may another UI's frame stay on the GPU, under these pixels.
        gpu.forget()
      }
      this.wait = shrink < 1 && !gpu.isWaiting ? GPU_WAIT : 0
    }
    const width = shrunk(across, shrink)
    const height = shrunk(down, shrink)
    if (!pixels.resize(width, height)) {
      return
    }
    // A second call at one size would take the damage for drawn.
    if (!isAsked || shrink < 1) {
      paint.update(width, height, shrink)
    }
    if (!this.isOnCpu) {
      paint.whole()
      this.isOnCpu = true
    }
    pixels.repaint(paint)
    const { frame } = pixels
    if (frame !== null) {
      gfxPresentPixels(rasterFrame(frame.pixelData()), width, height)
    }
  }

  // The runner stretches a picture smaller than its window, and the GPU painter draws on the
  // window itself. So the CPU painter has a viewport that does not cover the window.
  private isForGpu(across: i32, down: i32): boolean {
    const { gpu } = this
    if (
      this.wait < 1 &&
      gpu.isReady() &&
      across === GFX_FRAMEBUFFER_WINDOW[0] &&
      down === GFX_FRAMEBUFFER_WINDOW[1] &&
      gpu.resize(across, down)
    ) {
      return true
    }
    const wait = this.wait
    this.wait = wait > 0 ? wait - 1 : 0
    gpu.forget()
    return false
  }
}
