// Where a store would not always run, the line above it is the wrong place for
// it, so the message nests an `if` instead.
class Cell {
  n: i32 = 0
  add(by: i32): i32 {
    this.n += by
    return this.n
  }
}

const next = (n: i32): i32 => n * 2

export const f = (n: i32, m: string | null, cell: Cell | null): i32 => {
  let a = 1
  let t = ""
  if (n > 1 && (a = next(n)) === 0) a = 2
  if (n > 1 || (a = next(n)) === 0) a = 2
  if (n > 1) a = 3
  else if ((a = next(n)) === 0) a = 2
  if (n > 1) a = 3
  else if (a++ > 0) a = 2
  if (n > 1) a = 3
  else if (n < 0 && a++ > 0) a = 2
  const b = n > 1 ? a++ : 0
  const c = n > 1 ? 0 : (a = 4)
  const d = m ?? (t = "none")
  const e = cell?.add((a = 6)) ?? 0
  while (n > a && a++ < 9) a += b
  return a + b + c + d.length + t.length + e
}
