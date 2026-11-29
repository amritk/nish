// A call whose constant argument breaks its callee's caller contract
// (docs/LANGUAGE.md, "Contracts a call must meet"). `deflate` panics on a
// level above 9, and `deflate(12)` passes 12, so the call always panics: the
// compile refuses it with the contract's test and the value that makes it
// hold, under the default rules (no `args`). `caller_contract_const_proven`
// is the same contract met by every call.
const deflate = (level: i32): i32 => {
  if (level > 9) {
    panic("deflate: the level is above 9")
  }
  return level * 2
}

export const main = (): i32 => (deflate(12) > 0 ? 0 : 1)
