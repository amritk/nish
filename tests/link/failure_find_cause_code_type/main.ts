// WP67 S2: `findCause` tells a `Failure<string>` from a `Failure<IoCode>` by
// the code type natively, though both are a `Failure` whose code is a string
// under `--emit-ts` (docs/LANGUAGE.md, "Adding detail and asking the chain").
import { IoCode, missing } from "./codes.ts"

export const main = (): i32 => {
  const top = Failure.from(missing(), "LOAD", "cannot load")
  const raw: Failure<string> | null = findCause(top)
  const io: Failure<IoCode> | null = findCause(top)
  console.log(raw === null ? "none" : raw.message)
  console.log(io === null ? "none" : `${String(io.code)} ${io.message}`)
  return raw !== null && raw === top && io !== null ? 0 : 1
}
