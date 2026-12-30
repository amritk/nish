interface Pair {
  first: i32
  second: i32
}

class Point {
  x: i32
  y: i32

  constructor(x: i32, y: i32) {
    this.x = x
    this.y = y
  }

  manhattan(): i32 {
    return this.x + this.y
  }
}

// An object literal that is only read: the function's own memory, so `readnone`.
const swapped = (a: i32, b: i32): i32 => {
  const p: Pair = { first: b, second: a }
  return p.first * 10 + p.second
}

// A constructed object that never escapes: an alloca, the constructor writes through it.
const nearest = (x: i32): i32 => {
  const p = new Point(x, 4)
  return p.manhattan()
}
