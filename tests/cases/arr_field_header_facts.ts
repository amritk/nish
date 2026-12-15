// An array a class field holds, read through methods (`room`, `byte`) that a
// loop in `escaped` inlines: the `this.buf` reads sit outside any loop's source,
// so their loads carry no header facts. Speculating the header there let LICM
// hoist loads that spilled in large inlined loops (`Inflater.step`).
export class Out {
  buf: u8[]
  end: i32 = 0
  failed: boolean = false

  constructor(size: i32) {
    this.buf = new Array<u8>(size)
  }

  room(n: i32): boolean {
    if (this.end + n <= toI32(this.buf.length)) {
      return true
    }
    this.failed = true
    return false
  }

  byte(c: i32): void {
    if (this.room(1)) {
      this.buf[this.end] = toU8(c)
      this.end += 1
    }
  }

  escaped(src: readonly u8[]): void {
    this.byte(34)
    for (let k: i32 = 0; k < toI32(src.length); k++) {
      const b: i32 = toI32(src[k])
      if (b === 34 || b === 92) {
        this.byte(92)
        this.byte(b)
      } else if (b >= 32) {
        this.byte(b)
      } else if (b === 10) {
        this.byte(92)
        this.byte(110)
      } else {
        this.byte(92)
        this.byte(117)
      }
    }
    this.byte(34)
  }
}

export const main = (): void => {
  const o = new Out(8)
  o.escaped([97, 34, 98, 99, 100, 101, 102])
  console.log(o.end)
  console.log(o.failed)
  console.log(toI32(o.buf[1]))
  console.log(toI32(o.buf[2]))
}
