// The opening of the brick breaker (`src/break/intro.ts`), driven a step at a
// time: the wave that lights the wall, the balls that split and carve it, the
// shockwave that clears what they leave, and the sounds of each. It checks that
// the title's six rows never break, that every seed ends on exactly the title's
// first frame, that a seed always plays the same, that low effects change only
// what is drawn, and that any key skips and q or Esc quits. The negatives are
// framebuffers too small to draw in, which must never panic, and steps past the
// end, which must change nothing.
import { Suite } from "../../../std/testing"
import { ACTION_PRESS, ACTION_RELEASE, EVENT_KEY, KEY_CHAR, KEY_ESCAPE, KEY_SPACE, KeyState, TermEvent } from "nish/term"
import { StepInput } from "../../../std/input"
import { Framebuffer, tryFramebuffer } from "nish/term-pixels"
import {
  BreakIntro,
  INTRO_DONE,
  INTRO_PLAYING,
  INTRO_QUIT,
  drawBreakIntro,
  newBreakIntro,
  stepBreakIntro,
} from "../../../src/break/intro"
import { drawBreakMenu, newBreakMenu } from "../../../src/break/menu"
import { SOUND_BREAK, SOUND_CLEAR, SOUND_EXPLODE, SOUND_LAUNCH } from "../../../src/break/game"

/** The letter codes the intro reads. */
const CH_Q: i32 = 113
const CH_Q_UPPER: i32 = 81
const CH_X: i32 = 120

/** What the screen is before a brick lights. */
const DARK: i32 = 0x05040c

/** The steps the intro takes, and more than it may take before it must have ended. */
const LENGTH: i32 = 414
const LONGEST: i32 = 600

/** The bricks of the screen, and those of the title's wall, which come first. */
const BRICKS: i32 = 352
const TITLE_BRICKS: i32 = 96

/** The seeds the checks of every run go through. */
const SEEDS: i32 = 12

/** An input with no events: a step where the player does nothing. */
const quiet = (): StepInput => new StepInput(new KeyState())

/** An input holding one key event of `key` (`code` for `KEY_CHAR`) with `action`. */
const keyInput = (key: i32, code: i32, action: i32): StepInput => {
  const input = quiet()
  const e = new TermEvent(EVENT_KEY)
  e.key = key
  e.code = code
  e.action = action
  input.events.push(e)
  return input
}

/** Steps `intro` with no input until it stops playing or `n` steps pass; answers the steps taken. */
const runOut = (intro: BreakIntro, n: i32): i32 => {
  const none = quiet()
  let steps: i32 = 0
  while (steps < n) {
    steps++
    if (stepBreakIntro(intro, none) !== INTRO_PLAYING) {
      return steps
    }
  }
  return steps
}

/** Steps `intro` with no input to its end; answers how it ended. */
const stepUntilDone = (intro: BreakIntro): i32 => {
  const none = quiet()
  let answer: i32 = INTRO_PLAYING
  for (let i: i32 = 0; i < LONGEST && answer === INTRO_PLAYING; i++) {
    answer = stepBreakIntro(intro, none)
  }
  return answer
}

/** A framebuffer of `w` by `h` pixels, every one the terminal's dark. */
const blank = (w: i32, h: i32): Framebuffer => {
  const fb = tryFramebuffer(w, h).unwrapOr(new Framebuffer())
  for (let i: i32 = 0; i < fb.pixelData().length; i++) {
    fb.pixelData()[i] = DARK
  }
  return fb
}

/** How many pixels differ between `a` and `b`, which are the same size. */
const differing = (a: Framebuffer, b: Framebuffer): i32 => {
  let n: i32 = 0
  for (let i: i32 = 0; i < a.pixelData().length; i++) {
    if (a.pixelData()[i] !== b.pixelData()[i]) {
      n++
    }
  }
  return n
}

/** Any key skips, q and Esc quit, and a release does neither. */
const testKeys = (t: Suite): void => {
  const skip = newBreakIntro(toI64(1))
  t.eqI32("a quiet step plays on", stepBreakIntro(skip, quiet()), INTRO_PLAYING)
  t.eqI32("space skips", stepBreakIntro(skip, keyInput(KEY_SPACE, 0, ACTION_PRESS)), INTRO_DONE)
  const letter = newBreakIntro(toI64(1))
  t.eqI32("a letter skips", stepBreakIntro(letter, keyInput(KEY_CHAR, CH_X, ACTION_PRESS)), INTRO_DONE)
  const q = newBreakIntro(toI64(1))
  t.eqI32("q quits", stepBreakIntro(q, keyInput(KEY_CHAR, CH_Q, ACTION_PRESS)), INTRO_QUIT)
  const upper = newBreakIntro(toI64(1))
  t.eqI32("Q quits", stepBreakIntro(upper, keyInput(KEY_CHAR, CH_Q_UPPER, ACTION_PRESS)), INTRO_QUIT)
  const esc = newBreakIntro(toI64(1))
  t.eqI32("Esc quits", stepBreakIntro(esc, keyInput(KEY_ESCAPE, 0, ACTION_PRESS)), INTRO_QUIT)
  const release = newBreakIntro(toI64(1))
  t.eqI32("a release plays on", stepBreakIntro(release, keyInput(KEY_SPACE, 0, ACTION_RELEASE)), INTRO_PLAYING)
}

/** The intro's frame in a new framebuffer of the world's own size, where a pixel is a world unit. */
const frameOf = (intro: BreakIntro): Framebuffer => {
  const fb = blank(320, 180)
  drawBreakIntro(intro, fb, 1.0)
  return fb
}

/** The title's first frame. */
const titleFrame = (): Framebuffer => {
  const fb = blank(320, 180)
  drawBreakMenu(newBreakMenu(1, toI64(20251030)), fb, 1.0)
  return fb
}

/** The pixel in the middle of brick `i` of a 320 by 180 frame. */
const brickPixel = (fb: Framebuffer, i: i32): i32 => {
  const at: i32 = (6 + (i / 16) * 8 + 4) * 320 + (i % 16) * 20 + 10
  const pixels = fb.pixelData()
  return at >= 0 && at < pixels.length ? pixels[at] : -1
}

/** How many of the title wall's bricks have a different middle in `a` than in `b`. */
const wallDiffers = (a: Framebuffer, b: Framebuffer): i32 => {
  let n: i32 = 0
  for (let i: i32 = 0; i < TITLE_BRICKS; i++) {
    if (brickPixel(a, i) !== brickPixel(b, i)) {
      n++
    }
  }
  return n
}

/** How many bricks from `from` up to `to` are broken. */
const brokenIn = (intro: BreakIntro, from: i32, to: i32): i32 => {
  let n: i32 = 0
  for (let i: i32 = from; i < to && i < intro.brokenAt.length; i++) {
    if (i >= 0 && intro.brokenAt[i] >= 0) {
      n++
    }
  }
  return n
}

/** How many of a pool's particles are alive. */
const alive = (lives: f64[]): i32 => {
  let n: i32 = 0
  for (const life of lives) {
    if (life > 0.0) {
      n++
    }
  }
  return n
}

/** The wave: black, then bricks from the bottom centre up, then every brick of the screen in its colour. */
const testWave = (t: Suite): void => {
  const intro = newBreakIntro(toI64(7))
  t.eqI32("the first frame is black", differing(frameOf(intro), blank(320, 180)), 0)
  runOut(intro, 24)
  const early = frameOf(intro)
  t.ok("the bottom centre is lit first", brickPixel(early, 21 * 16 + 8) !== DARK)
  t.eqI32("while the top corner is dark", brickPixel(early, 0), DARK)
  runOut(intro, 60)
  const full = frameOf(intro)
  let dark: i32 = 0
  for (let i: i32 = 0; i < BRICKS; i++) {
    if (brickPixel(full, i) === DARK) {
      dark++
    }
  }
  t.eqI32("every brick is lit by 0.7 s", dark, 0)
  intro.effects = 0
  t.eqI32("the top rows are the title's wall in its colours", wallDiffers(frameOf(intro), titleFrame()), 0)
}

/** The balls: one, then 3, 7 and 16, each split on its step, all kept off the title's wall. */
const testBalls = (t: Suite): void => {
  const intro = newBreakIntro(toI64(7))
  runOut(intro, 73)
  t.eqI32("no ball before the first enters", intro.ballCount, 0)
  runOut(intro, 1)
  t.eqI32("one ball breaks in at 0.62 s", intro.ballCount, 1)
  t.ok("and the screen shakes", intro.shake > 4.0)
  runOut(intro, 39)
  t.eqI32("one ball until the first split", intro.ballCount, 1)
  runOut(intro, 1)
  t.eqI32("three balls at 0.95 s", intro.ballCount, 3)
  runOut(intro, 42)
  t.eqI32("seven at 1.30 s", intro.ballCount, 7)
  runOut(intro, 42)
  t.eqI32("sixteen at 1.65 s", intro.ballCount, 16)
  runOut(intro, 59)
  const carved = brokenIn(intro, TITLE_BRICKS, BRICKS)
  t.ok("the balls carve before the shockwave leaves", carved >= 40)
  t.ok("and leave some for it", carved < BRICKS - TITLE_BRICKS)
}

/** What every seed must keep: the title's wall whole, the balls under it, and an exact, empty end. */
const testSeeds = (t: Suite): void => {
  const none = quiet()
  const title = titleFrame()
  let titleBroken: i32 = 0
  let overWall: i32 = 0
  let outside: i32 = 0
  let shaken: i32 = 0
  let flat: i32 = 0
  let fellOut: i32 = 0
  let late: i32 = 0
  let lingering: i32 = 0
  let standing: i32 = 0
  let left: i32 = 0
  let wrongLength: i32 = 0
  let wrongEnd: i32 = 0
  for (let seed: i32 = 0; seed < SEEDS; seed++) {
    const intro = newBreakIntro(toI64(seed) * toI64(7919))
    let steps: i32 = 0
    let answer: i32 = INTRO_PLAYING
    while (answer === INTRO_PLAYING && steps < LONGEST) {
      answer = stepBreakIntro(intro, none)
      steps++
      titleBroken += brokenIn(intro, 0, TITLE_BRICKS)
      for (let i: i32 = 0; i < intro.ballCount && i < intro.balls.length; i++) {
        const ball = intro.balls[i]
        if (ball.y < 57.0) {
          overWall++
        }
        if (ball.x < 2.0 || ball.x > 318.0) {
          outside++
        }
        // A path is steepened from 0.2 of the speed at the least, which is 0.196 once it is scaled back.
        if (steps < 324 && ball.vy * ball.vy < 0.036 * (ball.vx * ball.vx + ball.vy * ball.vy)) {
          flat++
        }
        if (steps === 380 && ball.y > 180.0) {
          fellOut++
        }
      }
      if (intro.shake < 0.0 || intro.shake > 5.0) {
        shaken++
      }
      // Before the clear at 3.30 s, so this is what the balls and the ring did by themselves.
      if (steps === 312 && brokenIn(intro, TITLE_BRICKS, BRICKS) !== BRICKS - TITLE_BRICKS) {
        late++
      }
      if (steps === 390 && alive(intro.chips.lives) + alive(intro.sparks.lives) > 0) {
        lingering++
      }
    }
    if (steps !== LENGTH || answer !== INTRO_DONE) {
      wrongLength++
    }
    standing += BRICKS - TITLE_BRICKS - brokenIn(intro, TITLE_BRICKS, BRICKS)
    left += intro.ballCount + alive(intro.chips.lives) + alive(intro.sparks.lives)
    if (intro.shake !== 0.0 || intro.shakeX !== 0.0 || intro.prevShakeX !== 0.0) {
      left++
    }
    // Only the menu's own ball and its glow, at most 22 pixels square, are new on the title's first frame.
    const changed = differing(frameOf(intro), title)
    if (changed <= 0 || changed > 22 * 22) {
      wrongEnd++
    }
  }
  t.eqI32("no brick of the title's wall ever breaks", titleBroken, 0)
  t.eqI32("no ball goes over the title's wall", overWall, 0)
  t.eqI32("no ball leaves by the sides", outside, 0)
  t.eqI32("no ball skims flat along a row", flat, 0)
  t.ok("the balls fall through the floor at the end", fellOut > SEEDS)
  t.eqI32("the shake never passes 5", shaken, 0)
  t.eqI32("the bricks are broken by 2.6 s", late, 0)
  t.eqI32("and their pieces gone by 3.25 s", lingering, 0)
  t.eqI32("no lower brick is left", standing, 0)
  t.eqI32("no ball, chip, spark or shake is left", left, 0)
  t.eqI32("every seed ends by itself in 414 steps", wrongLength, 0)
  t.eqI32("every seed ends on the title's first frame but for its ball", wrongEnd, 0)
}

/** The sounds, in order and never in a buzz. */
const testSounds = (t: Suite): void => {
  const intro = newBreakIntro(toI64(20251030))
  const none = quiet()
  let launch: i32 = -1
  let explode: i32 = -1
  let clear: i32 = -1
  let launches: i32 = 0
  let firstBreak: i32 = -1
  let lastBreak: i32 = -100
  let highest: i32 = SOUND_BREAK
  let tooClose: i32 = 0
  let fell: i32 = 0
  let other: i32 = 0
  for (let step: i32 = 1; step <= LENGTH; step++) {
    stepBreakIntro(intro, none)
    for (const s of intro.sounds) {
      if (s === SOUND_LAUNCH) {
        launch = step
        launches++
      } else if (s === SOUND_EXPLODE) {
        explode = step
      } else if (s === SOUND_CLEAR) {
        clear = step
      } else if (s >= SOUND_BREAK && s <= SOUND_BREAK + 5) {
        if (firstBreak < 0) {
          firstBreak = step
        }
        if (step < lastBreak + 6) {
          tooClose++
        }
        if (s < highest) {
          fell++
        }
        lastBreak = step
        highest = s
      } else {
        other++
      }
    }
  }
  t.eqI32("the launch sounds as the first ball enters", launch, 74)
  t.eqI32("and only once", launches, 1)
  t.ok("the breaking starts after it", firstBreak >= launch)
  t.eqI32("the breaks never sound twice in six steps", tooClose, 0)
  t.eqI32("the breaks never sound lower than the last", fell, 0)
  t.eqI32("and climb to the highest", highest, SOUND_BREAK + 5)
  t.eqI32("the shockwave explodes at 2.15 s", explode, 258)
  t.eqI32("the clear chimes on the last step", clear, LENGTH)
  t.eqI32("nothing else sounds", other, 0)
}

/** A seed always plays the same, another plays differently, and low effects change only the picture. */
const testSame = (t: Suite): void => {
  const first = newBreakIntro(toI64(41))
  const again = newBreakIntro(toI64(41))
  const other = newBreakIntro(toI64(42))
  const low = newBreakIntro(toI64(41))
  low.effects = 0
  let unlike: i32 = 0
  let apart: i32 = 0
  let moved: i32 = 0
  let lowMoved: i32 = 0
  const title = titleFrame()
  for (let part: i32 = 0; part < 10; part++) {
    runOut(first, 40)
    runOut(again, 40)
    runOut(other, 40)
    runOut(low, 40)
    const frame = frameOf(first)
    unlike += differing(frame, frameOf(again))
    if (part >= 3 && part < 7) {
      apart += differing(frame, frameOf(other))
      moved += wallDiffers(frame, title)
      lowMoved += wallDiffers(frameOf(low), title)
    }
  }
  t.eqI32("a seed draws the same frames twice", unlike, 0)
  t.ok("another seed draws others", apart > 1000)
  t.ok("the shake moves the title's wall", moved > 0)
  t.eqI32("low effects leave it still", lowMoved, 0)
  let differ: i32 = 0
  for (let i: i32 = 0; i < first.brokenAt.length && i < low.brokenAt.length; i++) {
    if (first.brokenAt[i] !== low.brokenAt[i]) {
      differ++
    }
  }
  t.eqI32("and break the same bricks on the same steps", differ, 0)
}

/** An intro 0.25 s into the shockwave with only that, the title's wall and the background left to draw. */
const bare = (effects: i32): BreakIntro => {
  const intro = newBreakIntro(toI64(5))
  runOut(intro, 288)
  intro.effects = effects
  intro.ballCount = 0
  intro.chips.clear()
  intro.sparks.clear()
  intro.shakeX = 0.0
  intro.shakeY = 0.0
  for (let i: i32 = TITLE_BRICKS; i < intro.brokenAt.length; i++) {
    intro.brokenAt[i] = 0
  }
  return intro
}

/** How many pixels each moving thing alone changes, in order: a ball, a brick's flash, its chips and its sparks. */
const changedBy = (effects: i32): i32[] => {
  const intro = bare(effects)
  const none = frameOf(intro)
  const counts: i32[] = []
  intro.ballCount = 1
  counts.push(differing(frameOf(intro), none))
  intro.ballCount = 0
  intro.brokenAt[200] = 288
  counts.push(differing(frameOf(intro), none))
  intro.brokenAt[200] = 0
  const full = newBreakIntro(toI64(5))
  runOut(full, 288)
  intro.chips = full.chips
  counts.push(differing(frameOf(intro), none))
  intro.chips = newBreakIntro(toI64(5)).chips
  intro.sparks = full.sparks
  counts.push(differing(frameOf(intro), none))
  return counts
}

/** How many pixels a ball's long streak, its gold tip and its glow each change at high effects, in order. */
const streakPixels = (): i32[] => {
  const intro = bare(1)
  const none = frameOf(intro)
  intro.ballCount = 1
  const ball = intro.balls[0]
  const whole = frameOf(intro)
  ball.trail.clear()
  const noStreak = frameOf(intro)
  ball.tip.clear()
  const noTip = frameOf(intro)
  return [differing(whole, noStreak), differing(noStreak, noTip), differing(noTip, none)]
}

/** What each effects setting draws: low keeps the balls, flashes, chips and ring, and drops the glows, trails and sparks. */
const testEffects = (t: Suite): void => {
  const low = changedBy(0)
  const high = changedBy(1)
  t.ok("a ball at low effects is a disc and no more", low[0] > 0 && low[0] <= 36)
  const streak = streakPixels()
  t.ok("at high it trails a long streak", streak[0] > 0)
  t.ok("with a brighter tip", streak[1] > 0)
  t.ok("and glows past its disc", streak[2] > 100)
  t.ok("a broken brick at low effects flashes in its own cell", low[1] > 0 && low[1] <= 20 * 8)
  t.ok("and glows past it at high", high[1] > 20 * 8)
  t.ok("chips fly at low effects", low[2] > 0)
  t.ok("and at high", high[2] > 0)
  t.eqI32("no spark is drawn at low effects", low[3], 0)
  t.ok("sparks fly at high", high[3] > 0)
  // The shockwave has gone 140 units from (150, 178), so it crosses this row at x 249 and has left x 200 behind.
  const pixels = frameOf(bare(0)).pixelData()
  t.ok("the shockwave is drawn at low effects", pixels[79 * 320 + 249] !== pixels[79 * 320 + 200])
}

/** The red, green and blue of `colour` added up: how light it is. */
const lightness = (colour: i32): i32 => ((colour >> 16) & 255) + ((colour >> 8) & 255) + (colour & 255)

/** A brick lights small and near white, then settles at its size and colour. */
const testPop = (t: Suite): void => {
  const brick: i32 = 21 * 16 + 8
  const intro = newBreakIntro(toI64(7))
  runOut(intro, 4)
  const first = frameOf(intro)
  const beside: i32 = (6 + 21 * 8 + 4) * 320 + 8 * 20 + 2
  t.ok("a brick lights from its middle", brickPixel(first, brick) !== DARK && first.pixelData()[beside] === DARK)
  runOut(intro, 56)
  const settled = frameOf(intro)
  t.ok("and grows to its edges", settled.pixelData()[beside] !== DARK)
  t.ok("fading from white to its colour", lightness(brickPixel(first, brick)) > lightness(brickPixel(settled, brick)) + 60)
}

/** An intro after step 231, which one ball took from `x`, `y` with one lower brick standing, centred on (170, 106). */
const lone = (x: f64, y: f64, vx: f64, vy: f64): BreakIntro => {
  const intro = newBreakIntro(toI64(5))
  runOut(intro, 230)
  for (let i: i32 = TITLE_BRICKS; i < intro.brokenAt.length; i++) {
    intro.brokenAt[i] = i === 200 ? -1 : 0
  }
  intro.chips.clear()
  intro.sparks.clear()
  intro.shake = 0.0
  intro.ballCount = 1
  const ball = intro.balls[0]
  ball.x = x
  ball.y = y
  ball.vx = vx
  ball.vy = vy
  runOut(intro, 1)
  return intro
}

/** A ball turns back off the side of a brick it meets, and the brick throws its pieces and shakes the screen. */
const testBounce = (t: Suite): void => {
  const side = lone(156.0, 106.0, 300.0, 150.0)
  t.ok("a ball turns back off a brick's side", side.balls[0].vx < 0.0 && side.balls[0].vy > 0.0)
  t.ok("which breaks", side.brokenAt[200] === 231)
  t.eqI32("into 4 chips", alive(side.chips.lives), 4)
  t.eqI32("and 5 sparks", alive(side.sparks.lives), 5)
  t.ok("and shakes the screen by 0.6", side.shake > 0.5 && side.shake < 0.6)
  const under = lone(170.0, 114.0, 150.0, -300.0)
  t.ok("a ball turns back off a brick's underside", under.balls[0].vx > 0.0 && under.balls[0].vy > 0.0)
}

/** How fast the first ball is going. */
const speedOf = (intro: BreakIntro): f64 => {
  const ball = intro.balls[0]
  return Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy)
}

/** The balls speed up from 230 to 480 between 0.60 s and 2.20 s. */
const testSpeed = (t: Suite): void => {
  const intro = newBreakIntro(toI64(9))
  runOut(intro, 74)
  t.ok("the first ball enters at about 230", speedOf(intro) > 229.0 && speedOf(intro) < 236.0)
  runOut(intro, 94)
  t.ok("is halfway to 480 at 1.40 s", speedOf(intro) > 354.0 && speedOf(intro) < 356.0)
  runOut(intro, 132)
  t.ok("and stays at 480 from 2.20 s", speedOf(intro) > 479.9 && speedOf(intro) < 480.1)
}

/** From 2.70 s a ball falls: a step adds 420 / 120 to its speed down. */
const testFall = (t: Suite): void => {
  const intro = bare(0)
  intro.tick = 330
  intro.ballCount = 1
  const ball = intro.balls[0]
  ball.y = 100.0
  ball.vy = 0.0
  runOut(intro, 1)
  t.ok("a falling ball speeds up by its gravity", ball.vy > 3.49 && ball.vy < 3.51)
}

/** The pixels one ball at rest covers at step `tick`, at low effects. */
const ballPixels = (tick: i32): i32 => {
  const intro = bare(0)
  intro.tick = tick
  const none = frameOf(intro)
  intro.ballCount = 1
  const ball = intro.balls[0]
  ball.x = 100.5
  ball.y = 130.5
  return differing(frameOf(intro), none)
}

/** The balls shrink away from 2.80 s to 3.30 s, and what moves is drawn between its last two steps. */
const testMoving = (t: Suite): void => {
  const whole = ballPixels(330)
  const half = ballPixels(366)
  t.eqI32("a ball is whole until 2.80 s", ballPixels(336), whole)
  t.ok("and half gone by 3.05 s", half > 0 && half * 2 < whole)

  const intro = bare(0)
  intro.tick = 330
  intro.ballCount = 1
  const ball = intro.balls[0]
  ball.prevX = 100.5
  ball.x = 120.5
  ball.prevY = 130.5
  ball.y = 130.5
  const fb = blank(320, 180)
  drawBreakIntro(intro, fb, 0.5)
  const pixels = fb.pixelData()
  t.eqI32("a ball is drawn halfway between two steps", pixels[130 * 320 + 110], 0xffffff)
  t.ok("and not where it ends", pixels[130 * 320 + 120] !== 0xffffff)

  // By step 345 the ring and the fade are over, so only the chips move.
  const full = newBreakIntro(toI64(5))
  runOut(full, 288)
  intro.ballCount = 0
  intro.tick = 345
  intro.chips = full.chips
  drawBreakIntro(intro, fb, 0.0)
  t.ok("chips move between two steps", differing(fb, frameOf(intro)) > 0)
}

/** Every size of framebuffer, at both effects settings, through a whole run; and steps past the end. */
const testDraw = (t: Suite): void => {
  const tiny = tryFramebuffer(1, 1).unwrapOr(new Framebuffer())
  const thin = tryFramebuffer(3, 200).unwrapOr(new Framebuffer())
  const empty = new Framebuffer()
  const big = blank(960, 540)
  for (let effects: i32 = 0; effects < 2; effects++) {
    const intro = newBreakIntro(toI64(3))
    intro.effects = effects
    for (let part: i32 = 0; part < 70; part++) {
      drawBreakIntro(intro, tiny, 0.5)
      drawBreakIntro(intro, thin, 0.5)
      drawBreakIntro(intro, empty, 0.5)
      drawBreakIntro(intro, big, 0.5)
      runOut(intro, 6)
    }
  }
  t.pass("a whole run draws at 1 by 1, 3 by 200, empty and 960 by 540 without a panic")

  const over = newBreakIntro(toI64(3))
  t.eqI32("the intro reaches its end", stepUntilDone(over), INTRO_DONE)
  const end = frameOf(over)
  t.eqI32("a step past the end is still done", stepBreakIntro(over, quiet()), INTRO_DONE)
  t.eqI32("and asks for no sound", over.sounds.length, 0)
  t.eqI32("and holds the last frame", differing(frameOf(over), end), 0)
}

export const main = (): number => {
  const t = new Suite("break-intro")
  testKeys(t)
  testWave(t)
  testBalls(t)
  testSeeds(t)
  testSounds(t)
  testSame(t)
  testEffects(t)
  testPop(t)
  testBounce(t)
  testSpeed(t)
  testFall(t)
  testMoving(t)
  testDraw(t)
  return t.done()
}
