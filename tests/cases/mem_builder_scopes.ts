// Every kind of scope that brackets the builder stack: a function whose builder
// dies with it, a pass of a loop, and a block that opens with `using arena()`.
// The loop in `file` makes no builder, so its passes keep the arena's scope and
// take no bracket; `.arena` holds the three `builders` lists.
import { Builder, builder } from "nish:string"

const file = (n: i32): i32 => {
  const b = builder()
  for (let i = 0; i < n; i++) {
    const s = `x${i}`
    b.append(s)
    b.append(`line ${i} of ${n}, ${i % 2 === 0}, ${toF64(i) / 2}: ${s}\n`)
  }
  return b.length
}

export const main = (): i32 => {
  const older = builder()
  older.append("héllo ")
  let total = 0
  for (let i = 0; i < 3; i++) {
    total += file(i + 1)
    const inner = builder()
    inner.append(`pass ${i}`)
    older.appendBuilder(inner)
  }
  {
    using a = arena()
    const t = builder()
    t.append("in arena")
    total += t.length
  }
  console.log(older.toString())
  console.log(`${older.length} ${total}`)
  older.clear()
  older.append("z")
  console.log(older.toString())
  return 0
}
