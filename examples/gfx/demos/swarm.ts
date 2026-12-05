// Swarm (WP89 S16): a hundred thousand boids stepped at 120 Hz on every core,
// drawn as paper cut-outs through the riso chain of chain.ts. The simulation
// is swarm-sim.ts; this file draws it on the demo harness. A step runs across
// every core with `parallelMapInto`, four lanes at a time with nish:simd, and
// every mode answers the same bits.
//
// A frame draws the boids in one SpriteBatch, one texture and so one
// instanced draw, each at its place between the last two steps (`alpha`),
// turned to its heading and tinted by it among three spot inks. A boid
// faster than the flock's floor speed is stretched and inked over toward a
// deep blue, so a surge through the flock reads as a dark streaking wave.
// Every third drawn boid trails a streak, as long as its speed, when it is
// moving fast, and a boid in a sparse cell of a 32 by 32 density grid
// fades toward the paper, so the crowd reads darker than its edges. The camera covers the frame: the
// world square fills its longer side. The batch holds GFX_MAX_SPRITES
// sprites at most, so a frame draws min(count, BODY_MAX) boids spread
// evenly over the ids, the same boids every frame, and the streaks take
// the rest of the cap; the step moves all of them. The HUD (F1) is the
// batch's overlay, drawn over the styled scene. Tab steps the style.
//
//   --count N     boids, 1 to 1048576 (default 100000)
//   --threads 1   step on the calling thread only
//   --scalar      step a lane at a time instead of four
//   --no-draw     draw no boids (the HUD still draws), to time the step alone
//   --grid        after the run, print the last frame as a 16 by 9 grid of
//                 each cell's mean `r,g,b`, a row a line (offscreen only)
//
// After the run it prints `swarm count N steps N hash H drawn D`: the hash
// bench/gfx-swarm/main.ts prints for the same count and steps, then the
// boids a frame drew, a stride sample of the swarm (0 under `--no-draw`).
// The HUD shows the same count as `DRAWN D OF N`.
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
import { demoArgs, demoReport } from "./cli.ts"
import {
  demoDefaultStyle,
  demoFrame,
  demoFrameEnd,
  demoFrames,
  demoFullscreen,
  demoHeight,
  demoHud,
  demoInput,
  demoOffscreen,
  demoStart,
  demoTime,
  demoVsync,
  demoWidth,
} from "./harness.ts"
import { hudCount, hudDraw, hudInput, hudSetup } from "./hud.ts"
import {
  SWARM_HZ,
  SWARM_MAX,
  SWARM_VMIN,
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
/**
 * The speeds above SWARM_VMIN a gathered flock spreads over: at 120 steps
 * nearly every boid is within 0.02 of it, by 3600 they reach about 0.4 past
 * it, where a boid draws at its fastest.
 */
const SPEED_SPAN: f64 = 0.4
/** How far a boid at its fastest stretches: its length grows by this share and its width shrinks by a third of it. */
const STRETCH: f64 = 1.0
/** How far a boid at its fastest is inked over in FAST_R, FAST_G and FAST_B, from 0 (its heading's ink) to 1. */
const FAST_INK: f64 = 0.8
/** The overprint ink a fast boid is drawn toward: a deep blue, darker than the three heading inks, so a surge reads as a dark wave. */
const FAST_R: f64 = 0.16
const FAST_G: f64 = 0.14
const FAST_B: f64 = 0.52
/**
 * The bodies a frame draws at most: three quarters of GFX_MAX_SPRITES, so
 * that every third body's streak (BODY_MAX / 3 of them, rounded up) fits in
 * the rest.
 */
const BODY_MAX: i32 = (GFX_MAX_SPRITES / 4) * 3
/** A streak's length behind its boid, in the boid's own (stretched) lengths. */
const STREAK_LENGTH: f64 = 2.5
/** A streak's width, in the boid's width. */
const STREAK_WIDTH: f64 = 0.45
/** A streak's alpha behind a boid at its fastest; a slower one's fades with it, and one at the floor speed draws none. */
const STREAK_ALPHA: f64 = 0.55
/** The density grid's cells a side: the world square cut into DENSITY_CELLS * DENSITY_CELLS cells. */
const DENSITY_CELLS: i32 = 32
/** A cell holding this many times the mean of the drawn boids inks its boids in full. */
const DENSE_FULL: f64 = 2.0
/** How much of its ink a boid alone in its cell keeps: the rest fades to the paper. */
const SPARSE_INK: f64 = 0.3
/** Each density cell's drawn boids this frame, row by row; filled before the boids are drawn. */
const DENSITY = new Float64Array(1024) // DENSITY_CELLS * DENSITY_CELLS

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
  if (demoTime() < 0.0) {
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

/**
 * How fast boid `i` goes, from 0 at SWARM_VMIN (or at rest) to 1 at
 * SPEED_SPAN past it and beyond, square-rooted so the first surge shows.
 */
const fastOf = (i: i32): f64 => {
  const over: f64 = (Math.hypot(swarmVx(i), swarmVy(i)) - SWARM_VMIN) / SPEED_SPAN
  if (over <= 0.0) {
    return 0.0
  }
  return over >= 1.0 ? 1.0 : Math.sqrt(over)
}

/** The density cell, 0 to DENSITY_CELLS * DENSITY_CELLS - 1, of world point (`x`, `y`) in a world `side` wide. */
const cellOf = (x: f64, y: f64, side: f64): i32 => {
  const cells: f64 = toF64(DENSITY_CELLS)
  const scale: f64 = side > 0.0 ? cells / side : 0.0
  const cx: f64 = Math.min(Math.max(Math.floor(x * scale), 0.0), cells - 1.0)
  const cy: f64 = Math.min(Math.max(Math.floor(y * scale), 0.0), cells - 1.0)
  return toI32(cy * cells + cx)
}

/**
 * How crowded cell `c` is, from 0 empty to 1 at DENSE_FULL times the mean of
 * `drawn` boids spread over every cell.
 */
const denseOf = (c: i32, drawn: i32): f64 => {
  const held: f64 = c >= 0 && c < DENSITY.length ? DENSITY[c] : 0.0
  const mean: f64 = toF64(drawn) / toF64(DENSITY.length)
  const full: f64 = mean * DENSE_FULL
  const ratio: f64 = full > 0.0 ? held / full : 0.0
  return ratio >= 1.0 ? 1.0 : ratio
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
  demoFrame()
  const w: f64 = demoWidth()
  const h: f64 = demoHeight()
  const side: f64 = swarmSide()
  const camera = new Camera2D(w, h)
  camera.x = side / 2.0
  camera.y = side / 2.0
  // Cover the frame: the world square fills the longer side, so a wide frame
  // shows its middle band and no paper past its walls.
  camera.zoom = side > 0.0 ? Math.max(w, h) / side : 1.0
  const batch = new SpriteBatch(camera)
  batch.clear(PAPER_R, PAPER_G, PAPER_B)
  const t: f64 = demoTime() < 0.0 ? alpha : 0.0
  if (CFG[CFG_DRAW] !== 0.0) {
    const count: f64 = toF64(swarmCount())
    const drawn: i32 = toI32(CFG[CFG_DRAWN])
    const s = new Sprite(toI32(CFG[CFG_TEXTURE]), BOID_LENGTH, BOID_WIDTH)
    // Each drawn boid's density cell counted first, so a boid's ink can
    // read how crowded its cell is.
    for (let c: i32 = 0; c < DENSITY.length; c++) {
      DENSITY[c] = 0.0
    }
    for (let k: i32 = 0; k < drawn; k++) {
      const i: i32 = toI32(Math.floor((toF64(k) * count) / toF64(drawn)))
      const c: i32 = cellOf(swarmX(i, t), swarmY(i, t), side)
      if (c >= 0 && c < DENSITY.length) {
        DENSITY[c] = DENSITY[c] + 1.0
      }
    }
    for (let k: i32 = 0; k < drawn; k++) {
      // Spread evenly over the ids: the same boids every frame.
      const i: i32 = toI32(Math.floor((toF64(k) * count) / toF64(drawn)))
      const vx: f64 = swarmVx(i)
      const vy: f64 = swarmVy(i)
      const heading: f64 = Math.atan2(vy, vx)
      const x: f64 = swarmX(i, t)
      const y: f64 = swarmY(i, t)
      const fast: f64 = fastOf(i)
      const over: f64 = fast * FAST_INK
      const stretch: f64 = fast * STRETCH
      const longer: f64 = 1.0 + stretch
      // A third as much thinner as longer, so the cut-out keeps its weight.
      const narrow: f64 = stretch / 3.0
      const thinner: f64 = 1.0 - narrow
      const length: f64 = BOID_LENGTH * longer
      s.rotation = heading
      // Every third body trails a streak in the fast ink when it moves past
      // the floor speed, drawn first so the body sits on it.
      if (k % 3 === 0 && fast > 0.0) {
        const tail: f64 = length * STREAK_LENGTH
        const back: f64 = (length + tail) / 2.0
        s.x = x - Math.cos(heading) * back
        s.y = y - Math.sin(heading) * back
        s.width = tail
        s.height = BOID_WIDTH * STREAK_WIDTH
        s.r = FAST_R
        s.g = FAST_G
        s.b = FAST_B
        s.a = STREAK_ALPHA * fast
        batch.draw(s)
      }
      // A boid in a sparse cell fades toward the paper, one in a crowd keeps
      // its full ink.
      const dense: f64 = denseOf(cellOf(x, y, side), drawn)
      const sparse: f64 = 1.0 - SPARSE_INK
      const inked: f64 = SPARSE_INK + sparse * dense
      const r: f64 = ink(heading, 0) + (FAST_R - ink(heading, 0)) * over
      const g: f64 = ink(heading, 1) + (FAST_G - ink(heading, 1)) * over
      const b: f64 = ink(heading, 2) + (FAST_B - ink(heading, 2)) * over
      s.x = x
      s.y = y
      s.width = length
      s.height = BOID_WIDTH * thinner
      s.r = PAPER_R + (r - PAPER_R) * inked
      s.g = PAPER_G + (g - PAPER_G) * inked
      s.b = PAPER_B + (b - PAPER_B) * inked
      s.a = 1.0
      batch.draw(s)
    }
  }
  batch.overlay()
  hudDraw(batch)
  batch.end()
  demoFrameEnd()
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
  CFG[CFG_DRAW] = 1.0
  for (let i: i32 = 1; i < args.length; i++) {
    const flag = args[i]
    if (flag === "--grid") {
      grid = true
    } else if (flag === "--scalar") {
      scalar = true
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
  // `--no-draw` draws no boids, so it reports none drawn.
  const sample: i32 = swarmCount() < BODY_MAX ? swarmCount() : BODY_MAX
  CFG[CFG_DRAWN] = CFG[CFG_DRAW] !== 0.0 ? toF64(sample) : 0.0
  demoDefaultStyle("riso")
  hudSetup(demoHud())
  hudCount(CFG[CFG_DRAWN], toF64(swarmCount()))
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
  console.log(
    `swarm count ${swarmCount()} steps ${swarmSteps()} hash ${swarmHash()} drawn ${toI32(CFG[CFG_DRAWN])}`
  )
  demoReport("swarm")
  if (grid && app.offscreen) {
    console.log(gridOf(app.pixels, toF64(app.width), toF64(app.height)))
  }
  return 0
}
