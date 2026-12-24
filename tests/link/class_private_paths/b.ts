import { scope } from "nish/threads"

interface Cell {
  big: f64
  v: i32
  z: f64
}

class Held {
  big: f64 = 0.5
  v: i32 = 0
  z: f64 = 0.25
}

const cells = new Array<Cell>(4)

const add = (cell: Held): i32 => toI32(cell.big + cell.z) + cell.v

export const runB = (): i32 => {
  cells[1].big = 2.5
  cells[2].z = 1.5
  const byName = new Map<string, Held>()
  const held = new Held()
  held.big = 100
  held.v = 1
  byName.set("held", held)
  const found = byName.get("held")
  const out: i32[] = [0]
  {
    using s = scope()
    s.spawn(add, held, out, 0)
  }
  return toI32(cells[1].big + cells[2].z) + (found === undefined ? 0 : toI32(found.big)) + out[0]
}
