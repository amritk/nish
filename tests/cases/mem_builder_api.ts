// The whole surface of a builder from `nish:string`: the appends, a builder
// appended to itself, bytes in a range, `length` in bytes, and a `toString()`
// that is a copy the next append leaves alone.
import { Builder, builder } from "nish:string"

class Page {
  body: Builder
  n: i32
  constructor(n: i32) {
    this.n = n
    this.body = builder()
  }
  line(text: string): void {
    this.body.append(`${this.n}: ${text}\n`)
  }
}

const bytesOf = (): u8[] => {
  const out = new Array<u8>(5)
  out[0] = 104
  out[1] = 195
  out[2] = 169
  out[3] = 33
  out[4] = 10
  return out
}

export const main = (): i32 => {
  const page = new Page(7)
  page.line("één")
  page.line("two")
  const b = page.body
  console.log(`${b.length}`)
  b.reserve(1000)
  b.reserve(-1)
  b.appendBuilder(b)
  b.append("")
  b.appendBytes(bytesOf(), 0, 5)
  b.appendBytes(bytesOf(), 1, 3)
  b.appendBytes(bytesOf(), 5, 5)
  b.append(`${toI64(5)} ${-3} ${toF64(1) / 10} ${true} ${b.length}`)
  console.log(b.toString())
  const text = b.toString()
  b.append("more")
  console.log(`${text.endsWith("39")} ${b.length}`)
  b.clear()
  console.log(`${b.length}[${b.toString()}]`)
  b.append(`plain`)
  console.log(b.toString())
  return 0
}
