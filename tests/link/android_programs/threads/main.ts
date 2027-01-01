// Two tasks on threads of their own, and compact objects read on others: the
// tasks follow offsets from the base the runtime chose when the program started.
import { Compact } from "nish:compact"
import { parallelMapInto, scope } from "nish/threads"

class Cell implements Compact {
  value: i32
  next: Cell | null
  constructor(value: i32, next: Cell | null) {
    this.value = value
    this.next = next
  }
}

const sumFrom = (c: Cell): i32 => {
  let total: i32 = 0
  let at: Cell | null = c
  while (at !== null) {
    total = total + at.value
    at = at.next
  }
  return total
}

const triangle = (n: i32): i64 => {
  let total: i64 = 0
  for (let i: i32 = 1; i <= n; i++) {
    total = total + toI64(i)
  }
  return total
}

export const main = (): i32 => {
  const sums: i64[] = [0, 0]
  {
    using s = scope()
    s.spawn(triangle, 1000, sums, 0)
    s.spawn(triangle, 100000, sums, 1)
  }
  console.log(`${sums[0]} ${sums[1]}`)
  const cells: Cell[] = []
  for (let i: i32 = 0; i < 1000; i++) {
    cells.push(new Cell(i, new Cell(1, new Cell(2, null))))
  }
  const totals: i32[] = new Array<i32>(1000)
  parallelMapInto(cells, totals, sumFrom)
  let all: i32 = 0
  for (const t of totals) {
    all = all + t
  }
  console.log(`${all}`)
  return 0
}
