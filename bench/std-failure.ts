// Error causes (std/failure.ts) under an instruction count: `n` rounds of
// 4096 lookups, each answering a `Result` whose error is a string, an enum or
// a `Failure`, built by `new Error`, `Failure.internal`, `Failure.public`,
// `Failure.from`, `wrap` and `r.context`, and each `Failure` read through
// its own typed `cause`. It reaches every template the checker routes those calls
// to, so a change to how a `Failure` is built shows here as a count that holds
// or falls. It prints the sum of the codes and lengths it read, a `Failure`'s
// own and its one cause's.

enum LookupCode {
  Missing = "LOOKUP_MISSING",
  Denied = "LOOKUP_DENIED",
}

enum Plain {
  Busy = "BUSY",
}

const KEYS: i32 = 4096

const byText = (i: i32): Result<i32, string> => (i % 3 === 0 ? Err("no such key") : Ok(i))

const byEnum = (i: i32): Result<i32, Plain> => (i % 5 === 0 ? Err(Plain.Busy) : Ok(i))

const byFailure = (i: i32): Result<i32, Failure<LookupCode>> => {
  if (i % 7 === 0) {
    return Err(Failure.public(LookupCode.Denied, "not yours"))
  }
  if (i % 11 === 0) {
    return Err(Failure.internal(LookupCode.Missing, "gone"))
  }
  return Ok(i)
}

/**
 * One for `f` and for its cause, and the length of both messages. A
 * `Failure`'s own `cause` is typed `Error | null`, so the walk reads it with
 * no builtin and no cast; lib's `Error` types a cause `unknown`, so no walk
 * steps past one.
 */
const links = (f: Failure<LookupCode>): i64 => {
  let sum: i64 = toI64(f.message.length) + 1
  const cause = f.cause
  if (cause !== null) {
    sum += toI64(cause.message.length) + 1
  }
  return sum
}

const lookup = (i: i32): i64 => {
  let sum: i64 = 0
  const text = byText(i).context(LookupCode.Missing, "by text")
  if (text.isErr()) {
    sum += links(text.error)
  }
  const plain = byEnum(i).context(LookupCode.Denied, "by enum")
  if (plain.isErr()) {
    sum += links(plain.error.wrap(LookupCode.Missing, "again")) + links(plain.error)
  }
  const own = byFailure(i)
  if (own.isErr()) {
    const head = Failure.from(own.error, LookupCode.Missing, "lookup failed")
    sum += links(head) + (head.code === LookupCode.Missing ? 1 : 0)
    const outer = new Error("outer", { cause: head })
    sum += toI64(outer.message.length) + 1 + links(head)
  } else {
    sum += toI64(own.value)
  }
  return sum
}

export const main = (): i32 => {
  const n: i32 = 480 // bench:n
  let sum: i64 = 0
  for (let round: i32 = 0; round < n; round++) {
    for (let i: i32 = 0; i < KEYS; i++) {
      sum += lookup(i + round)
    }
  }
  console.log(`${sum}`)
  return 0
}
