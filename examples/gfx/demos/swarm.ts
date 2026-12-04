// Swarm (WP89 S16): a hundred thousand boids stepped at 120 Hz on every core,
// drawn as paper cut-outs through the riso chain of chain.ts. The simulation
// is swarm-sim.ts; this file draws it on the demo harness. A step runs across
// every core with `parallelMapInto`, four lanes at a time with nish:simd, and
// every mode answers the same bits.
//
// A frame draws the boids in one SpriteBatch, one texture and so one
// instanced draw, each at its place between the last two steps (`alpha`),
// turned to its heading and tinted by it among three spot inks. The batch
// holds GFX_MAX_SPRITES sprites at most, so a frame draws
// min(count, GFX_MAX_SPRITES) boids spread evenly over the ids, the same
// boids every frame; the step moves all of them. The HUD (F1) is the
// batch's overlay, drawn over the styled scene. Tab steps the style.
//
//   --count N     boids, 1 to 1048576 (default 100000)
//   --threads 1   step on the calling thread only
//   --scalar      step a lane at a time instead of four
//   --no-draw     draw no boids (the HUD still draws), to time the step alone
//   --grid        after the run, print the last frame as a 16 by 9 grid of
//                 each cell's mean `r,g,b`, a row a line (offscreen only)
//
// After the run it prints `swarm count N steps N hash H`, the hash
// bench/gfx-swarm/main.ts prints for the same count and steps.
//
//   NISH_GFX_PREFIX=$PWD/build/gfx/linux-x86_64 nish examples/gfx/demos/swarm.ts --link build/swarm --profile speed
//   ./build/swarm --windowed
//   ./build/swarm --offscreen --size 320x180 --count 20000 --time 1 --frames 3 --bench 0 --grid
// smoke: skip links SDL3 and wgpu-native, which the examples job does not install; tests/gfx.js runs it
import { App, runApp } from "nish/gfx"
import { gfxReadInput } from "nish/gfx/input"
import { Camera2D, GFX_MAX_SPRITES, Sprite, SpriteBatch } from "nish/gfx/sprite"
import { gfxAddTexture } from "nish/gfx/texture"
import { argv } from "nish:process"
import { chainPost, chainSetup } from "./chain.ts"
import {
  demoArgs,
  demoDefaultStyle,
  demoFrame,
  demoFrameEnd,
  demoFrames,
  demoFullscreen,
  demoHeight,
  demoHud,
  demoInput,
  demoOffscreen,
  demoReport,
  demoStart,
  demoTime,
  demoVsync,
  demoWidth,
} from "./harness.ts"
import { hudDraw, hudInput, hudSetup } from "./hud.ts"
import {
  SWARM_HZ,
  SWARM_MAX,
  SwarmMode,
  swarmCount,
  swarmHash,
  swarmInit,
  swarmSide,
  swarmSteps,
  swarmStep,
  swarmVx,
  swarmVy,
  swarmX,
  swarmY,
} from "./swarm-sim.ts"
import { probeFrame, probeNow, probeReport, probeStart, probing } from "./swarm-probe.ts"

const WIDTH: i32 = 960
const HEIGHT: i32 = 540
const COLUMNS: i32 = 16
const ROWS: i32 = 9
/** The boids without `--count`. */
const COUNT: i32 = 100000
/** The cut-out's side in texels. */
const CUT: i32 = 16
/**
 * A boid's cut-out length and width in world units. The neighbour radius is
 * 1 and a unit is about 3 pixels at the default size, so a cut-out is drawn
 * at three of them: a flock then reads as a shape through the riso halftone.
 */
const BOID_LENGTH: f64 = 3.2
const BOID_WIDTH: f64 = 1.6

// [CFG_MODE] the step's SwarmMode, [CFG_DRAW] 1 to draw the boids,
// [CFG_TEXTURE] the cut-out's texture, [CFG_DRAWN] the boids a frame draws.
const CFG = new Float64Array(4)
const CFG_MODE: i32 = 0
const CFG_DRAW: i32 = 1
const CFG_TEXTURE: i32 = 2
const CFG_DRAWN: i32 = 3

// The three spot inks a heading is tinted among, a row of r, g, b each: a
// fluorescent rose, a teal and a warm yellow, 120 degrees of heading apart.
const inkOf = (at: i32): f64 => {
  switch (at) {
    case 0:
      return 1.0
    case 1:
      return 0.33
    case 2:
      return 0.55
    case 3:
      return 0.0
    case 4:
      return 0.62
    case 5:
      return 0.68
    case 6:
      return 0.98
    case 7:
      return 0.78
    default:
      return 0.18
  }
}

/** How deep the notch in the cut-out's tail cuts, as a share of its length. */
const NOTCH: f64 = 0.35
/** The paper's red, green and blue: the clear colour the riso chain prints on. */
const PAPER_R: f64 = 0.96
const PAPER_G: f64 = 0.94
const PAPER_B: f64 = 0.88

/**
 * The cut-out: a dart pointing along +x, its paper a soft off-white with a
 * darker rim a texel wide and a notch cut from its tail, alpha 0 outside.
 * Made once, before the first frame.
 */
const cutOut = (): u8[] => {
  // CUT * CUT texels of RGBA, written as a literal so the length is proved.
  const px = new Array<u8>(1024)
  const half: f64 = toF64(CUT) / 2.0
  for (let y: i32 = 0; y < CUT; y++) {
    for (let x: i32 = 0; x < CUT; x++) {
      // u runs 0 at the tail to 1 at the nose, v -1 to 1 across.
      const u: f64 = (toF64(x) + 0.5) / toF64(CUT)
      const v: f64 = (toF64(y) + 0.5 - half) / half
      const reach: f64 = 1.0 - u
      const notch: f64 = NOTCH - Math.abs(v) * NOTCH
      const inside: boolean = Math.abs(v) < reach * 0.95 && u > notch
      const rim: boolean = inside && (Math.abs(v) > reach * 0.95 - 0.2 || u < notch + 0.08)
      const at: i32 = (y * CUT + x) * 4
      if (at >= 0 && at + 3 < px.length) {
        const shade: u8 = rim ? toU8(150) : toU8(246)
        px[at] = shade
        px[at + 1] = shade
        px[at + 2] = shade
        px[at + 3] = inside ? toU8(255) : toU8(0)
      }
    }
  }
  return px
}

/** Declares the chain's shaders and targets before the first frame. */
const setup = (): void => {
  chainSetup()
}

/** A step: the input the harness and the HUD read, then the swarm's step unless `--time` fixed the clock. */
const tick = (): void => {
  const input = gfxReadInput()
  demoInput(input)
  hudInput(input)
  if (demoTime() < 0.0 && !probing()) {
    swarmStep(modeOf(CFG[CFG_MODE]))
  }
}

/** The SwarmMode `CFG` holds. */
const modeOf = (n: f64): SwarmMode => {
  if (n === 0.0) {
    return SwarmMode.Scalar
  }
  if (n === 1.0) {
    return SwarmMode.Simd
  }
  if (n === 2.0) {
    return SwarmMode.ScalarParallel
  }
  return SwarmMode.SimdParallel
}

/** The ink of a heading `h` in radians: one of `inkOf`'s rows, `channel` 0 to 2, the inks blended by nearness. */
const ink = (h: f64, channel: i32): f64 => {
  let sum: f64 = 0.0
  let weights: f64 = 0.0
  for (let k: i32 = 0; k < 3; k++) {
    const c: f64 = Math.cos(h - (toF64(k) * 2.0 * Math.PI) / 3.0)
    const w: f64 = c > 0.0 ? c * c : 0.0
    const at: i32 = k * 3 + channel
    sum = sum + inkOf(at) * w
    weights = weights + w
  }
  return weights > 0.0 ? sum / weights : 1.0
}

/**
 * A frame: the drawn boids at their places between the last two steps, one
 * sprite reused for each, then the HUD as the overlay. The paper the riso
 * chain prints on is the clear colour.
 */
const frame = (alpha: f64): void => {
  const t0: f64 = probeNow()
  // Under --probe the swarm steps once a frame, here, so every variant steps alike.
  if (probing() && demoTime() < 0.0) {
    swarmStep(modeOf(CFG[CFG_MODE]))
  }
  const t1: f64 = probeNow()
  demoFrame()
  const w: f64 = demoWidth()
  const h: f64 = demoHeight()
  const side: f64 = swarmSide()
  const camera = new Camera2D(w, h)
  camera.x = side / 2.0
  camera.y = side / 2.0
  camera.zoom = side > 0.0 ? Math.min(w, h) / side : 1.0
  const batch = new SpriteBatch(camera)
  batch.clear(PAPER_R, PAPER_G, PAPER_B)
  const t: f64 = demoTime() < 0.0 ? alpha : 0.0
  if (CFG[CFG_DRAW] !== 0.0) {
    const count: f64 = toF64(swarmCount())
    const drawn: i32 = toI32(CFG[CFG_DRAWN])
    const s = new Sprite(toI32(CFG[CFG_TEXTURE]), BOID_LENGTH, BOID_WIDTH)
    for (let k: i32 = 0; k < drawn; k++) {
      // Spread evenly over the ids: the same boids every frame.
      const i: i32 = toI32(Math.floor((toF64(k) * count) / toF64(drawn)))
      const heading: f64 = Math.atan2(swarmVy(i), swarmVx(i))
      s.x = swarmX(i, t)
      s.y = swarmY(i, t)
      s.rotation = heading
      s.r = ink(heading, 0)
      s.g = ink(heading, 1)
      s.b = ink(heading, 2)
      batch.draw(s)
    }
  }
  const t2: f64 = probeNow()
  batch.overlay()
  hudDraw(batch)
  batch.end()
  demoFrameEnd()
  if (probing()) {
    probeFrame(t0, t1, t2, probeNow())
  }
}

/** `pixels`, an RGBA frame `width` by `height`, as COLUMNS by ROWS cells of each one's mean `r,g,b`. */
const gridOf = (pixels: u8[], width: f64, height: f64): string => {
  const lines: string[] = []
  const count: f64 = toF64(pixels.length)
  for (let row: f64 = 0.0; row < toF64(ROWS); row = row + 1.0) {
    const cells: string[] = []
    const y0: f64 = Math.floor((row * height) / toF64(ROWS))
    const y1: f64 = Math.floor(((row + 1.0) * height) / toF64(ROWS))
    for (let column: f64 = 0.0; column < toF64(COLUMNS); column = column + 1.0) {
      const x0: f64 = Math.floor((column * width) / toF64(COLUMNS))
      const x1: f64 = Math.floor(((column + 1.0) * width) / toF64(COLUMNS))
      let r: f64 = 0.0
      let g: f64 = 0.0
      let b: f64 = 0.0
      let n: f64 = 0.0
      for (let y: f64 = y0; y < y1; y = y + 1.0) {
        for (let x: f64 = x0; x < x1; x = x + 1.0) {
          const at: f64 = (y * width + x) * 4.0
          if (at >= 0.0 && at + 2.0 < count) {
            const i: i32 = toI32(at)
            if (i >= 0 && i < pixels.length - 2) {
              r = r + toF64(pixels[i])
              g = g + toF64(pixels[i + 1])
              b = b + toF64(pixels[i + 2])
              n = n + 1.0
            }
          }
        }
      }
      const d: f64 = n > 0.0 ? n : 1.0
      cells.push(`${Math.round(r / d)},${Math.round(g / d)},${Math.round(b / d)}`)
    }
    lines.push(cells.join(" "))
  }
  return lines.join("\n")
}

/** Runs the swarm on the harness: its flags, the loop, then the swarm line, the --bench line and, with --grid, the grid. */
export const main = (): i32 => {
  const args = argv
  const bad = demoArgs(args)
  if (bad !== "") {
    console.error(bad)
    return 2
  }
  let grid: boolean = false
  let one: boolean = false
  let scalar: boolean = false
  let count: i32 = COUNT
  let drawnFlag: i32 = -1
  CFG[CFG_DRAW] = 1.0
  for (let i: i32 = 1; i < args.length; i++) {
    const flag = args[i]
    if (flag === "--grid") {
      grid = true
    } else if (flag === "--scalar") {
      scalar = true
    } else if (flag === "--probe" && i + 1 < args.length) {
      probeStart(toI32(Number(args[i + 1])))
    } else if (flag === "--drawn" && i + 1 < args.length) {
      drawnFlag = toI32(Number(args[i + 1]))
    } else if (flag === "--no-draw") {
      CFG[CFG_DRAW] = 0.0
    } else if (flag === "--threads" || flag === "--count") {
      const v: f64 = i + 1 < args.length ? Number(args[i + 1]) : -1.0
      const limit: f64 = flag === "--count" ? toF64(SWARM_MAX) : 1.0
      if (!(v >= 1.0 && v <= limit && Math.floor(v) === v)) {
        console.error(
          flag === "--count"
            ? `--count takes a whole number of boids, 1 to ${SWARM_MAX}`
            : "--threads takes 1, to step on the calling thread only"
        )
        return 2
      }
      if (flag === "--count") {
        count = toI32(v)
      } else {
        one = true
      }
    }
  }
  if (scalar) {
    CFG[CFG_MODE] = one ? 0.0 : 2.0
  } else {
    CFG[CFG_MODE] = one ? 1.0 : 3.0
  }
  const texture: i32 = gfxAddTexture(cutOut(), CUT, CUT)
  if (texture < 0) {
    console.error("swarm: the cut-out texture was refused")
    return 1
  }
  CFG[CFG_TEXTURE] = toF64(texture)
  swarmInit(count)
  CFG[CFG_DRAWN] = toF64(swarmCount() < GFX_MAX_SPRITES ? swarmCount() : GFX_MAX_SPRITES)
  if (drawnFlag >= 0 && toF64(drawnFlag) < CFG[CFG_DRAWN]) {
    CFG[CFG_DRAWN] = toF64(drawnFlag)
  }
  demoDefaultStyle("riso")
  hudSetup(demoHud())
  const app = new App(frame)
  app.step = tick
  app.setup = setup
  app.post = chainPost
  app.title = "swarm"
  app.stepsPerSecond = SWARM_HZ
  demoStart(WIDTH, HEIGHT)
  app.width = toI32(demoWidth())
  app.height = toI32(demoHeight())
  app.offscreen = demoOffscreen()
  app.fullscreen = demoFullscreen()
  app.vsync = demoVsync()
  app.frames = demoFrames()
  // `--time T`: the steps of T seconds, then the clock stands still.
  const time = demoTime()
  const mode = modeOf(CFG[CFG_MODE])
  for (let i: f64 = 0.0; i < Math.floor(time * SWARM_HZ) && i < 1.0e7; i = i + 1.0) {
    swarmStep(mode)
  }
  const status = runApp(app)
  if (status !== 0) {
    return status
  }
  console.log(`swarm count ${swarmCount()} steps ${swarmSteps()} hash ${swarmHash()}`)
  demoReport("swarm")
  if (probing()) {
    probeReport(toI32(CFG[CFG_DRAWN]), GFX_MAX_SPRITES)
  }
  if (grid && app.offscreen) {
    console.log(gridOf(app.pixels, toF64(app.width), toF64(app.height)))
  }
  return 0
}
