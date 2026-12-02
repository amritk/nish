// A generic nothing calls has no types, so a bare `Failure` in it never gets
// the `FailureCode` the checker gives it in a typed body. The body asks for
// its type and is written to throw; the signature the stub keeps reads the
// default code the emitted `Failure<C = FailureCode>` declares, so tsc takes
// the bare name rather than refusing it (TS2314).
const fail = <T>(x: T): Failure => {
  const f: Failure = Failure.internal(FailureCode.Internal, "never reached")
  return f
}

export const main = (): number => {
  const f = Failure.internal(FailureCode.Internal, "reached")
  console.log(f.message)
  return 0
}
