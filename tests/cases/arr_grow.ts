// `grow(xs, n)` from std/array (WP65 S2): the new slots hold zero and only
// they are filled; a block too short moves once, its old elements copied once
// (`emitGrowInPlace` in src/codegen/arrays.ts). A slot a `pop` left behind is
// zeroed again before the length covers it, so no stale value is ever read.
// A `boolean[]` is `arr_grow_bool`: its zero is `false`, and `--emit-ts` writes
// one body for the whole generic, so it refuses the two in one program (NL4013).

import { grow } from "nish/array"

const sum = (xs: readonly i32[]): i32 => {
  let s: i32 = 0
  for (let i: i32 = 0; i < xs.length; i++) {
    s = s * 3 + xs[i]
  }
  return s
}

export const main = (): void => {
  const xs: i32[] = [1, 2, 3]
  grow(xs, 6) // moves: 1 2 3 0 0 0
  console.log(`${xs.length} ${sum(xs)}`)
  grow(xs, 2) // shorter: unchanged
  console.log(`${xs.length}`)
  xs.pop()
  xs.pop() // 1 2 3 0, the two popped zeros still in the block
  xs[3] = 9
  xs.pop() // 1 2 3, a 9 left in the block
  grow(xs, 5) // in place: 1 2 3 0 0
  console.log(`${xs.length} ${xs[3]} ${xs[4]}`)
  const e: i32[] = []
  grow(e, 4) // from no block at all
  console.log(`${e.length} ${sum(e)}`)
  const fs: f64[] = [1.5]
  grow(fs, 3)
  console.log(`${fs.length} ${fs[0]} ${fs[2]}`)
  const us: u8[] = [255]
  grow(us, 1000)
  console.log(`${us.length} ${us[0]} ${us[999]}`)
}
