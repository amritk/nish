// Arrays held in class fields, read in a loop bounded by both a count and the
// array's length, with a call in the body: a `u8[]`, an `i64[]` and an object
// array, and a row of an `i64[][]` and of an object `[][]`, element-loaded from
// the field inside the loop's condition and body (`this.grid[r][k]`).
// With the header facts on the loop's `this.field` loads (`sumBytes`, `sumWide`,
// `sumThings`) and on its element loads (`sumGrid`, `sumBoxes`), `opt -O2`
// loads each header and data pointer once, before the loop.
class Thing {
  id: i32
  constructor(id: i32) {
    this.id = id
  }
}

const mix = (x: i64): i64 => {
  return x * 31 + 7
}

export class Holder {
  bytes: u8[]
  wide: i64[]
  things: Thing[]
  grid: i64[][]
  boxes: Thing[][]

  constructor(n: i32) {
    this.bytes = new Array<u8>(n)
    this.wide = new Array<i64>(n)
    this.things = []
    for (let k: i32 = 0; k < n; k++) {
      this.bytes[k] = toU8(k)
      this.wide[k] = toI64(k)
      this.things.push(new Thing(k))
    }
    this.grid = [this.wide, [toI64(n)]]
    this.boxes = [this.things, [new Thing(n)]]
  }

  sumBytes(n: i32): i64 {
    let s: i64 = 0
    for (let k: i32 = 0; k < n && k < toI32(this.bytes.length); k++) {
      s = mix(s + toI64(this.bytes[k]))
    }
    return s
  }

  sumWide(n: i32): i64 {
    let s: i64 = 0
    for (let k: i32 = 0; k < n && k < toI32(this.wide.length); k++) {
      s = mix(s + this.wide[k])
    }
    return s
  }

  sumThings(n: i32): i64 {
    let s: i64 = 0
    for (let k: i32 = 0; k < n && k < toI32(this.things.length); k++) {
      s = mix(s + toI64(this.things[k].id))
    }
    return s
  }

  sumGrid(r: i32, n: i32): i64 {
    let s: i64 = 0
    if (r >= 0 && r < toI32(this.grid.length)) {
      for (let k: i32 = 0; k < n && k < toI32(this.grid[r].length); k++) {
        s = mix(s + this.grid[r][k])
      }
    }
    return s
  }

  sumBoxes(r: i32, n: i32): i64 {
    let s: i64 = 0
    if (r >= 0 && r < toI32(this.boxes.length)) {
      for (let k: i32 = 0; k < n && k < toI32(this.boxes[r].length); k++) {
        s = mix(s + toI64(this.boxes[r][k].id))
      }
    }
    return s
  }
}

export const main = (): void => {
  const h = new Holder(5)
  console.log(h.sumBytes(3))
  console.log(h.sumWide(9))
  console.log(h.sumThings(4))
  console.log(h.sumGrid(0, 4))
  console.log(h.sumBoxes(1, 4))
}
