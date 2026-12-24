// `withCapacity(xs, n)` from std/array (WP65 S2): a copy of `xs` with room
// for `n`, and nothing past the copied elements filled
// (`emitReservedData` in src/codegen/arrays.ts). Pushing up to `n` never
// moves the storage; the copy is its own array.

import { withCapacity } from "nish/array"

export const main = (): void => {
  const none: f64[] = []
  const ys = withCapacity(none, 8)
  for (let i: i32 = 0; i < 8; i++) {
    ys.push(toF64(i) + 0.5)
  }
  console.log(`${ys.length} ${ys[0]} ${ys[7]}`)
  const xs: i32[] = [4, 5, 6]
  const zs = withCapacity(xs, 10)
  zs.push(7)
  zs[0] = 1
  console.log(`${zs.length} ${zs[0]} ${zs[3]} ${xs.length} ${xs[0]}`)
  const small = withCapacity(xs, 1) // below the length: a plain copy
  console.log(`${small.length} ${small[2]}`)
  const empty = withCapacity(none, 0)
  console.log(`${empty.length}`)
}
