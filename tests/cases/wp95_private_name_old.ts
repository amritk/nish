// WP95 S1 pair: a private helper named with its module's stem, the spelling a
// module-scoped private name replaces (wp95_private_name_new.ts), called from
// an exported function. Only the name differs, so only the symbol may.
// Both files print the same line; docs/wp95-adoption.md (S1) compares their
// code at --profile speed.
const wp95PrivateClamp = (v: i32, lo: i32, hi: i32): i32 => (v < lo ? lo : v > hi ? hi : v)

export const clampAll = (xs: i32[], lo: i32, hi: i32): i32 => {
  let s: i32 = 0
  for (const x of xs) {
    s += wp95PrivateClamp(x, lo, hi)
  }
  return s
}

export const main = (): i32 => {
  const xs: i32[] = [-5, 3, 12, 7, 40]
  let total: i32 = 0
  for (let k: i32 = 0; k < 2000; k++) {
    total += clampAll(xs, 0, 10)
  }
  console.log(`${total}`)
  return 0
}
