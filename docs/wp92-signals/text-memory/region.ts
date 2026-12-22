// A string computed that keeps its text in a region of its own, a new one on every
// update. The region's calls are panic sites, so this one builds with --allow-panics.
import { enter, free, regionWith, Region } from 'nish:region'
type Derive<C, T> = (ctx: C) => T
class Todo { n: i32 = 0 }
class Cell {
  bytes: u8[]
  constructor(n: i32) { this.bytes = new Array<u8>(n > 0 ? n : 0) }
}
const fill = (c: Cell, s: string): void => {
  for (let i = 0; i < s.length && i < c.bytes.length; i = i + 1) { c.bytes[i] = toU8(s.charCodeAt(i)) }
}
const keep = (s: string): Cell => {
  const c = new Cell(s.length)
  fill(c, s)
  return c
}
class Node {
  ctx: Todo
  fn: Derive<Todo, string>
  cell: Region<Cell>
  hash: u64 = 0
  constructor(ctx: Todo, fn: Derive<Todo, string>, cell: Region<Cell>) {
    this.ctx = ctx
    this.fn = fn
    this.cell = cell
  }
}
const label = (t: Todo): string => `item ${t.n}`
const first = (t: Todo): Cell => keep(label(t))
const derive = (n: Node): Cell => keep(n.fn(n.ctx))
const hash = (c: Cell): u64 => {
  let h: u64 = 14695981039346656037
  for (let i = 0; i < c.bytes.length; i = i + 1) {
    h = (h ^ toU64(c.bytes[i])) * 1099511628211
  }
  return h
}
const update = (n: Node): boolean => {
  const next = regionWith(n, derive)
  const h = enter(next, hash)
  free(n.cell)
  n.cell = next
  if (h === n.hash) { return false }
  n.hash = h
  return true
}
export const main = (): i32 => {
  const args = process.argv
  const n = args.length > 1 ? parseInt(args[1]) : 1000
  const t = new Todo()
  const node = new Node(t, label, regionWith(t, first))
  let changed = 0
  for (let k = 0; k < n; k = k + 1) {
    t.n = k
    if (update(node) && changed < 2000000000) { changed = changed + 1 }
  }
  console.log(`changed ${changed}`)
  return 0
}
