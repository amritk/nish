// The reactive runtime (std/signals.ts) under an instruction count: a list of
// 64 rows, each with a count and a doubled count, a selected flag that every
// row reads, a string label and an effect. A round writes one row's count,
// moves the selection, writes one value again unchanged, writes eight rows in
// one batch and replaces one row by a disposed scope and a fresh one. One round
// in 16 also edits a text. So a change to propagation, the cut-off, the dependency lists or the
// free lists shows here. It prints a sum over what the effects saw.
import { Ref, Rt, Scope, Signal, Store, Text, TextBuf, signal } from "nish/signals"

/** Rows in the list. */
const ROWS: i32 = 64
/** Rows written in one batch per round. */
const BATCH: i32 = 8

/** What every row reads: which one is selected, and the shared title. */
class Board {
  rt: Rt
  selected: Signal<i32>
  title: Text
  seen: i32 = 0

  constructor(rt: Rt) {
    this.rt = rt
    this.selected = signal(rt, 0)
    this.title = new Text(rt, "rows")
  }
}

/** One row: its own state, and handles to what is derived from it. */
class Row {
  board: Board
  scope: Scope
  index: i32
  count: Signal<i32>
  twice: Ref<i32> | null = null
  on: Ref<boolean> | null = null
  label: Ref<TextBuf> | null = null

  constructor(board: Board, scope: Scope, index: i32) {
    this.board = board
    this.scope = scope
    this.index = index
    this.count = signal(board.rt, index)
  }
}

/** Where the bridge finds the one store. */
const STORE = new Array<Store<Row> | null>(1)

const update = (_rt: Rt, node: i32): boolean => {
  const s = STORE[0]
  return s === null ? false : s.update(node)
}

const twiceOf = (r: Row): i32 => (r.count.get() & 65535) * 2

const onOf = (r: Row): boolean => r.board.selected.get() === r.index

const labelOf = (r: Row, out: TextBuf): void => {
  const twice = r.twice
  out.text(r.board.title.get())
  out.str(" ")
  out.i32(twice === null ? 0 : twice.get())
}

const watch = (r: Row): void => {
  const { on, label } = r
  let n: i32 = on !== null && on.get() ? 1 : 0
  if (label !== null) {
    n += label.get().length & 255
  }
  r.board.seen = (r.board.seen + n) & 16777215
}

/** One row made inside a scope of its own, so that `scope.dispose` frees all of it. */
const makeRow = (board: Board, s: Store<Row>, index: i32): Row => {
  const scope = new Scope(board.rt)
  if (!scope.enter()) {
    panic("std-signals: the scope is dead")
  }
  const row = new Row(board, scope, index)
  row.twice = s.computedI32(row, twiceOf)
  row.on = s.computedBool(row, onOf)
  row.label = s.computedStr(row, labelOf)
  s.effect(row, watch)
  if (!scope.leave()) {
    panic("std-signals: the scope was not left")
  }
  return row
}

const round = (rt: Rt, board: Board, s: Store<Row>, rows: Row[], k: i32): void => {
  const first: i32 = (k * 7) & 63
  const one = rows[first]
  one.count.set(k)
  one.count.set(k)
  board.selected.set((k * 5) & 63)
  if ((k & 15) === 0) {
    board.title.splice(0, 1, (k & 16) === 0 ? "R" : "r")
  }
  rt.begin()
  for (let i: i32 = 0; i < BATCH; i++) {
    const j: i32 = (k + i) & 63
    rows[j].count.set(k + i)
  }
  rt.end()
  const at: i32 = (k * 3) & 63
  if (!rows[at].scope.dispose()) {
    panic("std-signals: a row was disposed twice")
  }
  rows[at] = makeRow(board, s, at)
}

export const main = (): i32 => {
  const n: i32 = 2000 // bench:n
  const rt = new Rt()
  const s = new Store<Row>(rt, rt.addStore(update))
  STORE[0] = s
  const board = new Board(rt)
  const rows: Row[] = []
  for (let i: i32 = 0; i < ROWS; i++) {
    rows.push(makeRow(board, s, i))
  }
  for (let k: i32 = 0; k < n; k++) {
    round(rt, board, s, rows, k)
  }
  if (!rt.close()) {
    panic("std-signals: the runtime did not close")
  }
  console.log(`${board.seen}`)
  return 0
}
