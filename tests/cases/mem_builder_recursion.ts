// A function that calls itself in tail position after an addition becomes a loop
// (`rec.head`), and one that made a builder does too: each turn rewinds the
// arena and leaves the builders for the return, where one release frees them.
import { builder } from "nish:string"

const sum = (n: i32): i32 => {
  if (n <= 0) {
    return 0
  }
  const line = builder()
  line.append("abcdefghijklmnopqrstuvwxyz")
  line.append(`${n}`)
  return line.length + sum(n - 1)
}

export const main = (): i32 => {
  console.log(`${sum(1000)}`)
  return 0
}
