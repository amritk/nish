// An element that is `string | null` is found by its text, as a `string`
// element is, and `null` finds `null`: both operands are tested before either
// is read, so a `null` on the way to a match is stepped over.
const has = (xs: (string | null)[], x: string | null): boolean => xs.includes(x)

const at = (xs: (string | null)[], x: string | null): i32 => xs.indexOf(x)

export const main = (): void => {
  // Built at run time, so it is not the address any literal has.
  const built = "abc".substring(0, 2)
  const xs: (string | null)[] = []
  xs.push(null)
  xs.push("zz")
  xs.push("ab")
  console.log(`${has(xs, built)} ${at(xs, built)}`)
  console.log(`${has(xs, null)} ${at(xs, null)}`)
  console.log(`${has(xs, "abc")} ${at(xs, "abc")}`)
  const full: (string | null)[] = []
  full.push("zz")
  full.push(built)
  console.log(`${has(full, null)} ${at(full, null)}`)
  console.log(`${has(full, "ab")} ${at(full, "ab")}`)
}
