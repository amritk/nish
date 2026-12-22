// A loop whose callee makes string builders (`nish:string`), under an
// instruction count. `interfaceBytes` makes one builder a call and lets it go,
// so every call pays the builder stack's bracket: an inline load of the depth
// on the way in, and an inline compare before any release call on the way out.
// The appends are templates and numbers, so none of them builds a temporary
// string. `emptyPass` takes the other road through the same bracket, a maker
// that opens no builder, where the compare finds nothing to release. It prints
// the sum of the bytes it wrote.
import { builder } from "nish:string"
import { wrappingAdd } from "nish:unsafe"

/** The bytes of an interface with `fields` numbered fields. */
const interfaceBytes = (id: i32, fields: i32): i32 => {
  const out = builder()
  out.append(`export interface Model${id} {\n`)
  for (let k: i32 = 0; k < fields; k++) {
    out.append(`  field${k}: string;\n`)
  }
  out.append("}\n")
  return out.length
}

/** `interfaceBytes` for three schemas in four, and no builder for the fourth. */
const emptyPass = (id: i32): i32 => {
  if ((id & 3) === 3) {
    return 0
  }
  return interfaceBytes(id, id & 7)
}

export const main = (): i32 => {
  const n: i32 = 20000 // bench:n
  let sum: i32 = 0
  for (let i: i32 = 0; i < n; i++) {
    sum = wrappingAdd(sum, wrappingAdd(interfaceBytes(i, 8), emptyPass(i)))
  }
  console.log(`builder-loop ${sum}`)
  return 0
}
