/**
 * `nish/gfx/touch` — touch controls a `nish/gfx` game reads from
 * `GfxInput.touches` each step: a floating stick, a two-finger pinch, and a
 * one-finger drag with its tap and long press.
 *
 * Each is an object the game keeps from step to step and calls `update` on
 * once a step with that step's `GfxInput`; its fields then answer the step.
 * A control follows a touch by its id, so another finger landing does not
 * move it. The module is pure: no capability, no I/O, no clock (a drag
 * takes the step's milliseconds from its caller).
 */
import { GfxInput, GfxTouch } from "nish/gfx/input"

// The down touch with this id, or null.
const gfxTouchById = (input: GfxInput, id: i32): GfxTouch | null => {
  for (const t of input.touches) {
    if (t.down && t.id === id) {
      return t
    }
  }
  return null
}

// Whether another touch of this step was down at the same moment as `c`: two
// that are down now, or one that landed before the other lifted. `c` must
// be down, or a touch that landed and lifted inside the step.
const downTogether = (input: GfxInput, c: GfxTouch): boolean => {
  for (const o of input.touches) {
    const here = o.pressed || o.down
    if (here && o !== c && (o.down || c.downAt < o.changedAt) && (c.down || o.downAt < c.changedAt)) {
      return true
    }
  }
  return false
}

/**
 * A floating stick: a touch that lands in its region anchors the ring
 * there, and the knob follows the finger, held to the ring's radius. Its
 * vector is the knob's offset over the radius, 0 inside the dead zone and
 * rescaled past it, so it runs smoothly from 0 at the dead zone's edge to
 * 1 at the rim. The touch that took it keeps it until it lifts, wherever
 * it moves.
 */
export class GfxStick {
  /** The vector's x, -1 to 1, positive to the right; 0 while no touch holds the stick. */
  x: f64
  /** The vector's y, -1 to 1, positive down; 0 while no touch holds the stick. */
  y: f64
  /** The ring's centre: where the holding touch landed. */
  ringX: f64
  /** The ring's centre: where the holding touch landed. */
  ringY: f64
  /** The knob's centre: the finger, held to the ring's radius. */
  knobX: f64
  /** The knob's centre: the finger, held to the ring's radius. */
  knobY: f64
  /** The ring's radius in pixels: the finger's offset that reads as a full push. */
  radius: f64
  /** The dead zone, a fraction of the radius from 0 to 1, inside which the vector is 0. */
  deadZone: f64
  /** The region's left edge in pixels. */
  left: i32
  /** The region's top edge in pixels. */
  top: i32
  /** The region's width in pixels. */
  width: i32
  /** The region's height in pixels. */
  height: i32
  /** The holding touch's id, while `held`. */
  touchId: i32
  /** Whether a touch holds the stick. */
  held: boolean

  /**
   * A stick with no touch, over a region of the window.
   *
   * @param left the region's left edge in pixels
   * @param top the region's top edge in pixels
   * @param width the region's width in pixels
   * @param height the region's height in pixels
   * @param radius the ring's radius in pixels; one below 1 is taken as 1
   * @param deadZone the dead zone as a fraction of the radius, held to 0 to 0.95
   */
  constructor(left: i32, top: i32, width: i32, height: i32, radius: f64, deadZone: f64) {
    this.x = 0.0
    this.y = 0.0
    this.ringX = 0.0
    this.ringY = 0.0
    this.knobX = 0.0
    this.knobY = 0.0
    this.radius = radius >= 1.0 ? radius : 1.0
    this.deadZone = deadZone >= 0.0 ? Math.min(deadZone, 0.95) : 0.0
    this.left = left
    this.top = top
    this.width = width
    this.height = height
    this.touchId = 0
    this.held = false
  }

  /**
   * Follows this step's touches: keeps the holding touch while it is down,
   * else takes the first down touch inside the region.
   *
   * @param input the step's input
   */
  update(input: GfxInput): void {
    let t: GfxTouch | null = this.held ? gfxTouchById(input, this.touchId) : null
    if (t === null) {
      this.held = false
      for (let i: i32 = 0; i < toI32(input.touches.length) && t === null; i++) {
        const c = input.touches[i]
        if (c.down && this.contains(c.x, c.y)) {
          t = c
        }
      }
      if (t !== null) {
        this.held = true
        this.touchId = t.id
        this.ringX = toF64(t.x)
        this.ringY = toF64(t.y)
      }
    }
    if (t === null) {
      this.x = 0.0
      this.y = 0.0
      this.knobX = this.ringX
      this.knobY = this.ringY
      return
    }
    const dx = toF64(t.x) - this.ringX
    const dy = toF64(t.y) - this.ringY
    const len = Math.sqrt(dx * dx + dy * dy)
    const reach = Math.min(len, this.radius)
    const ux: f64 = len > 0.0 ? dx / len : 0.0
    const uy: f64 = len > 0.0 ? dy / len : 0.0
    this.knobX = this.ringX + ux * reach
    this.knobY = this.ringY + uy * reach
    const push = reach / this.radius
    const live: f64 = push > this.deadZone ? (push - this.deadZone) / (1.0 - this.deadZone) : 0.0
    this.x = ux * live
    this.y = uy * live
  }

  /**
   * Whether a pixel is inside the stick's region.
   *
   * @param px the pixel's x
   * @param py the pixel's y
   * @returns true for a pixel in [left, left + width) by [top, top + height)
   */
  contains(px: i32, py: i32): boolean {
    return (
      px >= this.left &&
      py >= this.top &&
      toF64(px) - toF64(this.left) < toF64(this.width) &&
      toF64(py) - toF64(this.top) < toF64(this.height)
    )
  }
}

/**
 * A two-finger pinch: the change in the distance between two touches and
 * the motion of their midpoint since the last step. It follows the first
 * two touches down and starts again when either lifts.
 */
export class GfxPinch {
  /** The distance now over the distance at the last step: above 1 spreading, below 1 pinching; 1 while not pinching or on the step it starts. */
  scale: f64
  /** The midpoint's motion in pixels since the last step; 0 while not pinching or on the step it starts. */
  dx: f64
  /** The midpoint's motion in pixels since the last step; 0 while not pinching or on the step it starts. */
  dy: f64
  /** The midpoint between the two touches, in pixels. */
  centreX: f64
  /** The midpoint between the two touches, in pixels. */
  centreY: f64
  /** The distance between the two touches at the last step, in pixels. */
  distance: f64
  /** The first touch's id, while `active`. */
  firstId: i32
  /** The second touch's id, while `active`. */
  secondId: i32
  /** Whether two touches are pinching. */
  active: boolean

  /** A pinch with no touches. */
  constructor() {
    this.scale = 1.0
    this.dx = 0.0
    this.dy = 0.0
    this.centreX = 0.0
    this.centreY = 0.0
    this.distance = 0.0
    this.firstId = 0
    this.secondId = 0
    this.active = false
  }

  /**
   * Follows this step's touches.
   *
   * @param input the step's input
   */
  update(input: GfxInput): void {
    let a: GfxTouch | null = this.active ? gfxTouchById(input, this.firstId) : null
    let b: GfxTouch | null = this.active ? gfxTouchById(input, this.secondId) : null
    const kept = a !== null && b !== null
    if (!kept) {
      a = null
      b = null
      for (let i: i32 = 0; i < toI32(input.touches.length) && b === null; i++) {
        const c = input.touches[i]
        if (c.down) {
          if (a === null) {
            a = c
          } else {
            b = c
          }
        }
      }
    }
    this.scale = 1.0
    this.dx = 0.0
    this.dy = 0.0
    if (a === null || b === null) {
      this.active = false
      return
    }
    const ax = toF64(a.x)
    const ay = toF64(a.y)
    const bx = toF64(b.x)
    const by = toF64(b.y)
    const cx = (ax + bx) / 2.0
    const cy = (ay + by) / 2.0
    const d = Math.sqrt((bx - ax) * (bx - ax) + (by - ay) * (by - ay))
    if (kept) {
      this.scale = this.distance > 0.0 && d > 0.0 ? d / this.distance : 1.0
      this.dx = cx - this.centreX
      this.dy = cy - this.centreY
    }
    this.active = true
    this.firstId = a.id
    this.secondId = b.id
    this.centreX = cx
    this.centreY = cy
    this.distance = d
  }
}

/**
 * A one-finger drag, with its tap and long press. It follows the first
 * touch down while it is the only one; a second finger ends it with no tap
 * and no long press, and from then on it reports no motion (its `dx`, `dy`,
 * `x`, `y` and `moved` hold), and no finger starts a new one until every
 * finger has lifted.
 *
 * A touch that moves further than the slop from where it landed is a drag
 * and taps nothing; one that stays inside it and lifts before the long
 * press's time is a tap, and one that stays inside it that long is a long
 * press.
 *
 * Inside one step the touches' times decide. A finger that lands and lifts
 * inside the step is a tap wherever it lifted, on that step, and does not
 * set `down`. Fingers that take turns inside a step end nothing: a tap and
 * then a finger that stays make `tapped` and `down` true on the same step,
 * with the start and the pixel of the finger that stayed. Two of them down
 * at the same moment are a second finger, and tap nothing. A finger held from
 * an earlier step that lifts on the step another lands is read as lifting
 * first. `tapped` is one flag, so two taps on one step read as one.
 *
 * A touch the system took away (a cancelled touch, a window that lost the
 * focus) is a lift here, so it can be a tap, and so can a flick quick enough
 * to land and lift inside one step.
 */
export class GfxDrag {
  /** The finger's motion in pixels since the last step; 0 while no finger drags or a second one joined. */
  dx: f64
  /** The finger's motion in pixels since the last step; 0 while no finger drags or a second one joined. */
  dy: f64
  /** How long the finger has been down, in milliseconds. */
  heldMs: f64
  /** The furthest a tap or long press may move from where it landed, in pixels. */
  slop: f64
  /** How long a still finger is held to be a long press, in milliseconds. */
  longPressMs: f64
  /** Where the finger landed. */
  startX: i32
  /** Where the finger landed. */
  startY: i32
  /** The finger's pixel. */
  x: i32
  /** The finger's pixel. */
  y: i32
  /** The finger's id, while `down`. */
  touchId: i32
  /** Whether a finger is down. */
  down: boolean
  /** Whether the finger has moved past the slop: from then on it is a drag. */
  moved: boolean
  /** True on the step a finger lifted as a tap. */
  tapped: boolean
  /** True on the one step a still finger reached the long press's time. */
  longPressed: boolean
  // Whether this touch was a long press already, or a second finger ended it.
  private spent: boolean
  // Whether two fingers were down together since the last step that ended with none down.
  private waitLift: boolean

  /**
   * A drag with no finger down.
   *
   * @param slop the furthest a tap may move, in pixels; below 0 is 0
   * @param longPressMs the long press's time in milliseconds; below 1 is 1
   */
  constructor(slop: f64, longPressMs: f64) {
    this.dx = 0.0
    this.dy = 0.0
    this.heldMs = 0.0
    this.slop = slop >= 0.0 ? slop : 0.0
    this.longPressMs = longPressMs >= 1.0 ? longPressMs : 1.0
    this.startX = 0
    this.startY = 0
    this.x = 0
    this.y = 0
    this.touchId = 0
    this.down = false
    this.moved = false
    this.tapped = false
    this.longPressed = false
    this.spent = false
    this.waitLift = false
  }

  /**
   * Follows this step's touches.
   *
   * @param input the step's input
   * @param stepMs the step's length in milliseconds; one that is not finite or below 0 counts as 0
   */
  update(input: GfxInput, stepMs: f64): void {
    this.dx = 0.0
    this.dy = 0.0
    this.tapped = false
    this.longPressed = false
    let first: GfxTouch | null = null
    let tap = false
    let together = false
    for (const c of input.touches) {
      if (c.down || c.pressed) {
        if (first === null || (c.down && !first.down)) {
          first = c
        }
        tap = tap || !c.down
        together = together || downTogether(input, c)
      }
    }
    // Once two fingers were down together, nothing starts until a step ends
    // with none down.
    const wait = this.waitLift || together
    this.waitLift = wait && first !== null && first.down
    const held: GfxTouch | null = this.down ? gfxTouchById(input, this.touchId) : null
    // One that also landed on this step had lifted: that lift ended the drag.
    const t: GfxTouch | null = held !== null && held.pressed ? null : held
    if (t === null) {
      if (this.down && !this.moved && !this.spent) {
        this.tapped = true
      }
      this.down = false
      if (first === null || wait) {
        return
      }
      this.down = first.down
      this.tapped = this.tapped || tap
      this.touchId = first.id
      this.startX = first.x
      this.startY = first.y
      this.x = first.x
      this.y = first.y
      this.heldMs = 0.0
      this.moved = false
      this.spent = false
      return
    }
    this.heldMs += stepMs >= 0.0 && stepMs - stepMs === 0.0 ? stepMs : 0.0
    if (wait) {
      // A second finger joined this drag: it is spent, and reports no motion.
      this.spent = true
      return
    }
    this.dx = toF64(t.x) - toF64(this.x)
    this.dy = toF64(t.y) - toF64(this.y)
    this.x = t.x
    this.y = t.y
    const ox = toF64(t.x) - toF64(this.startX)
    const oy = toF64(t.y) - toF64(this.startY)
    if (ox * ox + oy * oy > this.slop * this.slop) {
      this.moved = true
    }
    if (!this.moved && !this.spent && this.heldMs >= this.longPressMs) {
      this.longPressed = true
      this.spent = true
    }
  }
}
