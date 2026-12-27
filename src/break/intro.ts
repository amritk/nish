// The intro of `nish break`: a wall is laid across the whole screen and then
// carved down to the title. Bricks light up in a wave from the bottom centre,
// a ball breaks in from below and splits until sixteen of them are eating the
// wall, and a shockwave clears what they leave. Only the title's own six rows
// are never broken, so the scene it ends on is the one `menu.ts` opens with,
// whose logo then drops in.
//
// Like the menu it is pure: `stepBreakIntro` reads one step of input and
// answers whether the intro goes on, `drawBreakIntro` paints a framebuffer,
// and neither touches the terminal. Every array is made in `newBreakIntro`
// and reused, and anything that moves is drawn at `lerp(previous, current,
// alpha)`, as in the menu and the game. The page and the terminal draw the
// same frames from one seed, so the motion uses nothing but arithmetic and
// `Math.sqrt`, which round the same everywhere.

import { Framebuffer } from "nish/term-pixels"
import { ACTION_PRESS, EVENT_KEY, KEY_CHAR, KEY_ESCAPE } from "nish/term"
import { StepInput } from "../../std/input"
import {
  STEPS_PER_SECOND,
  View,
  WORLD_W,
  blendRect,
  clamp,
  disc,
  drawParticles,
  drawTrail,
  fillLetterbox,
  fillRect,
  glow,
  gradient,
  lerp,
  outBack,
  ring,
  stepParticles,
  viewFor,
} from "./gfx"
import {
  RasterParticles,
  RasterTrail,
  rasterMix,
  rasterPushTrail,
  rasterSpawnParticle,
} from "../../std/raster"
import {
  BG_BOTTOM,
  BG_TOP,
  LETTERBOX,
  WALL_BRICK_H,
  WALL_BRICK_W,
  WALL_COLS,
  WALL_ROWS,
  drawWallBrick,
  wallBrickX,
  wallBrickY,
  wallColour,
} from "./menu"
import { BREAK_PITCHES, SOUND_BREAK, SOUND_CLEAR, SOUND_EXPLODE, SOUND_LAUNCH } from "./game"

// ---- The interface the director reads ---------------------------------------

/** What `stepBreakIntro` answers. */
export enum IntroStep {
  /** `stepBreakIntro`'s answer while the intro goes on. */
  Playing = 0,
  /** `stepBreakIntro`'s answer once the title card is all that is left, or a key skipped to it. */
  Done = 1,
  /** `stepBreakIntro`'s answer when the player pressed q or Esc. */
  Quit = -1,
}

// ---- The timeline -----------------------------------------------------------

// Every cue is a step count, `STEPS_PER_SECOND` to a second, so it falls on the
// same step in every run.

/** The balls speed up from 0.60 s to 2.20 s. */
const SPEED_FROM_STEP: i32 = 72
const SPEED_TO_STEP: i32 = 264

/** The first ball breaks in, 0.62 s in, as the last bricks light. */
const LAUNCH_STEP: i32 = 74

/** The balls split to 3, 7 and 16: 0.95, 1.30 and 1.65 s. */
const SPLIT_3_STEP: i32 = 114
const SPLIT_7_STEP: i32 = 156
const SPLIT_16_STEP: i32 = 198

/** The shockwave leaves the floor, 2.15 s in. */
const RING_STEP: i32 = 258

/** The balls stop bouncing off the floor and fall, 2.70 s in. */
const FALL_STEP: i32 = 324

/** The balls start to shrink, 2.80 s in. */
const SHRINK_STEP: i32 = 336

/** Nothing but the title's wall is left from here, 3.30 s in. */
const CLEAR_STEP: i32 = 396

/** The intro ends, 3.45 s in. */
const INTRO_STEPS: i32 = 414

/** Seconds a brick takes to pop in as the wave lights it. */
const LIGHT_S: f64 = 0.16

/** Seconds a broken brick flashes white. */
const FLASH_S: f64 = 0.18

/** Seconds the shockwave takes to fade. */
const RING_S: f64 = 0.5

/** Seconds the title's background takes to fade in, and when it starts. */
const FADE_FROM_S: f64 = 0.9
const FADE_S: f64 = 1.7

// ---- The wall and what breaks it --------------------------------------------

/** The rows that fill the screen: the title's `WALL_ROWS`, then the ones to be carved away. */
const ROWS: i32 = 22

/** Every brick of the screen, and those under the title's wall, which are all broken. */
const BRICKS: i32 = ROWS * WALL_COLS
const LOWER_BRICKS: i32 = BRICKS - WALL_ROWS * WALL_COLS

/** What each broken brick throws. */
const CHIPS: i32 = 4
const SPARKS: i32 = 5

/** The most balls at once. */
const BALLS: i32 = 16

const BALL_R: f64 = 2.6

/** The world lines a ball's centre turns back at: the sides, the title's wall and the floor. */
const SIDE_LEFT: f64 = 2.0
const SIDE_RIGHT: f64 = WORLD_W - 2.0
const CEILING: f64 = 57.0
const FLOOR: f64 = 178.0

/** The balls' speed in world units a second, from the first ball's entry to its peak. */
const SPEED_FROM: f64 = 230.0
const SPEED_TO: f64 = 480.0

/** What falls, chips and the last balls, falls this hard; sparks hang longer. */
const GRAVITY: f64 = 420.0
const SPARK_GRAVITY: f64 = 120.0

/** Where the shockwave starts, and how fast it spreads. */
const RING_X: f64 = 150.0
const RING_SPEED: f64 = 560.0

/** The most the screen shakes, in world units, and what a step leaves of it: `exp(-9 / 120)`. */
const SHAKE_MAX: f64 = 5.0
const SHAKE_KEEP: f64 = 0.9277434863285529

/** The steps between two sounds of breaking, which would otherwise run into a buzz. */
const BREAK_SOUND_GAP: i32 = 6

const WHITE: i32 = 0xffffff
const TRAIL_PINK: i32 = 0xff4fa0
const TRAIL_GOLD: i32 = 0xffc860
const BALL_GLOW: i32 = 0x705020
const FLASH_GLOW: i32 = 0x605038
/**
 * The radius of a broken brick's glow. The shockwave has dozens of them lit at
 * once, and they are most of the slowest frame: a radius of 14 takes it past 12 ms.
 */
const FLASH_GLOW_R: f64 = 10.0
const RING_COLOUR: i32 = 0xffe8b0

/** One ball, and the streak behind it: pink along its length, gold over the newest half. */
class IntroBall {
  trail: RasterTrail
  tip: RasterTrail
  x: f64
  y: f64
  /** Where it was a step ago, which a draw interpolates from. */
  prevX: f64
  prevY: f64
  /** World units a second. */
  vx: f64
  vy: f64

  constructor() {
    this.trail = new RasterTrail(22)
    this.tip = new RasterTrail(11)
    this.x = 0.0
    this.y = 0.0
    this.prevX = 0.0
    this.prevY = 0.0
    this.vx = 0.0
    this.vy = 0.0
  }
}

/** The intro: the wall, the balls carving it and what they knock out of it. */
export class BreakIntro {
  /** The sounds this step asked for, for the director to play. */
  sounds: i32[]
  /** The step each brick was broken on, row by row from the top, or -1 while it stands. */
  brokenAt: i32[]
  /** Every ball there will be; the first `ballCount` are in play. */
  balls: IntroBall[]
  /**
   * The chips and sparks. Each pool holds all that every lower brick can throw,
   * and a brick breaks once, so a spawn never takes the slot of a live one.
   */
  chips: RasterParticles
  sparks: RasterParticles
  view: View
  /** How hard the screen shakes, and where that puts it now and a step ago. */
  shake: f64
  shakeX: f64
  shakeY: f64
  prevShakeX: f64
  prevShakeY: f64
  ballCount: i32
  /** The bricks broken so far, which the sounds climb with. */
  brokenCount: i32
  /** The step the last sound of breaking was asked for on. */
  breakSoundAt: i32
  /** The effects setting: at 0 no glow, trail, spark or shake is drawn. */
  effects: i32
  /** The steps taken. */
  tick: i32
  rngState: i32

  constructor(seed: i32) {
    this.sounds = []
    this.brokenAt = new Array<i32>(BRICKS)
    this.brokenAt.fill(-1)
    this.balls = []
    for (let i: i32 = 0; i < BALLS; i++) {
      this.balls.push(new IntroBall())
    }
    this.chips = new RasterParticles(LOWER_BRICKS * CHIPS)
    this.sparks = new RasterParticles(LOWER_BRICKS * SPARKS)
    this.view = new View()
    this.shake = 0.0
    this.shakeX = 0.0
    this.shakeY = 0.0
    this.prevShakeX = 0.0
    this.prevShakeY = 0.0
    this.ballCount = 0
    this.brokenCount = 0
    this.breakSoundAt = -BREAK_SOUND_GAP
    this.effects = 1
    this.tick = 0
    this.rngState = seed === 0 ? 0x2545f491 : seed
  }
}

/** An intro at its first step. `seed` picks where the balls go and how the bricks scatter. */
export const newBreakIntro = (seed: i64): BreakIntro => {
  const low: i32 = toI32(seed & toI64(0x7fffffff))
  const high: i32 = toI32((seed >> toI64(31)) & toI64(0x7fffffff))
  return new BreakIntro(low ^ high)
}

/** A die of `sides` from the intro's own generator, 0 to `sides - 1`. */
const introRoll = (intro: BreakIntro, sides: i32): i32 => {
  let x: i32 = intro.rngState
  x = x ^ (x << 13)
  x = x ^ (x >>> 17)
  x = x ^ (x << 5)
  intro.rngState = x
  if (sides <= 0) {
    return 0
  }
  const r: i32 = x % sides
  const k: i32 = r < 0 ? r + sides : r
  // `k` is below `sides`, so for the dice the intro rolls the test never
  // fails; it is what bounds the answer for the sums its callers make.
  if (k < 0 || k > 255) {
    return 0
  }
  return k
}

/** A whole number from `lo` to `hi`, both included. */
const introRandom = (intro: BreakIntro, lo: integer<-100, 100>, hi: integer<-100, 100>): i32 =>
  lo + introRoll(intro, hi - lo + 1)

// ---- One step ---------------------------------------------------------------

/**
 * One step of the intro: the keys, then the next moment of the timeline.
 *
 * Answers `IntroStep.Quit` on a press of q or Esc, `IntroStep.Done` at the end or on
 * any other press, and `IntroStep.Playing` otherwise. The sounds it asks for are
 * in `intro.sounds` until the next step.
 */
export const stepBreakIntro = (intro: BreakIntro, input: StepInput): IntroStep => {
  intro.sounds = []
  for (const e of input.events) {
    if (e.type !== EVENT_KEY || e.action !== ACTION_PRESS) {
      continue
    }
    // 113 and 81 are q and Q.
    if (e.key === KEY_ESCAPE || (e.key === KEY_CHAR && (e.code === 113 || e.code === 81))) {
      return IntroStep.Quit
    }
    return IntroStep.Done
  }
  const last: i32 = intro.tick
  // The clock stops at the end, so a host that steps on past it holds the last frame.
  if (last < 0 || last >= INTRO_STEPS) {
    return IntroStep.Done
  }
  const t: i32 = last + 1
  intro.tick = t
  stepParticles(intro.chips, GRAVITY, 0.4)
  stepParticles(intro.sparks, SPARK_GRAVITY, 1.5)
  introStepBallCount(intro, t)
  introStepBalls(intro, t)
  introStepRing(intro, t)
  introStepShake(intro)
  if (t >= CLEAR_STEP) {
    introClear(intro)
  }
  if (t >= INTRO_STEPS) {
    intro.sounds.push(SOUND_CLEAR)
    return IntroStep.Done
  }
  return IntroStep.Playing
}

/** Leave only the title's wall, so the end is the title's first frame whatever the seed did. */
const introClear = (intro: BreakIntro): void => {
  intro.ballCount = 0
  intro.chips.clear()
  intro.sparks.clear()
  intro.shake = 0.0
  intro.shakeX = 0.0
  intro.shakeY = 0.0
  intro.prevShakeX = 0.0
  intro.prevShakeY = 0.0
}

/** The balls that join on step `t`: the first from under the floor, the rest by splitting. */
const introStepBallCount = (intro: BreakIntro, t: i32): void => {
  if (t === LAUNCH_STEP) {
    intro.ballCount = 1
    introPlaceBall(intro, 0, 160.0, 186.0, 70.0, -260.0)
    intro.shake = SHAKE_MAX
    intro.sounds.push(SOUND_LAUNCH)
  } else if (t === SPLIT_3_STEP) {
    introSplit(intro, 3)
  } else if (t === SPLIT_7_STEP) {
    introSplit(intro, 7)
  } else if (t === SPLIT_16_STEP) {
    introSplit(intro, BALLS)
  }
}

/** Add balls until `count` are in play, each where a random one of them is, in a random direction. */
const introSplit = (intro: BreakIntro, count: i32): void => {
  const balls: IntroBall[] = intro.balls
  for (let i: i32 = intro.ballCount; i < count; i++) {
    const from: i32 = introRoll(intro, i)
    if (from < 0 || from >= toI32(balls.length)) {
      return
    }
    const vx: f64 = toF64(introRandom(intro, -100, 100))
    const vy: f64 = toF64(introRandom(intro, -100, 100))
    introPlaceBall(intro, i, balls[from].x, balls[from].y, vx, vy)
  }
  intro.ballCount = count
}

/** Put ball `i` at `x`, `y` with nothing behind it; its first step sets the speed `vx`, `vy` only point in. */
const introPlaceBall = (intro: BreakIntro, i: i32, x: f64, y: f64, vx: f64, vy: f64): void => {
  if (i < 0 || i >= toI32(intro.balls.length)) {
    return
  }
  const ball: IntroBall = intro.balls[i]
  ball.x = x
  ball.y = y
  ball.prevX = x
  ball.prevY = y
  ball.vx = vx
  ball.vy = vy
  ball.trail.clear()
  ball.tip.clear()
}

/** Move every ball in play, bouncing it and breaking what it meets. */
const introStepBalls = (intro: BreakIntro, t: i32): void => {
  const balls: IntroBall[] = intro.balls
  const dt: f64 = 1.0 / toF64(STEPS_PER_SECOND)
  const falling: boolean = t >= FALL_STEP
  const ramp: f64 = toF64(t - SPEED_FROM_STEP) / toF64(SPEED_TO_STEP - SPEED_FROM_STEP)
  const speed: f64 = lerp(SPEED_FROM, SPEED_TO, clamp(ramp, 0.0, 1.0))
  for (let i: i32 = 0; i < intro.ballCount && i < toI32(balls.length); i++) {
    const ball: IntroBall = balls[i]
    ball.prevX = ball.x
    ball.prevY = ball.y
    if (falling) {
      ball.vy += GRAVITY * dt
    } else {
      introAimBall(ball, speed)
    }
    ball.x += ball.vx * dt
    ball.y += ball.vy * dt
    if (ball.x < SIDE_LEFT) {
      ball.x = SIDE_LEFT
      ball.vx = Math.abs(ball.vx)
    } else if (ball.x > SIDE_RIGHT) {
      ball.x = SIDE_RIGHT
      ball.vx = -Math.abs(ball.vx)
    }
    if (ball.y < CEILING) {
      ball.y = CEILING
      ball.vy = Math.abs(ball.vy)
    } else if (!falling && ball.y > FLOOR && ball.vy > 0.0) {
      // The first ball comes in from under the floor, so one already below it
      // turns back where it is instead of jumping up to the line.
      ball.y = Math.max(FLOOR, Math.min(ball.y, ball.prevY))
      ball.vy = -ball.vy
    }
    introHitBricks(intro, ball, t)
    rasterPushTrail(ball.trail, ball.x, ball.y)
    rasterPushTrail(ball.tip, ball.x, ball.y)
  }
}

/** Set `ball` to `speed`, and steepen a path so flat it would skim along a row for good. */
const introAimBall = (ball: IntroBall, speed: f64): void => {
  introScaleBall(ball, speed)
  if (Math.abs(ball.vy) < 0.3 * speed) {
    ball.vy += ball.vy < 0.0 ? -0.2 * speed : 0.2 * speed
    introScaleBall(ball, speed)
  }
}

/** Scale the ball's velocity to `speed`; one with no direction at all goes up. */
const introScaleBall = (ball: IntroBall, speed: f64): void => {
  const length: f64 = Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy)
  if (length < 0.001) {
    ball.vx = 0.0
    ball.vy = -speed
    return
  }
  ball.vx = (ball.vx / length) * speed
  ball.vy = (ball.vy / length) * speed
}

/**
 * Break every lower brick `ball` overlaps, and turn it back off each on the
 * axis it overlaps least. While a lower brick stands, a step moves a ball at
 * most 4 units, half a brick's height, so it cannot pass through one unseen. A
 * falling ball goes faster, but by then the ring has broken them all.
 */
const introHitBricks = (intro: BreakIntro, ball: IntroBall, t: i32): void => {
  const brokenAt: i32[] = intro.brokenAt
  for (let i: i32 = WALL_ROWS * WALL_COLS; i < toI32(brokenAt.length); i++) {
    if (brokenAt[i] >= 0) {
      continue
    }
    const dx: f64 = ball.x - wallBrickX(i % WALL_COLS)
    const dy: f64 = ball.y - wallBrickY(i / WALL_COLS)
    const overX: f64 = WALL_BRICK_W / 2.0 + BALL_R - Math.abs(dx)
    const overY: f64 = WALL_BRICK_H / 2.0 + BALL_R - Math.abs(dy)
    if (overX <= 0.0 || overY <= 0.0) {
      continue
    }
    if (overX < overY) {
      ball.vx = dx < 0.0 ? -Math.abs(ball.vx) : Math.abs(ball.vx)
    } else {
      ball.vy = dy < 0.0 ? -Math.abs(ball.vy) : Math.abs(ball.vy)
    }
    introBreakBrick(intro, i, t)
  }
}

/** The shockwave on step `t`: it breaks every lower brick whose centre it has passed. */
const introStepRing = (intro: BreakIntro, t: i32): void => {
  if (t === RING_STEP) {
    intro.sounds.push(SOUND_EXPLODE)
  }
  const r: f64 = introRingRadius(toF64(t))
  if (r <= 0.0) {
    return
  }
  const brokenAt: i32[] = intro.brokenAt
  for (let i: i32 = WALL_ROWS * WALL_COLS; i < toI32(brokenAt.length); i++) {
    if (brokenAt[i] >= 0) {
      continue
    }
    const dx: f64 = wallBrickX(i % WALL_COLS) - RING_X
    const dy: f64 = wallBrickY(i / WALL_COLS) - FLOOR
    if (dx * dx + dy * dy <= r * r) {
      introBreakBrick(intro, i, t)
    }
  }
}

/** The shockwave's radius at `time`, in steps: 0 or less before it leaves. */
const introRingRadius = (time: f64): f64 => ((time - toF64(RING_STEP)) / toF64(STEPS_PER_SECOND)) * RING_SPEED

/** Break standing brick `i` on step `t`: its chips, its sparks, a knock to the screen and a sound. */
const introBreakBrick = (intro: BreakIntro, i: i32, t: i32): void => {
  const brokenAt: i32[] = intro.brokenAt
  if (i < 0 || i >= toI32(brokenAt.length)) {
    return
  }
  brokenAt[i] = t
  const x: f64 = wallBrickX(i % WALL_COLS)
  const y: f64 = wallBrickY(i / WALL_COLS)
  const colour: i32 = wallColour(i / WALL_COLS)
  for (let k: i32 = 0; k < CHIPS; k++) {
    // One chip from each quarter of the brick, thrown out from its middle.
    const sideX: f64 = k % 2 === 0 ? -1.0 : 1.0
    const sideY: f64 = k < 2 ? -1.0 : 1.0
    const vx: f64 = sideX * toF64(introRandom(intro, 15, 80))
    const vy: f64 = toF64(introRandom(intro, -100, -10))
    const life: f64 = toF64(introRandom(intro, 35, 60)) / 100.0
    rasterSpawnParticle(intro.chips, x + sideX * 5.0, y + sideY * 2.0, vx, vy, life, 6.0, colour)
  }
  for (let k: i32 = 0; k < SPARKS; k++) {
    const vx: f64 = toF64(introRandom(intro, -90, 90))
    const vy: f64 = toF64(introRandom(intro, -90, 60))
    rasterSpawnParticle(intro.sparks, x, y, vx, vy, 0.6, 1.2, rasterMix(colour, WHITE, 0.5))
  }
  intro.shake = Math.min(intro.shake + 0.6, SHAKE_MAX)
  const count: i32 = intro.brokenCount
  // A brick breaks once, so the count never passes the bricks there are to
  // break; the test is what bounds the sums below.
  if (count < 0 || count >= LOWER_BRICKS) {
    return
  }
  intro.brokenCount = count + 1
  const sounded: i32 = intro.breakSoundAt
  // No step is past the end, which is what bounds the sum.
  if (sounded <= INTRO_STEPS && t >= sounded + BREAK_SOUND_GAP) {
    intro.breakSoundAt = t
    intro.sounds.push(SOUND_BREAK + (count * BREAK_PITCHES) / LOWER_BRICKS)
  }
}

/** Throw the screen a new way each step, less hard each time. */
const introStepShake = (intro: BreakIntro): void => {
  intro.prevShakeX = intro.shakeX
  intro.prevShakeY = intro.shakeY
  intro.shakeX = (toF64(introRandom(intro, -100, 100)) / 100.0) * intro.shake
  intro.shakeY = (toF64(introRandom(intro, -100, 100)) / 100.0) * intro.shake
  intro.shake *= SHAKE_KEEP
}

// ---- One frame --------------------------------------------------------------

/** Draw the intro into `fb`, `alpha` (0..1) of the way from the last step to this one. */
export const drawBreakIntro = (intro: BreakIntro, fb: Framebuffer, alpha: f64): void => {
  const view: View = intro.view
  const a: f64 = clamp(alpha, 0.0, 1.0)
  const time: f64 = Math.max(toF64(intro.tick) - 1.0 + a, 0.0)
  const effects: boolean = intro.effects !== 0
  if (effects) {
    viewFor(view, fb, lerp(intro.prevShakeX, intro.shakeX, a), lerp(intro.prevShakeY, intro.shakeY, a))
  } else {
    viewFor(view, fb, 0.0, 0.0)
  }
  const fade: f64 = clamp((time / toF64(STEPS_PER_SECOND) - FADE_FROM_S) / FADE_S, 0.0, 1.0)
  gradient(view, rasterMix(LETTERBOX, BG_TOP, fade), rasterMix(LETTERBOX, BG_BOTTOM, fade))
  introDrawBricks(intro, view, time, false)
  introDrawChips(intro.chips, view, a)
  // The title's wall goes over the chips, so none ever lies on it.
  introDrawBricks(intro, view, time, true)
  introDrawFlashes(intro, view, time)
  if (effects) {
    drawParticles(view, intro.sparks, a)
  }
  introDrawRing(view, time)
  introDrawBalls(intro, view, time, a)
  fillLetterbox(view, LETTERBOX)
}

/** The title's bricks, or the ones under them, that stand at `time`, in steps, popping in as they light. */
const introDrawBricks = (intro: BreakIntro, view: View, time: f64, title: boolean): void => {
  const brokenAt: i32[] = intro.brokenAt
  const from: i32 = title ? 0 : WALL_ROWS * WALL_COLS
  const to: i32 = title ? WALL_ROWS * WALL_COLS : BRICKS
  for (let i: i32 = from; i < to && i >= 0 && i < toI32(brokenAt.length); i++) {
    const broken: i32 = brokenAt[i]
    if (broken >= 0 && time >= toF64(broken)) {
      continue
    }
    const x: f64 = wallBrickX(i % WALL_COLS)
    const y: f64 = wallBrickY(i / WALL_COLS)
    // The wave spreads as an oval from the middle of the floor.
    const dx: f64 = x - WORLD_W / 2.0
    const dy: f64 = (y - FLOOR) * 1.2
    const start: f64 = Math.sqrt(dx * dx + dy * dy) / 520.0
    const lit: f64 = clamp((time / toF64(STEPS_PER_SECOND) - start) / LIGHT_S, 0.0, 1.0)
    if (lit <= 0.0) {
      continue
    }
    drawWallBrick(view, i, outBack(lit), rasterMix(WHITE, wallColour(i / WALL_COLS), lit))
  }
}

/** The white flash each brick leaves where it was broken. */
const introDrawFlashes = (intro: BreakIntro, view: View, time: f64): void => {
  const brokenAt: i32[] = intro.brokenAt
  for (let i: i32 = WALL_ROWS * WALL_COLS; i < toI32(brokenAt.length); i++) {
    const broken: i32 = brokenAt[i]
    if (broken < 0) {
      continue
    }
    const age: f64 = (time - toF64(broken)) / toF64(STEPS_PER_SECOND) / FLASH_S
    if (age < 0.0 || age >= 1.0) {
      continue
    }
    const x: f64 = wallBrickX(i % WALL_COLS)
    const y: f64 = wallBrickY(i / WALL_COLS)
    if (intro.effects !== 0) {
      glow(view, x, y, FLASH_GLOW_R, FLASH_GLOW, 1.0 - age)
    }
    blendRect(
      view,
      x - WALL_BRICK_W / 2.0 + 0.5,
      y - WALL_BRICK_H / 2.0 + 0.5,
      WALL_BRICK_W - 1.0,
      WALL_BRICK_H - 1.0,
      WHITE,
      1.0 - age
    )
  }
}

/** The chips, each shrinking to nothing over its life; `drawParticles` would keep their size and fade them. */
const introDrawChips = (pool: RasterParticles, view: View, alpha: f64): void => {
  const { lives, spans, sizes, xs, ys, prevXs, prevYs, colours } = pool
  for (
    let i: i32 = 0;
    i < toI32(lives.length) &&
    i < toI32(spans.length) &&
    i < toI32(sizes.length) &&
    i < toI32(xs.length) &&
    i < toI32(ys.length) &&
    i < toI32(prevXs.length) &&
    i < toI32(prevYs.length) &&
    i < toI32(colours.length);
    i++
  ) {
    if (lives[i] <= 0.0) {
      continue
    }
    const w: f64 = sizes[i] * clamp(lives[i] / spans[i], 0.0, 1.0)
    const h: f64 = w * 0.6
    const x: f64 = lerp(prevXs[i], xs[i], alpha)
    const y: f64 = lerp(prevYs[i], ys[i], alpha)
    fillRect(view, x - w / 2.0, y - h / 2.0, w, h, colours[i])
  }
}

/** The shockwave at `time`: a wide faint band with a bright edge in it, fading as it spreads. */
const introDrawRing = (view: View, time: f64): void => {
  const r: f64 = introRingRadius(time)
  const left: f64 = 1.0 - r / (RING_SPEED * RING_S)
  if (r <= 0.0 || left <= 0.0) {
    return
  }
  ring(view, RING_X, FLOOR, r, 9.0, RING_COLOUR, 0.3 * left)
  ring(view, RING_X, FLOOR, r, 3.0, WHITE, 0.8 * left)
}

/** The balls in play over their glows and streaks, all shrinking away together at the end. */
const introDrawBalls = (intro: BreakIntro, view: View, time: f64, alpha: f64): void => {
  const balls: IntroBall[] = intro.balls
  const size: f64 = clamp((toF64(CLEAR_STEP) - time) / toF64(CLEAR_STEP - SHRINK_STEP), 0.0, 1.0)
  if (size <= 0.0) {
    return
  }
  for (let i: i32 = 0; i < intro.ballCount && i < toI32(balls.length); i++) {
    const ball: IntroBall = balls[i]
    const x: f64 = lerp(ball.prevX, ball.x, alpha)
    const y: f64 = lerp(ball.prevY, ball.y, alpha)
    if (intro.effects !== 0) {
      drawTrail(view, ball.trail, BALL_R * size, TRAIL_PINK, 0.4 * size)
      drawTrail(view, ball.tip, BALL_R * size, TRAIL_GOLD, 0.5 * size)
      glow(view, x, y, 12.0 * size, BALL_GLOW, 0.8 * size)
    }
    disc(view, x, y, BALL_R * size, WHITE)
  }
}
