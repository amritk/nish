// A constant table element that reads an i64 constant is written as the
// number the checker folded in the table's element type, `u16` or `u32`: the
// constant is a `bigint` in TypeScript, which a `number[]` cannot hold and
// its arithmetic refuses to mix with (#1827). In an `i64` table the same
// element is a `bigint` too, so it stays as written, and so does a narrow
// table's arithmetic over narrower constants (`STEP * 2 + 1`).
import { checkedNeg, checkedMul } from "nish/runtime"
import type { i64, i32, u16, u32 } from "nish/runtime"
const HALF: i64 = 32768n
const LOW: i64 = 32767n
const TOP: i64 = 4000000000n
const STEP: i32 = 1000

const WIDE: readonly u16[] = [1, 32768, 65535, 32768, ((((STEP * 2) & 0xffff) + 1) & 0xffff)]
const MASKS: readonly u32[] = [0, 4000000000, 4294967295, 1073709056, 10240]
const SPANS: readonly i64[] = [TOP, checkedNeg(TOP), checkedMul(TOP, 2n)]

export const main = (): i32 => {
  console.log(`${WIDE[1]} ${WIDE[2]} ${WIDE[3]} ${WIDE[4]} ${WIDE.length}`)
  console.log(`${MASKS[1]} ${MASKS[2]} ${((MASKS[2] ^ MASKS[1]) >>> 0)} ${MASKS[3]} ${MASKS[4]}`)
  console.log(`${SPANS[0]} ${SPANS[1]} ${SPANS[2]}`)
  return 0
}
