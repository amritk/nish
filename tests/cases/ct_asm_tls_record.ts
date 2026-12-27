// `nish/net/tls/record`'s scan for the end of a TLS 1.3 record's content, under
// the assembly check in tests/run.js. How much of a record is padding is hidden
// from whoever is watching (RFC 8446 §5.4), so no branch and no address may
// depend on the decrypted bytes; the loops branch on public counters and the
// record's length only, which `loops` allows.
//
// A golden case compiles to one module and so cannot import the library, so
// `innerEnd` is a copy of the one in std/net/tls/record.ts; tests/run.js
// compares the two texts, so an edit to one and not the other fails there.
// `innerEndBranching` is the scan the module does not write: it walks back
// from the end and stops at the first byte that is not zero, so its time is the
// padding's length, and the check must refuse it.
// ct-check: innerEnd secret=contents loops
// ct-check: innerEndBranching secret=contents loops expect=branch

export const innerEnd = (inner: readonly u8[], length: i32): i32 => {
  // No inner plaintext is longer: 2^14 bytes of content and its type.
  if (length < 0 || length > 16385) {
    return -1
  }
  let kept: u64 = 0
  let start: u64 = 0
  let k: i32 = 0
  while (k < length - 7 && k < toI32(inner.length) - 7) {
    // Two halves of four bytes: each compiles to one load, where eight bytes ORed into a `u64` do not.
    const low: u32 =
      toU32(inner[k]) |
      (toU32(inner[k + 1]) << 8) |
      (toU32(inner[k + 2]) << 16) |
      (toU32(inner[k + 3]) << 24)
    const high: u32 =
      toU32(inner[k + 4]) |
      (toU32(inner[k + 5]) << 8) |
      (toU32(inner[k + 6]) << 16) |
      (toU32(inner[k + 7]) << 24)
    const word: u64 = toU64(low) | (toU64(high) << 32)
    const zero: u64 = ctEq(word, 0)
    kept = ctSelect(zero, kept, word)
    start = ctSelect(zero, start, toU64(k))
    k += 8
  }
  while (k < length && k < toI32(inner.length)) {
    const word: u64 = toU64(inner[k])
    const zero: u64 = ctEq(word, 0)
    kept = ctSelect(zero, kept, word)
    start = ctSelect(zero, start, toU64(k))
    k++
  }
  // `k` stayed below `length`, so the mask changes nothing; it is the bound the sums below are proven by.
  const base: i32 = toI32(start & 32767)
  let end: i32 = -1
  for (let j: i32 = 0; j < 8; j++) {
    const b: i32 = toI32((kept >> toU64(j * 8)) & 255)
    const keep: i32 = (0 - b) >> 31
    end = (((base + j) * 256 + b) & keep) | (end & ~keep)
  }
  return end
}

export const innerEndBranching = (inner: readonly u8[]): i32 => {
  for (let k: i32 = toI32(inner.length) - 1; k >= 0 && k < toI32(inner.length); k--) {
    if (inner[k] !== 0) {
      return k
    }
  }
  return -1
}
