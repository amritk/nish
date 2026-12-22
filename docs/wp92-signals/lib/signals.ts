// The typed layer over `graph.ts`: the handles an app holds, and `Store<C>`,
// which keeps contexts and functions of one context type.

import {
  COMPUTED_BOOL,
  COMPUTED_F64,
  COMPUTED_I32,
  COMPUTED_TEXT,
  EFFECT,
  HANDLER,
  Rt,
  SCOPE,
  SIGNAL,
  setAt,
} from './graph'
import { TextBuf } from './text'

/** Computes a number or a boolean from its context. */
export type Derive<C, T> = (ctx: C) => T
/** Writes a text from its context. */
export type Write<C> = (ctx: C, out: TextBuf) => void
/** An effect's or a handler's body. */
export type Act<C> = (ctx: C) => void

/** Why a checked read has no value. */
export enum Stale {
  Disposed = 1,
}

/** The read handle of a signal or a computed, made once with its node. */
export class Ref<T> {
  readonly rt: Rt
  readonly node: i32
  readonly gen: i32
  value: T

  constructor(rt: Rt, node: i32, value: T) {
    this.rt = rt
    this.node = node
    this.gen = rt.genOf(node)
    this.value = value
  }

  live(): boolean {
    return this.rt.live(this.node, this.gen)
  }

  /** The current value, recorded as read. After dispose, the last value and no edge. */
  get(): T {
    this.rt.track(this.node, this.gen)
    return this.value
  }

  /** The current value, with no edge made. */
  peek(): T {
    if (this.live()) {
      this.rt.settle(this.node)
    }
    return this.value
  }

  /** As `get`, but says when the node is gone. */
  read(): Result<T, Stale> {
    if (!this.rt.track(this.node, this.gen)) {
      return Err(Stale.Disposed)
    }
    return Ok(this.value)
  }

  dispose(): boolean {
    return this.rt.dispose(this.node, this.gen)
  }
}

/** A value an app writes. */
export class Signal<T> {
  readonly ref: Ref<T>

  constructor(ref: Ref<T>) {
    this.ref = ref
  }

  get(): T {
    return this.ref.get()
  }

  peek(): T {
    return this.ref.value
  }

  /** Writes the value. `false` when the signal is disposed or a computed is running. */
  set(v: T): boolean {
    const r = this.ref
    if (!r.live() || !r.rt.canChange()) {
      return false
    }
    if (r.value !== v) {
      r.value = v
      r.rt.changed(r.node)
    }
    return true
  }

  dispose(): boolean {
    return this.ref.dispose()
  }
}

export const signal = <T>(rt: Rt, value: T): Signal<T> => {
  return new Signal<T>(new Ref<T>(rt, rt.node(SIGNAL, 0, 0), value))
}

/** An editable text: one buffer, changed in place, with one node for its readers. */
export class Text {
  readonly ref: Ref<TextBuf>

  constructor(rt: Rt, s: string) {
    const buf = new TextBuf()
    buf.splice(0, 0, s)
    this.ref = signal(rt, buf).ref
  }

  /**
   * Replaces the bytes from `from` up to `to` by `s`. `false` when the range is
   * not inside the text, after dispose, or while a computed runs.
   */
  splice(from: i32, to: i32, s: string): boolean {
    const r = this.ref
    if (!r.live() || !r.rt.canChange()) {
      return false
    }
    if (!r.value.splice(from, to, s)) {
      return false
    }
    if (!r.value.same) {
      r.rt.changed(r.node)
    }
    return true
  }

  set(s: string): boolean {
    return this.splice(0, this.ref.value.length, s)
  }

  get(): TextBuf {
    return this.ref.get()
  }

  dispose(): boolean {
    return this.ref.dispose()
  }
}

/** An effect. It runs when made, and again after a value it read changes. */
export class Effect {
  readonly rt: Rt
  readonly node: i32
  readonly gen: i32

  constructor(rt: Rt, node: i32) {
    this.rt = rt
    this.node = node
    this.gen = rt.genOf(node)
  }

  dispose(): boolean {
    return this.rt.dispose(this.node, this.gen)
  }
}

/** A function an event calls. It has no edges, and its writes are one batch. */
export class Handler {
  readonly rt: Rt
  readonly node: i32
  readonly gen: i32

  constructor(rt: Rt, node: i32) {
    this.rt = rt
    this.node = node
    this.gen = rt.genOf(node)
  }

  fire(): boolean {
    const rt = this.rt
    if (!rt.live(this.node, this.gen) || !rt.canChange()) {
      return false
    }
    rt.runHandler(this.node)
    return true
  }

  dispose(): boolean {
    return this.rt.dispose(this.node, this.gen)
  }
}

/** Owns every node made between `enter` and `leave`. */
export class Scope {
  readonly rt: Rt
  readonly node: i32
  readonly gen: i32
  outer: i32 = 0
  outerGen: i32 = 0
  entered: boolean = false

  constructor(rt: Rt) {
    const n = rt.node(SCOPE, 0, 0)
    this.rt = rt
    this.node = n
    this.gen = rt.genOf(n)
  }

  enter(): boolean {
    const rt = this.rt
    if (this.entered || !rt.live(this.node, this.gen)) {
      return false
    }
    this.outer = rt.current
    this.outerGen = rt.genOf(rt.current)
    this.entered = true
    rt.current = this.node
    return true
  }

  /**
   * `false` when the scope is not entered, or was disposed: `dispose` has left it already.
   * When the owner outside was disposed meanwhile, what is made next has no owner.
   */
  leave(): boolean {
    const rt = this.rt
    const was = this.entered
    this.entered = false
    if (!was || !rt.live(this.node, this.gen)) {
      return false
    }
    rt.current = rt.genOf(this.outer) === this.outerGen ? this.outer : 0
    return true
  }

  dispose(): boolean {
    return this.rt.dispose(this.node, this.gen)
  }
}

/** The contexts, functions and values of one kind of computed. */
class Cells<C, T> {
  ctx: C[] = []
  fns: Derive<C, T>[] = []
  refs: Ref<T>[] = []

  put(i: i32, c: C, f: Derive<C, T>, r: Ref<T>): void {
    setAt(this.ctx, i, c)
    setAt(this.fns, i, f)
    setAt(this.refs, i, r)
  }

  update(i: i32): boolean {
    if (i < 0 || i >= this.ctx.length || i >= this.fns.length || i >= this.refs.length) {
      return false
    }
    const r = this.refs[i]
    const v = this.fns[i](this.ctx[i])
    if (r.value === v) {
      return false
    }
    r.value = v
    return true
  }
}

/** Contexts and functions of one context type `C`. */
export class Store<C> {
  readonly rt: Rt
  readonly id: i32
  i32s: Cells<C, i32>
  f64s: Cells<C, f64>
  bools: Cells<C, boolean>
  textCtx: C[] = []
  textFns: Write<C>[] = []
  textRefs: Ref<TextBuf>[] = []
  actCtx: C[] = []
  actFns: Act<C>[] = []

  constructor(rt: Rt, id: i32) {
    this.rt = rt
    this.id = id
    this.i32s = new Cells<C, i32>()
    this.f64s = new Cells<C, f64>()
    this.bools = new Cells<C, boolean>()
  }

  node(kind: i32, slot: i32): i32 {
    return this.rt.node(kind, this.id, slot)
  }

  computedI32(c: C, f: Derive<C, i32>): Ref<i32> {
    const n = this.node(COMPUTED_I32, this.i32s.ctx.length)
    const r = new Ref<i32>(this.rt, n, 0)
    if (n !== 0) {
      this.i32s.put(this.rt.slotOf(n), c, f, r)
    }
    return r
  }

  computedF64(c: C, f: Derive<C, f64>): Ref<f64> {
    const n = this.node(COMPUTED_F64, this.f64s.ctx.length)
    const r = new Ref<f64>(this.rt, n, 0.0)
    if (n !== 0) {
      this.f64s.put(this.rt.slotOf(n), c, f, r)
    }
    return r
  }

  computedBool(c: C, f: Derive<C, boolean>): Ref<boolean> {
    const n = this.node(COMPUTED_BOOL, this.bools.ctx.length)
    const r = new Ref<boolean>(this.rt, n, false)
    if (n !== 0) {
      this.bools.put(this.rt.slotOf(n), c, f, r)
    }
    return r
  }

  computedStr(c: C, f: Write<C>): Ref<TextBuf> {
    const n = this.node(COMPUTED_TEXT, this.textCtx.length)
    const i = this.rt.slotOf(n)
    const r = new Ref<TextBuf>(this.rt, n, this.spareText(n, i))
    if (n !== 0) {
      setAt(this.textCtx, i, c)
      setAt(this.textFns, i, f)
      setAt(this.textRefs, i, r)
    }
    return r
  }

  // A freed node's bytes move on to the next one, so the old handle reads as
  // empty, never as the new node's text.
  spareText(n: i32, i: i32): TextBuf {
    if (n !== 0 && i >= 0 && i < this.textRefs.length) {
      return this.textRefs[i].value.moveOut()
    }
    return new TextBuf()
  }

  act(kind: i32, c: C, f: Act<C>): i32 {
    const n = this.node(kind, this.actCtx.length)
    const i = this.rt.slotOf(n)
    if (n !== 0) {
      setAt(this.actCtx, i, c)
      setAt(this.actFns, i, f)
    }
    return n
  }

  effect(c: C, f: Act<C>): Effect {
    const n = this.act(EFFECT, c, f)
    const e = new Effect(this.rt, n)
    if (n !== 0) {
      this.rt.runEffect(n)
    }
    return e
  }

  handler(c: C, f: Act<C>): Handler {
    return new Handler(this.rt, this.act(HANDLER, c, f))
  }

  // A handle of another store, another runtime or a freed node changes nothing.
  mine(rt: Rt, n: i32, gen: i32): boolean {
    return rt === this.rt && rt.live(n, gen) && rt.storeOf(n) === this.id && rt.canChange()
  }

  /** Points a text computed at another context, as a recycled row does. S2 has one per kind. */
  setCtxStr(r: Ref<TextBuf>, c: C): boolean {
    const mine = this.mine(r.rt, r.node, r.gen)
    const i = this.rt.slotOf(r.node)
    if (!mine || i < 0 || i >= this.textCtx.length) {
      return false
    }
    this.textCtx[i] = c
    this.rt.invalidate(r.node)
    return true
  }

  updateText(i: i32): boolean {
    if (i < 0 || i >= this.textRefs.length) {
      return false
    }
    const t = this.textRefs[i].value
    t.begin()
    if (i < this.textCtx.length && i < this.textFns.length) {
      this.textFns[i](this.textCtx[i], t)
    }
    return t.end()
  }

  /** What a store's bridge calls. */
  update(n: i32): boolean {
    const i = this.rt.slotOf(n)
    const kind = this.rt.kindOf(n)
    if (kind === COMPUTED_I32) {
      return this.i32s.update(i)
    }
    if (kind === COMPUTED_F64) {
      return this.f64s.update(i)
    }
    if (kind === COMPUTED_BOOL) {
      return this.bools.update(i)
    }
    if (kind === COMPUTED_TEXT) {
      return this.updateText(i)
    }
    if (i >= 0 && i < this.actCtx.length && i < this.actFns.length) {
      this.actFns[i](this.actCtx[i])
    }
    return false
  }
}
