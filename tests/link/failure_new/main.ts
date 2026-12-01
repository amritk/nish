// A `Failure` is built by its factories, which record the call site, never by
// `new` (NL2832).
enum Code {
  Bad = "BAD",
}

export const main = (): void => {
  const f = new Failure<Code>(Code.Bad, "read failed", null, false, "main.ts:1:1")
  console.log(f.message)
}
