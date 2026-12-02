// A generic nothing calls has no types, so a bare `Failure` in it never gets
// the `FailureCode` the checker gives it in a typed body. The body asks for
// its type and is written to throw; the signature the stub keeps reads the
// default code the emitted `Failure<C = FailureCode>` declares, so tsc takes
// the bare name rather than refusing it (TS2314).
import { type Failure, FailureCode, failureNew } from "./nish/failure.ts"
const fail = <T>(x: T): Failure => {
    throw new globalThis.Error("--emit-ts: a generic no instance reaches")
  }

export const main = (): number => {
  const f = failureNew(FailureCode.Internal, "reached", false, "tests/emit-ts/records/failure-uncalled.ts:12:13")
  console.log(f.message)
  return 0
}
