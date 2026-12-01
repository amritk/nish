// Error causes (std/failure.ts) under an instruction count: `n` rounds of
// 4096 lookups, each answering a `Result` whose error is a string, an enum or
// a `Failure`, built by `new Error`, `Failure.internal`, `Failure.public`,
// `Failure.from`, `wrap` and `r.context`, and each chain walked to its root
// through `cause`. It reaches every template the checker routes those calls
// to, so a change to how a `Failure` is built shows here as a count that holds
// or falls. It prints the sum of the codes, lengths and depths it read.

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

/** How many links `e` has, itself included, and the length of every message on the way. */
const walk = (e: Error): i64 => {
  let sum: i64 = 0
  let at: Error | null = e
  while (at !== null) {
    sum += toI64(at.message.length) + 1
    at = at.cause
  }
  return sum
}

const lookup = (i: i32): i64 => {
  let sum: i64 = 0
  const text = byText(i).context(LookupCode.Missing, "by text")
  if (text.isErr()) {
    sum += walk(text.error)
  }
  const plain = byEnum(i).context(LookupCode.Denied, "by enum")
  if (plain.isErr()) {
    sum += walk(plain.error.wrap(LookupCode.Missing, "again"))
  }
  const own = byFailure(i)
  if (own.isErr()) {
    const head = Failure.from(own.error, LookupCode.Missing, "lookup failed")
    sum += walk(head) + (head.code === LookupCode.Missing ? 1 : 0)
    sum += walk(new Error("outer", { cause: head }))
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
