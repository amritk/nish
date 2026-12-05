// A string or integer key is hashed with a secret the program draws from the
// system's entropy source before `main`, which exits when the source fails:
// each such `Map` or `Set` reaches a `map-seed` site in `hashKey`, allowed
// like `oom` and counted by `tests/std-panics.json`. A `f64` key hashes
// without the secret and reaches none (`lib.ts`).
import { counted, named, scaled } from "./lib"

export const main = (): i32 => {
  console.log(`${named()} ${counted()} ${scaled()}`)
  return 0
}
