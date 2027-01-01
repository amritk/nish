// std/signals: text is edited in place, in UTF-8.
import { Ref, Rt, Signal, signal, Store, Text, TextBuf } from 'nish/signals'
import { Suite } from 'nish/testing'

const SUITE = new Array<Suite | null>(1)

const expect = (name: string, ok: boolean): void => {
  const t = SUITE[0]
  if (t !== null) {
    t.ok(name, ok)
  }
}

// One context for every case: signals to read, refs to chain, a count of runs.
class Cx {
  rt: Rt
  a: Signal<i32>
  b: Signal<i32>
  on: Signal<boolean>
  label: Ref<TextBuf> | null = null
  runs: i32 = 0
  seen: i32 = 0

  constructor(rt: Rt) {
    this.rt = rt
    this.a = signal(rt, 1)
    this.b = signal(rt, 10)
    this.on = signal(rt, true)
  }
}

const STORES = new Array<Store<Cx> | null>(2)

const updateFirst = (_rt: Rt, n: i32): boolean => {
  const s = STORES[0]
  return s === null ? false : s.update(n)
}

const bump = (n: i32): i32 => (n < 1000000000 ? n + 1 : n)

const watchText = (c: Cx): void => {
  const t = c.label
  c.runs = bump(c.runs)
  c.seen = t === null ? 0 : t.get().length
}

const spliced = (rt: Rt, s: Store<Cx>): void => {
  const c = new Cx(rt)
  const t = new Text(rt, 'ada')
  c.label = t.ref
  s.effect(c, watchText)
  expect('a splice outside the text answers false', !t.splice(0, 99, 'a') && !t.splice(2, 1, 'a') && !t.splice(-1, 0, 'a'))
  expect('and the text keeps its bytes', t.get().toStr() === 'ada' && c.runs === 1)
  expect('one that writes the same bytes answers true and runs no reader', t.splice(0, 2, 'ad') && c.runs === 1)
  expect('and one that writes others runs them', t.splice(0, 2, 'od') && c.runs === 2 && t.get().toStr() === 'oda')
}

export const main = (): i32 => {
  const t = new Suite('signals_text')
  SUITE[0] = t
  const rt = new Rt()
  const s = new Store<Cx>(rt, rt.addStore(updateFirst))
  STORES[0] = s
  spliced(rt, s)
  return t.done()
}
