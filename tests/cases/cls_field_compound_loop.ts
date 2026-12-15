// A compound assignment to a class field, in a loop that also stores an element
// of the array another field holds. The field's load and store carry the
// field's `!tbaa` tag, as a plain `this.end = ...` does, so `opt -O3` knows the
// `u8` element store cannot write `this.end` and keeps it in a register across
// the store instead of reloading it.
export class Sink {
  buf: u8[]
  end: i32 = 0

  constructor(n: i32) {
    this.buf = new Array<u8>(n)
  }

  fill(v: u8, n: i32): void {
    for (let i: i32 = 0; i < n; i++) {
      if (this.end >= 0 && this.end < toI32(this.buf.length)) {
        this.buf[this.end] = v
      }
      this.end += 1
    }
  }
}

export const main = (): void => {
  const s = new Sink(8)
  s.fill(7, 5)
  s.fill(9, 5)
  console.log(s.end)
  console.log(toI32(s.buf[4]))
  console.log(toI32(s.buf[7]))
}
