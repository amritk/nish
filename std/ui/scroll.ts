/**
 * `nish/ui/scroll` — a view onto a node that is larger than its place. The view cuts the
 * node off at its edges and shows the part that two signals say, `Scroll.x` and `Scroll.y`.
 *
 *     import { Rt } from "nish/signals"
 *     import { Input } from "nish/ui/events"
 *     import { makeUi } from "nish/ui/node"
 *     import { scrollView } from "nish/ui/scroll"
 *
 *     export const main = (): i32 => {
 *       const rt = new Rt()
 *       const ui = makeUi(rt)
 *       ui.viewport(200, 100, 1)
 *       const page = ui.column()
 *       for (let i = 0; i < 20; i++) {
 *         page.child(ui.text(`line ${i}`).height(20))
 *       }
 *       const scroll = scrollView(ui, page)
 *       scroll.view.height(100)
 *       ui.dirty.frame()
 *       const input = new Input(ui)
 *       input.move(10, 10)
 *       input.wheel(0, 50)
 *       console.log(scroll.y.get()) // 50
 *       scroll.y.set(1000)
 *       ui.dirty.frame()
 *       console.log(scroll.y.get()) // 300
 *       return 0
 *     }
 *
 * **What moves it:** the wheel, a finger, the thumb of the scrollbar, the arrow keys, Page
 * Up, Page Down, Home and End, and whatever writes the signals. A key works while the
 * view or a node in it has the focus, and that node has no use for the key.
 *
 * **A finger that lets go while it moves leaves the view gliding**, as a page on the web
 * does on a phone, until friction or an end stops it. A finger that lands on the view stops
 * it and clicks nothing, unless it then drags a node with `onPointerMove`, which gets it as
 * a press. When that finger flicks on the same way, the two speeds add up. A
 * press, the wheel, a key or a write of another value to the signal also ends a glide.
 *
 * **What it cannot use goes on.** At its end, a view gives the wheel, the finger and the key
 * to the view it is in, and asks for no frame.
 *
 * **The view needs a size.** Give it a `height`, or a `grow` in a parent that has one. The
 * child is as wide as the view, unless you give it a `width`.
 *
 * Moving the child lays out nothing, but each node in the child takes part in the step: give
 * a long list to `nish/ui/virtual-list` instead. The handlers belong to the scope or effect that made
 * the view, and when that ends the view stays where it is.
 */

import { Handler, Rt, Signal, Store, signal } from "../signals"
import {
  ACTION_PRESS,
  ACTION_RELEASE,
  KEY_DOWN,
  KEY_END,
  KEY_HOME,
  KEY_LEFT,
  KEY_PAGE_DOWN,
  KEY_PAGE_UP,
  KEY_RIGHT,
  KEY_UP,
} from "../term"
import { isChord, isNode } from "./events"
import { Ui, UiNode } from "./node"

const NONE: f64 = 0

// How far an arrow key goes, and the part of the view that Page Up and Page Down go: a
// little of what was in view stays, to read on from.
const LINE: f64 = 40
const PAGE: f64 = 0.875

// The scrollbar: how thick its thumb is, how far from the edge, and the least and the most
// it can be long.
const THUMB: i32 = 6
const THUMB_GAP: i32 = 2
const THUMB_ROUND: i32 = 3
const THUMB_LEAST: f64 = 24
const THUMB_MOST: i32 = 1000000

// A glide, as the web's on a phone. One at a speed `v`, in pixels a second, takes
// `(DRAG * v / FRICTION) ** STRETCH` seconds, and goes `DRAG * v` for each of them. Along the
// way it slows down as `1 - rest ** (1 / DRAG)` does, where `rest` goes from 1 to 0: it starts
// at `v`, and ends with no speed. FRICTION is a friction of 0.015 under gravity, on a screen
// with 160 pixels an inch, times 0.84. STRETCH is 1 / (ln(0.78) / ln(0.9) - 1).
const DRAG: f64 = 0.35
const FRICTION: f64 = 0.015 * 9.80665 * 39.37 * 160 * 0.84
const STRETCH: f64 = 0.7362676066563721
// Below this, in pixels a millisecond, there is no glide.
const SLOWEST: f64 = 0.05

/** The signal of one direction, and what the last frame found out about it. */
class Axis {
  readonly at: Signal<f64>
  readonly thumb: UiNode
  /** The furthest the child may be moved, and how much of it the view shows. */
  end: f64 = 0
  room: f64 = 0
  /** From the edge of the view to the child, when it is not moved. */
  base: f64 = 0
  /** The size of what the child stands for, or below 0 for the child's own. */
  extent: f64 = -1
  length: f64 = 0
  /** Where the thumb was taken, and where the child was then. */
  grabbed: f64 = 0
  from: f64 = 0
  /** Where a glide began and how far it goes, or 0 for none, and where it last put the child. */
  start: f64 = 0
  run: f64 = 0
  put: f64 = 0
  readonly isDown: boolean

  constructor(ui: Ui, isDown: boolean) {
    this.at = signal(ui.rt, NONE)
    this.isDown = isDown
    const thumb = ui.column().absolute().rounded(THUMB_ROUND).opacity(0)
    if (isDown) {
      thumb.top(0).right(THUMB_GAP).width(THUMB)
    } else {
      thumb.left(0).bottom(THUMB_GAP).height(THUMB)
    }
    this.thumb = thumb
  }

  /** The nearest place there is. NaN is the start. */
  near(v: f64): f64 {
    return v > 0 ? Math.min(v, this.end) : NONE
  }

  now(): f64 {
    return this.near(this.at.peek())
  }

  /** Whether there is more that way. */
  canGo(by: f64): boolean {
    const now = this.now()
    return by > 0 ? now < this.end : by < 0 && now > 0
  }

  go(by: f64): boolean {
    if (!this.canGo(by)) {
      return false
    }
    this.at.set(this.near(this.now() + by))
    return true
  }

  /** Puts the thumb where the child is. */
  mark(): void {
    const { end, room, thumb } = this
    if (!(end > 0) || !(room > 0)) {
      thumb.opacity(0)
      return
    }
    const wanted = Math.min(room, Math.max(THUMB_LEAST, (room * room) / (room + end)))
    this.length = Math.floor(wanted)
    const px = wanted < toF64(THUMB_MOST) ? toI32(wanted) : THUMB_MOST
    const at = (this.now() / end) * (room - this.length)
    if (this.isDown) {
      thumb.height(px).shift(NONE, at)
    } else {
      thumb.width(px).shift(at, NONE)
    }
    thumb.opacity(1)
  }

  grab(p: f64): void {
    this.grabbed = p
    this.from = this.now()
  }

  /** Follows the pointer that took the thumb. */
  follow(p: f64): void {
    const track = this.room - this.length
    if (track > 0) {
      this.at.set(this.near(this.from + ((p - this.grabbed) * this.end) / track))
    }
  }

  /** Starts a glide that goes `run`. */
  launch(run: f64): void {
    this.start = this.now()
    this.run = run
    this.put = this.at.peek()
  }

  /** Moves the place it is at, as what is before it got another size. A glide goes on from there. */
  carry(to: f64): void {
    const isOwn = this.at.peek() === this.put
    this.start += to - this.put
    this.at.set(to)
    if (isOwn) {
      this.put = to
    }
  }

  /**
   * Goes a part of the glide, from its start. An end stops it, and so does another write. A
   * view that lost its size stays where it is, as `settle` leaves it.
   */
  coast(part: f64): boolean {
    if (this.run === 0 || !(this.room > 0) || this.at.peek() !== this.put) {
      this.run = 0
      return false
    }
    this.at.set(this.near(this.start + this.run * part))
    this.put = this.at.peek()
    if (!this.canGo(this.run)) {
      this.run = 0
    }
    return this.run !== 0
  }
}

/** A view that `scrollView` made. */
export class Scroll {
  /** The node to put in the tree and to give a size. */
  readonly view: UiNode
  /**
   * How far the child is moved to the left, in the pixels of `UiNode.x`. Write it to scroll:
   * the next frame changes one out of range to the nearest there is, and NaN to 0.
   */
  readonly x: Signal<f64>
  /** How far the child is moved up. */
  readonly y: Signal<f64>
  /** @internal */
  readonly body: UiNode
  /** @internal */
  readonly across: Axis
  /** @internal */
  readonly down: Axis
  /** What goes on after a finger lets go. @internal */
  glider: Handler | null = null
  /** How long the glide takes, how much of that is over, and when that was. @internal */
  duration: f64 = 0
  /** @internal */
  elapsed: f64 = 0
  /** @internal */
  last: f64 = 0

  /** @internal */
  constructor(ui: Ui, body: UiNode) {
    this.across = new Axis(ui, false)
    this.down = new Axis(ui, true)
    this.x = this.across.at
    this.y = this.down.at
    this.body = body
    body.shrink(0)
    this.view = ui.column().clip(true).minWidth(0).minHeight(0).tabIndex(0)
    this.view.child(body).child(this.across.thumb).child(this.down.thumb)
  }

  /**
   * How far there is to scroll to the right.
   *
   * @returns the furthest `x` goes, as of the last frame: 0 when the child fits.
   */
  endX(): f64 {
    return this.across.end
  }

  /**
   * How far there is to scroll down.
   *
   * @returns the furthest `y` goes, as of the last frame: 0 when the child fits.
   */
  endY(): f64 {
    return this.down.end
  }

  /**
   * Scrolls by a number of pixels, as far as there is more. It ends a glide.
   *
   * @param dx - how far to the right. Below 0 is to the left.
   * @param dy - how far down. Below 0 is up.
   * @returns `false` when it did not move.
   */
  by(dx: f64, dy: f64): boolean {
    this.halt()
    const across = this.across.go(dx)
    return this.down.go(dy) || across
  }

  /**
   * Scrolls no further than it takes to bring a part of the child into view. One that is
   * larger than the view gets its start there, unless it fills the view already. It ends a glide.
   *
   * @param left - from the left edge of the child, in the pixels of `UiNode.x`.
   * @param top - from its top edge.
   * @param w - how wide the part is.
   * @param h - how high it is.
   */
  show(left: f64, top: f64, w: f64, h: f64): void {
    this.halt()
    reach(this.across, left, w)
    reach(this.down, top, h)
  }

  /** Ends the glide, when it is this view that glides. @internal */
  halt(): void {
    const { routing } = this.view.ui
    if (isNode(routing.gliding, this.view)) {
      routing.rest()
    }
  }

  /**
   * Says how high what the child stands for is, when that is not the child's own height. The
   * next frame brings `y` back into range. @internal
   */
  tall(h: f64): void {
    const { down, view } = this
    if (h !== down.extent) {
      down.extent = h
      down.end = beyond(down, h, NONE)
      view.ui.dirty.content(view)
    }
  }

  /** Works out how far it goes from what the last frame laid out. @internal */
  fit(): void {
    const { across, body, down, view } = this
    across.room = view.w() - view.edge(0) - view.edge(2)
    down.room = view.h() - view.edge(1) - view.edge(3)
    across.base = body.x() - body.shiftX - view.x() - view.edge(0)
    down.base = body.y() - body.shiftY - view.y() - view.edge(1)
    across.end = beyond(across, body.w(), view.inset(2) - view.edge(2))
    down.end = beyond(down, body.h(), view.inset(3) - view.edge(3))
    this.place()
    settle(across)
    settle(down)
  }

  /** Moves the child to where the signals say. @internal */
  place(): void {
    const { across, body, down } = this
    body.shift(-across.now(), -down.now())
    across.mark()
    down.mark()
  }
}

// How much there is past what the view shows. Half a pixel is no reason to scroll.
const beyond = (a: Axis, size: f64, pad: f64): f64 => {
  const over = (a.extent >= 0 ? a.extent : size + pad) + a.base - a.room
  return a.room > 0 && over >= 0.5 ? over : NONE
}

// A view with no room yet, or not any more, keeps its place for when it has some.
const settle = (a: Axis): void => {
  if (!(a.room > 0)) {
    return
  }
  const v = a.at.peek()
  const near = a.near(v)
  if (v !== near) {
    a.at.set(near)
  }
}

const reach = (a: Axis, start: f64, size: f64): void => {
  const first = a.base + start
  const last = first + size
  const now = a.now()
  const end = now + a.room
  if ((first >= now && last <= end) || (first <= now && last >= end)) {
    return
  }
  a.at.set(a.near(first < now || size > a.room ? first : last - a.room))
}

const VIEWS = new Array<Views | null>(1)

/** The scroll views of one graph. */
class Views {
  readonly rt: Rt
  readonly made: Store<Scroll>
  before: Views | null = null

  constructor(rt: Rt) {
    this.rt = rt
    this.made = new Store<Scroll>(rt, rt.addStore(updateViews))
  }
}

// The one it finds goes first: a program with several graphs changes one of them many times over.
const viewsOf = (rt: Rt): Views | null => {
  const first = VIEWS[0]
  let at = first
  let passed: Views | null = null
  while (at !== null && at.rt !== rt) {
    passed = at
    at = at.before
  }
  if (at !== null && passed !== null) {
    passed.before = at.before
    at.before = first
    VIEWS[0] = at
  }
  return at
}

const makeViews = (rt: Rt): Views => {
  const had = viewsOf(rt)
  if (had !== null) {
    return had
  }
  const views = new Views(rt)
  views.before = VIEWS[0]
  VIEWS[0] = views
  return views
}

const updateViews = (rt: Rt, n: i32): boolean => viewsOf(rt)?.made.update(n) ?? false

const move = (s: Scroll): void => {
  const { border } = s.view.ui.theme().get()
  s.across.thumb.background(border)
  s.down.thumb.background(border)
  const x = s.x.get()
  const y = s.y.get()
  s.place()
  if (x !== s.across.near(x) || y !== s.down.near(y)) {
    // The end may be further away by the time the next frame has laid out what changed.
    s.view.ui.dirty.content(s.view)
  }
}

const measure = (s: Scroll): void => {
  s.fit()
}

const turn = (s: Scroll): void => {
  const { event } = s.view.ui
  if (s.across.go(event.wheelX)) {
    event.wheelX = 0
  }
  if (s.down.go(event.wheelY)) {
    event.wheelY = 0
  }
  if (event.wheelX !== 0 || event.wheelY !== 0) {
    event.pass()
  }
}

// Up and down also move a view that only goes sideways, but for the arrow keys.
const steer = (s: Scroll): void => {
  const { across, down } = s
  const { event } = s.view.ui
  const main = down.end > 0 ? down : across
  let isMoved = false
  if (!isChord(event.modifiers)) {
    switch (event.key) {
      case KEY_LEFT:
        isMoved = across.go(-LINE)
        break
      case KEY_RIGHT:
        isMoved = across.go(LINE)
        break
      case KEY_UP:
        isMoved = down.go(-LINE)
        break
      case KEY_DOWN:
        isMoved = down.go(LINE)
        break
      case KEY_PAGE_UP:
        isMoved = main.go(-PAGE * main.room)
        break
      case KEY_PAGE_DOWN:
        isMoved = main.go(PAGE * main.room)
        break
      case KEY_HOME:
        isMoved = main.go(-main.end)
        break
      case KEY_END:
        isMoved = main.go(main.end)
        break
      default:
        break
    }
  }
  if (!isMoved) {
    event.pass()
  }
}

const drag = (s: Scroll): void => {
  const { across, down } = s
  const { event } = s.view.ui
  // The content follows the finger, so it goes the other way than the view.
  const dx = -event.dragX
  const dy = -event.dragY
  if (event.action === ACTION_PRESS) {
    const isAcross = Math.abs(dx) > Math.abs(dy)
    if (!(isAcross ? across.canGo(dx) : down.canGo(dy))) {
      event.pass()
      return
    }
  }
  s.by(dx, dy)
  if (event.action === ACTION_RELEASE) {
    fling(s)
  }
}

// Goes on from where a finger let go, at the finger's speed.
const fling = (s: Scroll): void => {
  const { across, down, view } = s
  const { routing } = view.ui
  const { pace } = routing
  const vx = across.canGo(-pace.speedX) ? -pace.speedX : NONE
  const vy = down.canGo(-pace.speedY) ? -pace.speedY : NONE
  const speed = Math.sqrt(vx * vx + vy * vy)
  if (!(speed >= SLOWEST)) {
    return
  }
  s.duration = 1000 * Math.pow((DRAG * speed * 1000) / FRICTION, STRETCH)
  s.elapsed = 0
  s.last = routing.now
  across.launch(DRAG * vx * s.duration)
  down.launch(DRAG * vy * s.duration)
  routing.glide = s.glider
  routing.gliding = view
}

const glide = (s: Scroll): void => {
  const { across, down, duration } = s
  const { routing } = s.view.ui
  const ms = routing.now - s.last
  s.last = routing.now
  // A clock that goes back, or is NaN, stops nothing for good: the glide goes on from there.
  s.elapsed += ms > 0 ? ms : NONE
  const rest = Math.max(NONE, 1 - s.elapsed / duration)
  const part = 1 - Math.pow(rest, 1 / DRAG)
  const isAcross = across.coast(part)
  const isDown = down.coast(part)
  if (rest === 0 || !(isAcross || isDown)) {
    routing.rest()
    return
  }
  // For a finger that lands on it: what is left of the speed, the way the finger went.
  const left = -Math.pow(rest, 1 / DRAG - 1) / (DRAG * duration)
  routing.pace.speedX = across.run * left
  routing.pace.speedY = down.run * left
}

// Every place here is where the last frame put it, so two of these before the next one add up.
const reveal = (s: Scroll): void => {
  const { across, body, down, view } = s
  const { shown } = view.ui.routing
  const { bottom, left, right, top } = shown
  s.show(left - body.x(), top - body.y(), right - left, bottom - top)
  // Where it will be, for the view that this one is in.
  const toX = view.x() + view.edge(0) + across.base - across.now() - body.x()
  const toY = view.y() + view.edge(1) + down.base - down.now() - body.y()
  shown.left += toX
  shown.right += toX
  shown.top += toY
  shown.bottom += toY
}

// One handler for both thumbs, for a press and for what follows it.
const hold = (s: Scroll): void => {
  const { event, routing } = s.view.ui
  const isAcross = isNode(routing.held, s.across.thumb)
  if (!isAcross && !isNode(routing.held, s.down.thumb)) {
    return
  }
  const axis = isAcross ? s.across : s.down
  const p = isAcross ? event.x : event.y
  if (event.action === ACTION_PRESS) {
    axis.grab(p)
  } else {
    axis.follow(p)
  }
}

/**
 * Puts a node in a view that scrolls. The view shows nothing until it is
 * in a tree and has a size.
 *
 * @param ui - the tree the view is for.
 * @param child - a node of the same tree with no parent. The view is its parent from here on.
 * @returns the scroll. Its `view` goes in the tree.
 */
export const scrollView = (ui: Ui, child: UiNode): Scroll => {
  const s = new Scroll(ui, child)
  const { made } = makeViews(ui.rt)
  const holds = made.handler(s, hold)
  s.glider = made.handler(s, glide)
  s.view.onWheel(made.handler(s, turn)).onKey(made.handler(s, steer))
  s.view.onDrag(made.handler(s, drag)).onReveal(made.handler(s, reveal))
  s.across.thumb.onPointerDown(holds).onPointerMove(holds)
  s.down.thumb.onPointerDown(holds).onPointerMove(holds)
  made.effect(s, move)
  ui.dirty.afterLayout(made.handler(s, measure))
  return s
}
