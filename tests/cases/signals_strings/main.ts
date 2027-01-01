// std/signals: what a million text updates keep. An arena never gives a string back,
// so a graph that stored a new string per update would grow without end: a text
// and a string computed write into buffers they keep.
//
// The peak is `VmHWM`, which only Linux gives. Where there is no such file
// `peakKb` answers -1 and the two bounds hold trivially; where there is one, the
// case fails unless a peak was read from it. The counts are checked everywhere.
import { Ref, Rt, Signal, signal, Store, Text, TextBuf } from 'nish/signals'
import { Suite } from 'nish/testing'
import { fileOpen, fileReadAt } from 'nish:fs'

const UPDATES: i32 = 1000000
const BOUND_KB: i64 = 1024

/** The kB `/proc/self/status` gives as `VmHWM`, or -1. */
const peakKb = (): i64 => {
  const fd: i32 = fileOpen('/proc/self/status').unwrapOr(-1)
  const buf: u8[] = new Array<u8>(8192)
  const got: i32 = fd < 0 ? 0 : fileReadAt(fd, buf, 0, 8192, 0).unwrapOr(0)
  const field = 'VmHWM:'
  for (let at: i32 = 0; at + 6 < got && at + 6 < buf.length; at++) {
    let same = true
    for (let j: i32 = 0; j < 6 && j < field.length && same; j++) {
      same = toI32(buf[at + j]) === field.charCodeAt(j)
    }
    if (same) {
      let kb: i64 = 0
      for (let k: i32 = at + 6; k < got && k < buf.length; k++) {
        const c: i32 = toI32(buf[k])
        if (c >= 48 && c <= 57 && kb < 1000000000) {
          kb = kb * 10 + toI64(c - 48)
        } else if (kb > 0) {
          return kb
        }
      }
    }
  }
  return -1
}

class Row {
  title: Text
  count: Signal<i32>
  label: Ref<TextBuf> | null = null
  runs: i32 = 0
  bytes: i32 = 0

  constructor(rt: Rt) {
    this.title = new Text(rt, 'milk')
    this.count = signal(rt, 0)
  }
}

class App {
  rows: Store<Row>

  constructor(rt: Rt) {
    this.rows = new Store<Row>(rt, rt.addStore(updateRow))
  }
}

const APP = new Array<App | null>(1)

const updateRow = (_rt: Rt, n: i32): boolean => {
  const app = APP[0]
  return app === null ? false : app.rows.update(n)
}

const bump = (n: i32): i32 => (n < 1000000000 ? n + 1 : n)

const writeLabel = (c: Row, out: TextBuf): void => {
  out.i32(c.count.get())
  out.str(' of ')
  out.text(c.title.get())
}

const writeShare = (c: Row, out: TextBuf): void => {
  const n: f64 = toF64(c.count.get())
  out.f64(n / 3)
}

const see = (c: Row): void => {
  const l = c.label
  if (l !== null) {
    c.bytes = l.get().length
  }
  c.runs = bump(c.runs)
}

export const main = (): i32 => {
  const t = new Suite('signals_strings')
  const rt = new Rt()
  const app = new App(rt)
  APP[0] = app
  const row = new Row(rt)
  row.label = app.rows.computedStr(row, writeLabel)
  app.rows.effect(row, see)
  row.title.set('bread and butter')
  row.count.set(UPDATES)
  const before = peakKb()
  t.ok('the peak is read wherever Linux gives it', before > 0 || !fileOpen('/proc/self/status').ok)
  row.count.set(0)
  for (let i: i32 = 0; i < UPDATES; i++) {
    row.count.set(i + 1)
  }
  const middle = peakKb()
  t.ok('a string computed written a million times stays inside 1 MiB', middle - before < BOUND_KB)
  t.eqI32('and its effect saw every one', row.runs, UPDATES + 4)
  t.eqI32('and its last text', row.bytes, 27)
  for (let i: i32 = 0; i < UPDATES; i++) {
    row.title.set((i & 1) === 0 ? 'jam' : 'bread and butter')
  }
  t.ok('a text edited a million times stays inside 1 MiB', peakKb() - middle < BOUND_KB)
  t.eqI32('and its effect saw every edit', row.runs, UPDATES + UPDATES + 4)
  const last = peakKb()
  const share = app.rows.computedStr(row, writeShare)
  let digits: i32 = 0
  for (let i: i32 = 0; i < UPDATES; i++) {
    row.count.set(i)
    digits = share.get().length
  }
  t.ok('an f64 written a million times stays inside 1 MiB', peakKb() - last < BOUND_KB)
  t.ok('and wrote its digits', digits === 6 && share.get().toStr() === '333333')
  return t.done()
}
