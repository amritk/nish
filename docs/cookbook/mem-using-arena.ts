const longest = (rows: i32, keep: string): string => {
  let best = 0
  for (let i = 0; i < rows; i++) {
    using a = arena()
    const label = `row ${i}`
    if (label.length > 8) {
      break
    }
    best = label.length > best ? label.length : best
  }
  return best > 4 ? keep : "short"
}

class Row {
  cells: i32[]

  constructor(first: i32) {
    this.cells = [first]
  }
}

const widest = (rows: i32): i32 => {
  let cells: i32 = 0
  for (let i: i32 = 0; i < rows; i++) {
    using a = arena()
    const row = new Row(i)
    row.cells.push(i)
    cells = toI32(row.cells.length)
  }
  return cells
}
