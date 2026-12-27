// WP99 S8: a program with threads still reads a C variable: only a write is
// refused, and C's own documentation says when a read is safe.
import { Mutex } from "nish/threads"

declare let level: i32

export const main = (): i32 => {
  const _m = new Mutex<i32>(1)
  console.log(`level ${level}`)
  return 0
}
