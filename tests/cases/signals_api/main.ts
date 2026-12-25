// std/signals: every kind of computed and its `setCtx`, the bytes a text is made of,
// and scopes left in the wrong order. It runs in both number modes, so each literal
// that has to be an i32 says so.
import { Effect, Handler, Ref, Rt, Scope, Signal, signal, Stale, Store, Text, TextBuf } from 'nish/signals'
import { Suite } from 'nish/testing'

const SUITE = new Array<Suite | null>(1)

const expect = (name: string, ok: boolean): void => {
  const t = SUITE[0]
  if (t !== null) {
    t.ok(name, ok)
  }
}

class Cx {
  rt: Rt
  a: Signal<i32>
  x: Signal<f64>
  on: Signal<boolean>
  words: Text
  half: Ref<f64> | null = null
  scope: Scope | null = null
  runs: i32 = 0
  ok: boolean = false

  constructor(rt: Rt, a: i32, x: f64, on: boolean, words: string) {
    this.rt = rt
    this.a = signal(rt, a)
    this.x = signal(rt, x)
    this.on = signal(rt, on)
    this.words = new Text(rt, words)
  }
}

const APP = new Array<Store<Cx> | null>(3)

const updateFirst = (_rt: Rt, n: i32): boolean => {
  const s = APP[0]
  return s === null ? false : s.update(n)
}

const updateSecond = (_rt: Rt, n: i32): boolean => {
  const s = APP[1]
  return s === null ? false : s.update(n)
}

const updateThird = (_rt: Rt, n: i32): boolean => {
  const s = APP[2]
  return s === null ? false : s.update(n)
}

const bump = (n: i32): i32 => (n < 1000000000 ? n + 1 : n)

const one = (rt: Rt): Cx => new Cx(rt, 1, 0.5, true, 'ada')

const two = (rt: Rt): Cx => new Cx(rt, 2, 1.5, false, 'grace')

const low = (c: Cx): i32 => c.a.get() & 15

const half = (c: Cx): f64 => c.x.get() / 2.0

const flip = (c: Cx): boolean => !c.on.get()

const quote = (c: Cx, out: TextBuf): void => {
  out.put(39)
  out.text(c.words.get())
  out.put(39)
}

const seeHalf = (c: Cx): void => {
  const h = c.half
  c.runs = bump(c.runs)
  if (h !== null) {
    h.get()
  }
}

const seeX = (c: Cx): void => {
  c.x.get()
  c.runs = bump(c.runs)
}

/** One handle of each kind, and the context a computed tries to give it. */
class Aim {
  s: Store<Cx>
  i: Ref<i32>
  f: Ref<f64>
  b: Ref<boolean>
  t: Ref<TextBuf>
  c: Cx

  constructor(s: Store<Cx>, i: Ref<i32>, f: Ref<f64>, b: Ref<boolean>, t: Ref<TextBuf>, c: Cx) {
    this.s = s
    this.i = i
    this.f = f
    this.b = b
    this.t = t
    this.c = c
  }
}

const AIM = new Array<Aim | null>(1)

// How many it re-pointed, which is none: a computed only reads.
const repoints = (_c: Cx): i32 => {
  const w = AIM[0]
  if (w === null) {
    return -1
  }
  const i: i32 = w.s.setCtxI32(w.i, w.c) ? 1 : 0
  const f: i32 = w.s.setCtxF64(w.f, w.c) ? 1 : 0
  const b: i32 = w.s.setCtxBool(w.b, w.c) ? 1 : 0
  const t: i32 = w.s.setCtxStr(w.t, w.c) ? 1 : 0
  return i + f + b + t
}

const kinds = (rt: Rt, s: Store<Cx>, other: Store<Cx>): void => {
  const c = one(rt)
  const d = two(rt)
  const i = s.computedI32(c, low)
  const f = s.computedF64(c, half)
  const b = s.computedBool(c, flip)
  const t = s.computedStr(c, quote)
  // The other store's own first places, which a handle of `s` must not reach.
  const oi = other.computedI32(d, low)
  const of = other.computedF64(d, half)
  const ob = other.computedBool(d, flip)
  const ot = other.computedStr(d, quote)
  expect('a computed of each kind', i.get() === 1 && f.get() === 0.25 && !b.get() && t.get().toStr() === "'ada'")
  expect('setCtxI32 re-points one', s.setCtxI32(i, d) && i.get() === 2)
  expect('setCtxF64 re-points one', s.setCtxF64(f, d) && f.get() === 0.75)
  expect('setCtxBool re-points one', s.setCtxBool(b, d) && b.get())
  expect('setCtxStr re-points one', s.setCtxStr(t, d) && t.get().toStr() === "'grace'")
  expect('another store refuses the i32', !other.setCtxI32(i, c))
  expect('and the f64', !other.setCtxF64(f, c))
  expect('and the boolean', !other.setCtxBool(b, c))
  expect('and the text', !other.setCtxStr(t, c))
  expect('and its own computeds keep their contexts', oi.get() === 2 && of.get() === 0.75 && ob.get() && ot.get().length === 7)
  expect('a signal has no context to change', !s.setCtxI32(c.a.ref, d) && !s.setCtxF64(c.x.ref, d))
  expect('nor has a signal of another kind', !s.setCtxBool(c.on.ref, d) && !s.setCtxStr(c.words.ref, d))
  AIM[0] = new Aim(s, i, f, b, t, c)
  expect('a computed may not re-point any', s.computedI32(c, repoints).get() === 0)
  expect('every refusal leaves the value', i.get() === 2 && f.get() === 0.75 && b.get() && t.get().length === 7)
  expect('each is disposed', i.dispose() && f.dispose() && b.dispose() && t.dispose())
  expect('and has no context after that', !s.setCtxI32(i, c) && !s.setCtxF64(f, c))
  expect('nor has the boolean or the text', !s.setCtxBool(b, c) && !s.setCtxStr(t, c))
}

const reads = (rt: Rt, s: Store<Cx>): void => {
  const c = one(rt)
  const i = s.computedI32(c, low)
  const good = i.read()
  expect('a checked read of a live node is ok', good.ok && good.value === 1)
  expect('peek reads it too', i.peek() === 1 && c.a.peek() === 1)
  expect('it is live until it is disposed', i.live() && i.dispose() && !i.live())
  const gone = i.read()
  expect('then the read says why', !gone.ok && gone.error === Stale.Disposed)
  expect('a text is disposed once', c.words.dispose() && !c.words.dispose())
  expect('and takes no write after', !c.words.set('x') && !c.words.splice(0, 0, 'x') && !c.words.ref.read().ok)
}

const floats = (rt: Rt, s: Store<Cx>): void => {
  const c = one(rt)
  c.half = s.computedF64(c, half)
  const e: Effect = s.effect(c, seeHalf)
  expect('an equal f64 runs no reader', c.x.set(0.5) && c.runs === 1)
  expect('NaN always counts as changed', c.x.set(0.0 / 0.0) && c.x.set(0.0 / 0.0) && c.runs === 3)
  expect('and -0 over 0 does not', c.x.set(0.0) && c.x.set(-0.0) && c.runs === 4)
  expect('a disposed effect runs no more', e.dispose() && !e.dispose() && c.x.set(9.0) && c.runs === 4)
}

// A second store given an id that is taken makes only dead handles.
const oneId = (rt: Rt): void => {
  const id = rt.addStore(updateThird)
  const s = new Store<Cx>(rt, id)
  APP[2] = s
  const twin = new Store<Cx>(rt, id)
  const c = one(rt)
  expect('the first store of an id works', s.computedI32(c, low).get() === 1)
  expect('the second makes dead handles', !twin.computedI32(c, low).live() && !twin.handler(c, seeX).fire())
  expect('of every kind', !twin.computedF64(c, half).live() && !twin.computedBool(c, flip).live())
  expect('and no effect of it runs', !twin.effect(c, seeX).dispose() && c.runs === 0)
}

const opens = (c: Cx): void => {
  c.a.get()
  c.runs = bump(c.runs)
  const made = new Scope(c.rt)
  c.ok = made.enter()
  c.scope = made
}

const leaves = (c: Cx): void => {
  const o = c.scope
  c.ok = o !== null && o.leave()
}

const order = (rt: Rt, s: Store<Cx>): void => {
  const outer = new Scope(rt)
  const inner = new Scope(rt)
  expect('a scope is entered once', outer.enter() && !outer.enter())
  expect('one inside it too', inner.enter())
  expect('the outer cannot be left first', !outer.leave())
  const c = one(rt)
  expect('so what is made still goes to the inner', inner.leave() && inner.dispose() && !c.a.ref.live())
  expect('and the outer is left after it', outer.leave() && !outer.leave() && outer.dispose())
  expect('a disposed scope cannot be entered', !outer.enter() && !outer.dispose())

  // Made outside the scope it is entered from, and disposed while it is entered.
  const apart = new Scope(rt)
  const around = new Scope(rt)
  around.enter()
  apart.enter()
  expect('disposing the scope that is entered', apart.dispose() && !apart.leave())
  const d = one(rt)
  expect('goes back to the one around it', around.leave() && around.dispose() && !d.a.ref.live())

  const h: Handler = s.handler(one(rt), leaves)
  expect('a handler fires', h.fire() && h.dispose() && !h.fire())
  const e = one(rt)
  const held = new Scope(rt)
  e.scope = held
  e.ok = true
  held.enter()
  s.handler(e, leaves).fire()
  expect('a handler cannot leave a scope it did not enter', !e.ok && held.leave() && held.dispose())

  const f = one(rt)
  s.effect(f, opens)
  const g = one(rt)
  const left = f.scope
  expect('a scope an effect leaves open is closed for it', f.ok && left !== null && !left.leave())
  f.a.set(2)
  expect('so what is made next is not in it', f.runs === 2 && left !== null && !left.dispose() && g.a.ref.live())
}

const writeX = (c: Cx, out: TextBuf): void => out.f64(c.x.get())

const writeA = (c: Cx, out: TextBuf): void => out.i32(c.a.get())

const numbers = (rt: Rt, s: Store<Cx>): void => {
  const c = one(rt)
  const x = s.computedStr(c, writeX)
  const a = s.computedStr(c, writeA)
  const low32: i32 = -2147483648
  expect('i32 writes 0, a sign and every digit', c.a.set(0) && a.get().toStr() === '0' && c.a.set(-7) && a.get().toStr() === '-7')
  expect('i32 writes both ends of its range', c.a.set(2147483647) && a.get().toStr() === '2147483647' && c.a.set(low32) && a.get().toStr() === '-2147483648')
  expect('i32 keeps the zeros inside a number', c.a.set(1000000000) && a.get().toStr() === '1000000000' && c.a.set(-90210) && a.get().toStr() === '-90210')
  expect('f64 writes a fraction and a sign', c.x.set(0.1) && x.get().toStr() === '0.1' && c.x.set(-1.5) && x.get().toStr() === '-1.5' && c.x.set(3.0) && x.get().toStr() === '3')
  expect('f64 writes NaN and Infinity', c.x.set(0.0 / 0.0) && x.get().toStr() === 'NaN' && c.x.set(1.0 / 0.0) && x.get().toStr() === 'Infinity')
  expect('f64 writes exponents, as a template does', c.x.set(1e300) && x.get().toStr() === '1e+300' && c.x.set(-1.234567890123457e-300) && x.get().toStr() === '-1.234567890123457e-300')
}

const utf8 = (rt: Rt): void => {
  const t = new Text(rt, 'aé€😀')
  expect('a text is UTF-8', t.get().length === 10 && t.get().toStr() === 'aé€😀')
  const b = t.get()
  expect('byte reads one, and 0 outside', b.byte(0) === 97 && b.byte(1) === 195 && b.byte(2) === 169 && b.byte(10) === 0)
  expect('also before the start', b.byte(-1) === 0)
  expect('an edit that starts inside a character is refused', !t.splice(2, 3, 'x'))
  expect('and one that ends inside one', !t.splice(3, 5, 'x') && !t.splice(6, 9, ''))
  expect('neither changes a byte', t.get().toStr() === 'aé€😀')
  expect('a whole character is replaced', t.splice(3, 6, 'ß') && t.get().toStr() === 'aéß😀')
  expect('by a longer one', t.splice(1, 3, '😀') && t.get().toStr() === 'a😀ß😀')
  expect('or removed', t.splice(5, 7, '') && t.get().toStr() === 'a😀😀')
  expect('an insert grows the buffer', t.splice(0, 0, 'the long way round ') && t.get().length === 28)
  expect('and keeps the tail', t.get().toStr() === 'the long way round a😀😀')
  expect('set rewrites all of it', t.set('ö') && t.get().length === 2 && t.get().toStr() === 'ö')
  expect('to nothing as well', t.set('') && t.get().length === 0 && t.get().toStr() === '')
}

const closing = (): void => {
  const rt = new Rt()
  expect('a new runtime has room', rt.room() > 0)
  const sc = new Scope(rt)
  expect('it closes once', rt.close() && !rt.close())
  expect('and then nothing of it works', !sc.enter() && !signal(rt, true).set(false) && !new Text(rt, 'a').set('b'))
}

export const main = (): i32 => {
  const t = new Suite('signals_api')
  SUITE[0] = t
  const rt = new Rt()
  const s = new Store<Cx>(rt, rt.addStore(updateFirst))
  const other = new Store<Cx>(rt, rt.addStore(updateSecond))
  APP[0] = s
  APP[1] = other
  kinds(rt, s, other)
  reads(rt, s)
  floats(rt, s)
  oneId(rt)
  order(rt, s)
  numbers(rt, s)
  utf8(rt)
  closing()
  return t.done()
}
