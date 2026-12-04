// `e!`, TypeScript's non-null assertion, on a read of an optional class field
// with a default: Nish's type for the read is already the field's own, never
// `undefined`, so the `!` changes nothing and emits nothing (the IR is the
// read without it), while `tsc --strict`, which reads the field as
// `T | undefined`, takes it as the assertion it is. `--emit-ts` keeps the `!`
// and writes each literal with the defaults it left out, so Node reads the
// default too. Parentheses around the read are allowed, and a prefix `!` is
// still `not`.
class Opts {
  unit?: string = "day"
  step?: i32 = 2
  strict?: boolean = false
  name: string = ""
}

const describe = (o: Opts): string => `${o.unit! + "s"}: ${o.step! > 1 ? "many" : "one"}`

export const main = (): void => {
  const a: Opts = { name: "a" }
  const b: Opts = { name: "b", unit: "year", step: 1 }
  console.log(`${describe(a)}, ${describe(b)}`)
  console.log(`${a.unit!} ${(b.unit)!} ${a.strict!}`)
  let flag = a.strict!
  flag = !flag
  console.log(flag)
}
