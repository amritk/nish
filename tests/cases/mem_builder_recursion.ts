// A function that calls itself in tail position after an addition becomes a loop,
// but not one that makes a builder: the loop's turns rewind the arena alone, so
// every turn's builder would wait for the last. It stays a recursion, and each
// frame frees its own. `down` adds a number that may be negative, which is a
// different loop with an exit of its own.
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

const down = (n: i32, step: i32): i32 => {
  if (n <= 0) {
    return 0
  }
  const line = builder()
  line.append(`${n}`)
  return down(n - 1, step) + step * line.length
}

export const main = (): i32 => {
  console.log(`${sum(1000)}`)
  console.log(`${down(1000, -1)}`)
  return 0
}
