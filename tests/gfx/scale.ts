// nish/gfx/scale's controller under synthetic frame times, one line a case,
// which tests/gfx/checks/perf.js checks. It reads no clock and opens no GPU:
// a frame's time is a load times the scale squared, as a frame's pixel cost
// goes, and the load steps up and then down.
import { GFX_SCALE_HOLD_FRAMES, ScaleController, gfxScaleBudgetMs, gfxScaleRefreshHz } from "nish/gfx/scale"

const HZ: f64 = 60.0
const LIGHT: f64 = 8.0
const HEAVY: f64 = 25.0
const CRUSHING: f64 = 1000.0
const LOW: f64 = 0.5
const HIGH: f64 = 1.0
const CALM_FRAMES: i32 = 300
const LOAD_FRAMES: i32 = 600
const EASE_FRAMES: i32 = 1200
const SETTLED_FRAMES: i32 = 100
const ZERO: f64 = 0.0
const WIDE: i32 = 960
const ODD: i32 = 541
const NONE: i32 = 0
const ONE: i32 = 1

/** What one phase of frames did to the scale. */
class Phase {
  /** The scale after the phase. */
  scale: f64
  /** The changes in the phase. */
  changes: i32
  /** Changes against the phase's first change's direction. */
  reversals: i32
  /** The fewest frames between two changes, or -1 for fewer than two. */
  gap: i32
  /** The frame of the phase's last change, or -1 for none. */
  last: i32
  /** The lowest scale seen. */
  low: f64
  /** The highest scale seen. */
  high: f64

  constructor(scale: f64) {
    this.scale = scale
    this.changes = 0
    this.reversals = 0
    this.gap = -1
    this.last = -1
    this.low = scale
    this.high = scale
  }
}

/** Runs `frames` frames of `load` on `c` and answers what the scale did. */
const phase = (c: ScaleController, load: f64, frames: i32): Phase => {
  const p = new Phase(c.scale)
  let changes: i32 = 0
  let reversals: i32 = 0
  let gap: i32 = -1
  let last: i32 = -1
  let direction: i32 = 0
  for (let i: i32 = 0; i < frames; i++) {
    const before = c.scale
    const after = c.observe(load * before * before)
    if (after !== before) {
      const way: i32 = after > before ? toI32(1) : toI32(-1)
      if (direction === 0) {
        direction = way
      } else if (way !== direction) {
        reversals = reversals + 1
      }
      if (last >= 0) {
        const between: i32 = i - last
        if (gap < 0 || between < gap) {
          gap = between
        }
      }
      last = i
      changes = changes + 1
    }
    if (after < p.low) {
      p.low = after
    }
    if (after > p.high) {
      p.high = after
    }
  }
  p.scale = c.scale
  p.changes = changes
  p.reversals = reversals
  p.gap = gap
  p.last = last
  return p
}

/** One line for a phase. */
const show = (name: string, p: Phase, frames: i32): void => {
  const last: i32 = p.last
  const settled = last < 0 || (last < frames && frames - last >= SETTLED_FRAMES)
  console.log(
    `${name} scale ${p.scale} low ${p.low} high ${p.high} changes ${p.changes} reversals ${p.reversals} gap ${p.gap} settled ${settled}`
  )
}

export const main = (): i32 => {
  const c = new ScaleController(LOW, HIGH, HZ)
  console.log(`hold ${GFX_SCALE_HOLD_FRAMES} budget ${c.budgetMs()} target ${c.targetMs}`)
  show("calm", phase(c, LIGHT, CALM_FRAMES), CALM_FRAMES)
  show("load", phase(c, HEAVY, LOAD_FRAMES), LOAD_FRAMES)
  const loaded = c.scale
  console.log(`load cost ${HEAVY * loaded * loaded}`)
  show("ease", phase(c, LIGHT, EASE_FRAMES), EASE_FRAMES)

  // A load no scale fits: the scale stops at minScale and stays.
  const floor = new ScaleController(LOW, HIGH, HZ)
  show("crush", phase(floor, CRUSHING, LOAD_FRAMES), LOAD_FRAMES)

  // Bounds out of range: NaN is the default, above 1 is 1, below a step is
  // a step, and a minScale above maxScale is maxScale.
  const nan: f64 = ZERO / ZERO
  const odd = new ScaleController(nan, 3.0, nan)
  const tight = new ScaleController(0.9, 0.7, 0.0)
  const tiny = new ScaleController(0.001, 0.5, 240.0)
  console.log(
    `bounds nan ${odd.minScale} ${odd.maxScale} ${odd.targetMs} tight ${tight.minScale} ${tight.maxScale} tiny ${tiny.minScale} ${tiny.targetMs}`
  )

  // A first frame's 0 and a NaN are not frames.
  const idle = new ScaleController(LOW, HIGH, HZ)
  idle.observe(ZERO)
  idle.observe(nan)
  console.log(`ignored primed ${idle.primed} scale ${idle.scale}`)

  // A display's rate in thousandths of a hertz: 0 is none, so 60 Hz, and a
  // faster display gets a tighter budget.
  const fast = gfxScaleRefreshHz(toU32(144000))
  const slow = gfxScaleRefreshHz(toU32(0))
  console.log(`refresh none ${slow} fast ${fast} tighter ${gfxScaleBudgetMs(fast) < gfxScaleBudgetMs(slow)}`)

  // A side at a scale, rounded down and at least 1.
  const sides = new ScaleController(0.75, 0.75, HZ)
  console.log(`side ${sides.side(WIDE)} ${sides.side(ODD)} ${sides.side(NONE)} ${sides.side(ONE)}`)
  return 0
}
