// A generic nothing calls has no types, so a bare `Failure` in it never gets
// the `FailureCode` the checker gives it in a typed body: written as it is,
// it would be `Failure` with no type argument, which tsc refuses (TS2314). The
// body asks for its type and is written to throw.
import { type Failure, FailureCode, failureNew } from "./nish/failure.ts"
const fail = <T>(x: T): Failure => {
    throw new globalThis.Error("--emit-ts: a generic no instance reaches")
  }

export const main = (): number => {
  const f = failureNew(FailureCode.Internal, "reached", false, "tests/emit-ts/records/failure-uncalled.ts:11:13")
  console.log(f.message)
  return 0
}
