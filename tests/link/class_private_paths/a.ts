import { scope } from "nish/threads"

interface Cell {
  v: i32
  w: i32
}

class Held {
  v: i32 = 0
  w: i32 = 0
}

const cells = new Array<Cell>(4)

const add = (cell: Held): i32 => cell.v + cell.w

export const runA = (): i32 => {
  cells[1].v = 3
  cells[1].w = 4
  const byName = new Map<string, Held>()
  const held = new Held()
  held.v = 10
  byName.set("held", held)
  const found = byName.get("held")
  const out: i32[] = [0]
  {
    using s = scope()
    s.spawn(add, held, out, 0)
  }
  return cells[1].v + cells[1].w + (found === undefined ? 0 : found.v) + out[0]
}
