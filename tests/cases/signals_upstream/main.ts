// The tests of alien-signals 3.2.1 (tests/effect.spec.ts, effectScope.spec.ts and
// trigger.spec.ts), ported to std/signals.
//
// Ported from alien-signals 3.2.1 (https://github.com/stackblitz/alien-signals).
// Copyright (c) 2024-present Johnson Chu. Used under the MIT License; see
// std/LICENSE-alien-signals.
//
// Each check is named after the upstream test it ports. An effect of std/signals
// gives back no cleanup function, so the order upstream logs from cleanups is read
// in two other ways:
//
// - "the old inner is cleaned up before the outer runs" is the old handle being
//   dead when the outer runs again, which logs `inner:gone`;
// - the order a dispose frees nodes in is the order the next effects take them in,
//   backwards, since the node freed last is the first one used again.
//
// Not ported, for want of what they test:
//
// - "should support custom recurse effect" clears a flag to let an effect follow its
//   own writes; an effect of std/signals never does (`signals_effects` pins that);
// - "computed unwatched: ..." and "effect created inside computed: ..." make effects
//   inside a computed, which is refused here (`signals_misuse` pins that);
// - the two `trigger` tests with nothing to notify or no subscriber: there is no
//   `trigger`. A `Text` is the value changed in place, and the other three use it.
import { Effect, Ref, Rt, Scope, Signal, signal, Store, Text } from 'nish/signals'
import { Suite } from 'nish/testing'

class Cx {
  rt: Rt
  store: Store<Cx>
  a: Signal<i32>
  b: Signal<i32>
  text1: Text
  text2: Text
  log: string[] = []
  /** The effects made below, oldest first. */
  made: Effect[] = []

  constructor(rt: Rt, store: Store<Cx>) {
    this.rt = rt
    this.store = store
    this.a = signal(rt, 0)
    this.b = signal(rt, 0)
    this.text1 = new Text(rt, '')
    this.text2 = new Text(rt, '')
  }

  /** What was logged since the last call. */
  took(): string {
    const s = this.log.join(' ')
    this.log = []
    return s
  }
}

const STORE = new Array<Store<Cx> | null>(1)

const update = (_rt: Rt, n: i32): boolean => {
  const s = STORE[0]
  return s === null ? false : s.update(n)
}

const nothing = (_c: Cx): void => {}

const inner = (c: Cx): void => {
  c.b.get()
  c.log.push('inner:run')
}

/** Logs whether the effect an earlier run made is gone, then makes the next. */
const again = (c: Cx): void => {
  if (c.made.length > 0) {
    c.log.push(c.made[0].dispose() ? 'inner:kept' : 'inner:gone')
  }
  c.log.push('outer:run')
  c.made = [c.store.effect(c, inner)]
}

const outer = (c: Cx): void => {
  c.a.get()
  again(c)
}

const outerWithScope = (c: Cx): void => {
  c.a.get()
  const scope = new Scope(c.rt)
  scope.enter()
  again(c)
  scope.leave()
}

const siblings = (c: Cx): void => {
  c.a.get()
  c.made = [c.store.effect(c, nothing), c.store.effect(c, nothing), c.store.effect(c, nothing)]
}

const child = (c: Cx): void => {
  c.made.push(c.store.effect(c, nothing))
}

const threeLevels = (c: Cx): void => {
  c.made.push(c.store.effect(c, child))
}

/**
 * Whether the nodes of `want` were freed last to first: the next effects take
 * the node freed last first.
 */
const freedBackwards = (c: Cx, want: Effect[]): boolean => {
  let ok = want.length > 0
  const next: Effect[] = []
  for (const w of want) {
    const e = c.store.effect(c, nothing)
    next.push(e)
    ok = ok && e.node === w.node
  }
  for (const e of next) {
    e.dispose()
  }
  return ok
}

const effects = (t: Suite, rt: Rt, s: Store<Cx>): void => {
  const c = new Cx(rt, s)
  const e = s.effect(c, outer)
  t.eqStr('cleanup order on outer re-run: the first run', c.took(), 'outer:run inner:run')
  c.a.set(1)
  t.eqStr('cleanup order on outer re-run: inner before outer, before new run', c.took(), 'inner:gone outer:run inner:run')
  c.b.set(1)
  t.eqStr('an inner-only re-run', c.took(), 'inner:run')
  c.a.set(2)
  t.eqStr('cleanup order is correct on outer re-run after a prior inner-only re-run', c.took(), 'inner:gone outer:run inner:run')
  const last = c.made[0]
  t.ok('cleanup order on dispose: inner before outer', e.dispose() && freedBackwards(c, [e, last]))

  const d = new Cx(rt, s)
  const f = s.effect(d, siblings)
  const old = d.made
  d.a.set(1)
  // The run took the three freed nodes again, the one freed last first.
  t.ok('sibling cleanup order on outer re-run: reverse creation (LIFO)', d.made[0].node === old[0].node && d.made[1].node === old[1].node && d.made[2].node === old[2].node)
  t.ok('and the old three are gone', !old[0].dispose() && !old[1].dispose() && !old[2].dispose())
  t.ok('sibling cleanup order on dispose: reverse creation (LIFO)', f.dispose() && freedBackwards(d, [f, d.made[0], d.made[1], d.made[2]]))

  const g = new Cx(rt, s)
  const top = s.effect(g, threeLevels)
  // The grandchild was pushed first: it was made while the child's run was still on.
  t.ok('three-level nested cleanup on dispose: deepest first (depth-first reverse)', top.dispose() && freedBackwards(g, [top, g.made[1], g.made[0]]))

  const h = new Cx(rt, s)
  s.effect(h, outer)
  h.took()
  h.b.set(1)
  t.eqStr('outer effect keeps responding to its own dep: an inner re-run leaves the outer', h.took(), 'inner:run')
  h.a.set(1)
  t.eqStr('outer effect keeps responding to its own dep after inner re-runs', h.took(), 'inner:gone outer:run inner:run')
}

const effectScopes = (t: Suite, rt: Rt, s: Store<Cx>): void => {
  const c = new Cx(rt, s)
  const one = new Scope(rt)
  one.enter()
  const e = s.effect(c, inner)
  one.leave()
  c.took()
  t.ok('scope dispose runs child effect cleanup', one.dispose() && !e.dispose())
  c.b.set(1)
  t.eqStr('and the child never runs again', c.took(), '')

  const three = new Scope(rt)
  three.enter()
  const e1 = s.effect(c, nothing)
  const e2 = s.effect(c, nothing)
  const e3 = s.effect(c, nothing)
  three.leave()
  t.ok('scope dispose: sibling effects clean up in reverse creation (LIFO)', three.dispose() && freedBackwards(c, [e1, e2, e3]))

  const nested = new Scope(rt)
  nested.enter()
  const parent = s.effect(c, child)
  nested.leave()
  t.ok('scope dispose: nested effect cleanup runs depth-first reverse', nested.dispose() && freedBackwards(c, [parent, c.made[0]]))

  const d = new Cx(rt, s)
  s.effect(d, outerWithScope)
  t.eqStr('scope as intermediate parent: the first run', d.took(), 'outer:run inner:run')
  d.a.set(1)
  t.eqStr('scope as intermediate parent: cleanup order respects nesting', d.took(), 'inner:gone outer:run inner:run')
}

const length1 = (c: Cx): i32 => c.text1.get().length

const length2 = (c: Cx): i32 => c.text2.get().length

const seeBoth = (c: Cx): void => {
  c.text1.get()
  c.text2.get()
  c.log.push('run')
}

const inPlace = (t: Suite, rt: Rt, s: Store<Cx>): void => {
  const c = new Cx(rt, s)
  const n1: Ref<i32> = s.computedI32(c, length1)
  const n2: Ref<i32> = s.computedI32(c, length2)
  t.eqI32('should trigger updates for dependent computed signals: before', n1.get(), 0)
  c.text1.splice(0, 0, '1')
  t.eqI32('should trigger updates for dependent computed signals', n1.get(), 1)
  t.eqI32('should trigger updates for the second source signal: before', n2.get(), 0)
  c.text2.splice(0, 0, '1')
  t.eqI32('should trigger updates for the second source signal', n2.get(), 1)
  s.effect(c, seeBoth)
  t.eqStr('should trigger effect once: the first run', c.took(), 'run')
  rt.begin()
  c.text1.splice(0, 0, '1')
  c.text2.splice(0, 0, '1')
  rt.end()
  t.eqStr('should trigger effect once', c.took(), 'run')
}

export const main = (): i32 => {
  const t = new Suite('signals_upstream')
  const rt = new Rt()
  const s = new Store<Cx>(rt, rt.addStore(update))
  STORE[0] = s
  effects(t, rt, s)
  effectScopes(t, rt, s)
  inPlace(t, rt, s)
  return t.done()
}
