// Runs one UI on nish/gfx's own frame loop, offscreen, so that `UiApp` chooses who draws:
//
//     loop <name> <width> <height> <frames> <kind of frame>
//
// It prints `who <name> <letters>`, for each frame `g` where the GPU painter left it and
// `c` where the CPU painter drew, then the last frame's rows below `picture <name> …`, or
// below `gpu <name> … 1` where the GPU painter drew that one. tests/gfx/checks/ui-gpu.js
// puts a run of one kind of frame beside a run of another. Exits with 77 where there is
// no adapter.
import { argv } from 'nish:process'
import { wrappingAdd } from 'nish:unsafe'
import { App, runApp } from 'nish/gfx'
import { GFX_RUN_WAIT_EVENTS } from 'nish/gfx/clock'
import { GFX_FRAMEBUFFER, gfxPresent, gfxPresentPixels } from 'nish/gfx/framebuffer'
import { GFX_FORMAT_DEPTH24 } from 'nish/gfx/pass'
import { setRenderDivisor } from 'nish/gfx/scale'
import { Rt, Signal, signal } from 'nish/signals'
import { UiApp } from 'nish/ui/app'
import { Picture } from 'nish/ui/display-list'
import { makeUi, Ui, UiNode } from 'nish/ui/node'
import { UI_GPU, UI_GPU_SHOW } from 'nish/ui/ui-shader'
import { printRows } from 'ui-shots'

// More nodes that clip than the GPU painter has room for.
const CROWD: i32 = 1100
// The frames in which they do.
const FULL_FROM: i32 = 3
const FULL_TO: i32 = 5
// A picture of this side is more than the GPU painter uploads in one frame.
const LARGE: i32 = 600

// The pixels that a game presents after the UI's frame, and their sides.
const OVER_WIDE: i32 = 32
const OVER_HIGH: i32 = 24
const OVER = new Int32Array(768)

const over = (pixels: Int32Array): void => {
  const n: i32 = OVER_WIDE * OVER_HIGH
  for (let i: i32 = 0; i < n && i < toI32(pixels.length); i++) {
    pixels[i] = (i & 7) * 0x200000 + (i >> 5) * 0x400 + 0x40
  }
}

const presentLent = (): void => {
  over(OVER)
  gfxPresentPixels(OVER, OVER_WIDE, OVER_HIGH)
}

const paintOver = (ui: Ui): void => {
  presentLent()
}

const shades = (): Picture => {
  const pixels: u32[] = []
  for (let i: i32 = 0; i < LARGE * LARGE; i++) {
    pixels.push((toU32(255) << 24) | (toU32(i >> 10) << 8) | toU32(i & 255))
  }
  return new Picture(pixels, LARGE, LARGE)
}

/** The UI, and what each frame does to it. */
class Scene {
  readonly ui: Ui
  readonly app: UiApp
  // Another UI that draws in the same frame, before `app`.
  under: UiApp | null = null
  // Another UI whose own painter draws in the same frame, after `app`.
  above: UiApp | null = null
  // What is drawn after `app`, if anything is.
  readonly after: string
  readonly count: Signal<i32>
  readonly crowd: UiNode[] = []
  readonly who: string[] = []
  last: string = ''
  isCrowded: boolean = false
  // Nothing moves, so after the first frame the picture's upload is all there is to do.
  isStill: boolean = false
  frame: i32 = 0

  constructor(kind: string) {
    const rt = new Rt()
    const ui = makeUi(rt)
    this.ui = ui
    this.app = new UiApp(ui)
    this.count = signal(rt, toI32(20))
    this.after = kind
    if (kind === 'after-app') {
      const above = new UiApp(makeUi(new Rt()))
      above.painter = paintOver
      this.above = above
    }
    const page = ui.column().padding(8).gap(6).background(0xf4f1ea)
    page.child(ui.text('Frames of one UI').color(0x202020).fontSize(16))
    const card = ui.row().height(40).padding(6).gap(6).background(0xffffff).rounded(9).border(2)
    card.child(ui.row().bindWidth(this.count.ref).background(0x2f6fdf).rounded(5))
    card.child(ui.text('moving').color(0x804020))
    page.child(card)
    this.isStill = kind.startsWith('still')
    const isOver = kind.startsWith('still-over')
    if (!isOver && (this.isStill || kind.startsWith('picture'))) {
      const image = ui.image(LARGE, LARGE).width(60).height(60)
      image.picture = shades()
      page.child(image)
    }
    const many = ui.row().flexWrap().width(240).height(60).clip(true)
    for (let i: i32 = 0; i < CROWD; i++) {
      const one = ui.row().width(4).height(3).border(1)
      one.child(ui.row().width(2).height(1).background(0x509060))
      this.crowd.push(one)
      many.child(one)
    }
    page.child(many)
    this.isCrowded = kind === 'plain' || kind === 'samples'
    if (this.isCrowded) {
      // A border that ends inside a pixel: a square clip that ends on one needs no room.
      ui.viewport(256, 192, 1.25)
    }
    if (kind.startsWith('viewport')) {
      ui.viewport(100, 80, 1)
    }
    if (isOver || kind.startsWith('still-two')) {
      const below = makeUi(new Rt())
      const lower = below.column().background(0x2f6fdf).child(below.text('below'))
      if (isOver) {
        // More than one frame uploads it, so this UI is drawn on the CPU while `app` is on the GPU.
        const large = below.image(LARGE, LARGE).width(60).height(60)
        large.picture = shades()
        lower.child(large)
      }
      this.under = new UiApp(below)
    }
  }

  draw(): void {
    this.frame = wrappingAdd(this.frame, 1)
    if (!this.isStill) {
      this.count.set(20 + (this.frame & 31) * 2)
    }
    if (this.isCrowded && (this.frame === FULL_FROM || this.frame === FULL_TO)) {
      for (const one of this.crowd) {
        one.clip(this.frame === FULL_FROM)
      }
    }
    const under = this.under
    if (under !== null) {
      under.draw()
    }
    this.app.draw()
    const above = this.above
    if (above !== null) {
      above.draw()
    } else if (this.after === 'after-copied') {
      over(GFX_FRAMEBUFFER)
      gfxPresent(OVER_WIDE, OVER_HIGH)
    } else if (this.after.startsWith('after')) {
      presentLent()
    }
    this.last = UI_GPU[UI_GPU_SHOW] !== 0 ? 'g' : 'c'
    this.who.push(this.last)
  }
}

const SCENES: (Scene | null)[] = new Array<Scene | null>(1)

// Not a closure over the scene: nish/gfx's module would name its class and not declare it.
const draw = (t: f64): void => {
  const scene = SCENES[0]
  if (scene !== null) {
    scene.draw()
  }
}

const nothing = (t: f64): void => {}

const numberAt = (args: readonly string[], i: i32): i32 =>
  i >= 0 && i < toI32(args.length) ? toI32(parseInt(args[i])) : 0

export const main = (): i32 => {
  const args = argv
  if (args.length < 6) {
    return 2
  }
  const name = args[1]
  const kind = args[5]
  const scene = new Scene(kind)
  SCENES[0] = scene
  const app = new App(draw)
  app.offscreen = true
  app.width = numberAt(args, 2)
  app.height = numberAt(args, 3)
  app.frames = numberAt(args, 4)
  app.fakeFrameMs = 1000.0 / 60.0
  if (kind.endsWith('-wait')) {
    app.mode = GFX_RUN_WAIT_EVENTS
  }
  if (kind.endsWith('samples')) {
    app.windowSamples = 4
  } else if (kind === 'depth') {
    app.windowDepth = GFX_FORMAT_DEPTH24
  } else if (kind === 'srgb') {
    app.windowSrgb = true
  } else if (kind === 'divisor') {
    setRenderDivisor(2)
  } else if (kind === 'dynamic') {
    app.dynamicResolution = true
  } else if (kind === 'scene') {
    app.scene = nothing
  } else if (kind === 'post') {
    app.post = nothing
  }
  let status = runApp(app)
  if (status === 0 && (kind === 'twice' || kind === 'twice-samples')) {
    // The GPU painter draws on the first device of a process alone.
    status = runApp(app)
  }
  if (status !== 0) {
    return status
  }
  console.log(`who ${name} ${scene.who.join('')}`)
  console.log(scene.last === 'g' ? `gpu ${name} ${app.width} ${app.height} 1` : `picture ${name} ${app.width} ${app.height}`)
  printRows(app.pixels, app.width)
  return 0
}
