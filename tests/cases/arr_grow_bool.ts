// `grow(xs, n)` from std/array on a `boolean[]`: a new slot reads `false`, and a
// slot a `pop` left `true` is zeroed again before the length covers it. It is a
// program of its own so that `--emit-ts` can write it (see `arr_grow`).

import { grow } from "nish/array"

export const main = (): void => {
  const bs: boolean[] = [true]
  grow(bs, 2) // moves: true false
  console.log(`${bs.length} ${bs[0]} ${bs[1]}`)
  bs[1] = true
  bs.pop() // a true left in the block
  grow(bs, 2) // in place: true false
  console.log(`${bs.length} ${bs[0]} ${bs[1]}`)
}
