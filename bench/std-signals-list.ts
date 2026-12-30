// A list signal (`ListSignal` in std/signals.ts) under an instruction count. A
// round drops about 4,000 items from a list of 10,000 with one `retain`, adds as
// many at the end, writes 64 items, and inserts one item near the end and takes it
// out again. One effect reads the stamps of 16 items. So a `retain` that moves an
// item more than once shows here, and so does a write that moves items it need
// not. It prints a sum over what the effect saw.
import { ListSignal, Rt, Store } from "nish/signals"

/** Items in the list at the start of every round. */
const ITEMS: i32 = 10000
/** Items written in one round. */
const WRITES: i32 = 64
/** Items the effect reads. */
const READS: i32 = 16

/** One item. */
class Row {
  readonly id: i32

  constructor(id: i32) {
    this.id = id
  }
}

/** The list, and what the effect saw of it. */
class Board {
  readonly rows: ListSignal<Row>
  round: i32 = 0
  seen: i32 = 0

  constructor(rt: Rt) {
    this.rows = new ListSignal<Row>(rt)
  }
}

const APP = new Array<Store<Board> | null>(1)

const update = (_rt: Rt, n: i32): boolean => {
  const s = APP[0]
  return s === null ? false : s.update(n)
}

/** Drops the ids of one remainder of 4, another one each round. New rows make some more common. */
const keepRow = (b: Board, row: Row): boolean => ((row.id ^ b.round) & 3) !== 0

const look = (b: Board): void => {
  const { rows } = b
  let sum = b.seen
  for (let i: i32 = 0; i < READS; i = i + 1) {
    sum = (sum ^ rows.stamp(i * 600)) & 0xffffff
  }
  b.seen = sum
}

const play = (b: Board): void => {
  const { rows } = b
  rows.retain(b, keepRow)
  for (let i = rows.length(); i < ITEMS; i = i + 1) {
    rows.push(new Row(i))
  }
  for (let i: i32 = 0; i < WRITES; i = i + 1) {
    rows.set(i * 150, new Row(i))
  }
  if (rows.insert(ITEMS - 100, new Row(b.round & 3))) {
    rows.remove(ITEMS - 100)
  }
}

export const main = (): i32 => {
  const n: i32 = 200 // bench:n
  const rt = new Rt()
  const s = new Store<Board>(rt, rt.addStore(update))
  APP[0] = s
  const b = new Board(rt)
  for (let i: i32 = 0; i < ITEMS; i = i + 1) {
    b.rows.push(new Row(i))
  }
  s.effect(b, look)
  const h = s.handler(b, play)
  for (let r: i32 = 0; r < n; r = r + 1) {
    b.round = r
    h.fire()
  }
  console.log(`${b.seen} ${b.rows.length()}`)
  return 0
}
