// `findCause` takes its class from the declared type at its use (NL2846): a
// bare call, a type that is no class and a class that does not implement
// `Error` are refused, and so is a head that is no error type (NL2831).
class Point {
  readonly x: i32 = 0
}

export const main = (): void => {
  const e = Failure.internal("BAD", "read failed")
  const a = findCause(e)
  const b: string | null = findCause(e)
  const c: Point | null = findCause(e)
  const d: Failure<string> | null = findCause(4)
  console.log(`${a === null} ${b === null} ${c === null} ${d === null}`)
}
