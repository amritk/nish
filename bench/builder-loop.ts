// A loop whose callees make string builders (`nish:string`), under an
// instruction count. `interfaceBytes` makes one builder a call and lets it go.
// `aliasBytes` has a scope that may make one and, fifteen times in sixteen,
// makes none: a release those exits have to call moves this count. The inline
// compare alone does not, because the linker inlines the release and its own
// test of the depth: the `mem_builder_*` goldens pin the compare and the
// inline read of the depth. The appends are templates and numbers, so none of
// them builds a temporary string.
// It prints the sum of the bytes it counted.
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

/** The bytes of a name, and for one id in sixteen the bytes of an alias of it. */
const aliasBytes = (id: i32): i32 => {
  const name = `Model${id}`
  if ((id & 15) !== 0) {
    return name.length
  }
  const out = builder()
  out.append(`export type Alias${id} = ${name}\n`)
  return out.length
}

export const main = (): i32 => {
  const n: i32 = 20000 // bench:n
  let sum: i32 = 0
  for (let i: i32 = 0; i < n; i++) {
    sum = wrappingAdd(sum, interfaceBytes(i, 8))
    for (let k: i32 = 0; k < 8; k++) {
      sum = wrappingAdd(sum, aliasBytes(wrappingAdd(i, k)))
    }
  }
  console.log(`builder-loop ${sum}`)
  return 0
}
