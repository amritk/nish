// A 64-bit integer field's default written with an exponent (`1e3`,
// `-15e2`) is a whole number the checker accepts, but `1e3n` is no `bigint`
// literal: `--emit-ts` writes each left-out default through `BigInt(...)`, as
// it does any other i64 literal in that form, so Node loads the emitted
// literal and prints what the native build does.
class Wide {
  a?: i64 = 1e3
  b?: u64 = 2e0
  d?: i64 = -15e2
  e?: i64 = 7
}

export const main = (): void => {
  const w: Wide = {}
  console.log(`${w.a!} ${w.b!} ${w.d!} ${w.e!}`)
  const v: Wide = { a: toI64(9) }
  console.log(`${v.a!} ${v.b!} ${v.d!}`)
}
