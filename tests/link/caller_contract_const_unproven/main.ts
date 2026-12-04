// A constant caller contract one call does not prove (docs/LANGUAGE.md,
// "Panic sites"). `deflate` panics on a level above 9. `fixed` proves its call
// with a literal, but `level` passes a variable no guard bounds, so not every
// call into `deflate` is proven, and its `panic` stays its own:
// `--deny-panics` (`args`) refuses it. `caller_contract_const_proven` proves
// the same comparisons at every call.
const deflate = (level: i32): i32 => {
  if (level > 9) {
    panic("deflate: the level is above 9")
  }
  return level * 2
}

const fixed = (): i32 => deflate(6)

const level = (n: i32): i32 => deflate(n)

export const main = (): i32 => (fixed() + level(3) > 0 ? 0 : 1)
