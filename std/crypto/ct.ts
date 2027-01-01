/**
 * `nish/crypto/ct` — comparing secrets without telling the clock where they differ.
 *
 *     import { timingSafeEqual } from "nish/crypto/ct";
 *
 *     const ok: boolean = timingSafeEqual(expectedTag, receivedTag);
 *
 * **Every byte is read.** An `===` loop over two MACs stops at the first
 * differing byte, so the time it takes says how many leading bytes an attacker
 * already guessed right, and a tag can be recovered one byte at a time. These
 * functions read every byte of the window whatever it holds: each pair is
 * XORed, the differences are ORed into one accumulator, and that accumulator is
 * tested once, after the loop.
 *
 * **Lengths may branch.** What is *not* secret is checked first and may branch:
 * the two lengths, and whether a window lies inside its array. A caller
 * comparing a received tag against an expected one already knows both lengths,
 * so refusing a mismatch early leaks nothing the attacker did not send.
 *
 * **A discipline, not yet a proof.** The names are `timingSafeEqual*`, after
 * Node's `crypto.timingSafeEqual`, rather than `ctEq`: that one is reserved for
 * the builtin WP34 N6 will add, together with the disassembly check that proves
 * the loop stays branch-free after LLVM has seen it. Until then this is the
 * discipline and not a proof.
 */

/**
 * Turn data-independent timing on for the calling thread, and say whether this
 * call is what turned it on. Hand the answer to `ditLeave`, once, on the only
 * way out:
 *
 *     const entered: boolean = ditEnter();
 *     const out: u8[] = secretWork(key);
 *     ditLeave(entered);
 *     return out;
 *
 * On AArch64 this is PSTATE.DIT: while it is set, the CPU's architecture
 * guarantees that the time of the instructions it lists, the integer and vector
 * arithmetic `std/crypto` is written in, does not depend on the values they
 * work on. It acts on Linux where the kernel reports FEAT_DIT, and is nothing
 * but the check everywhere else. x86-64's counterpart, Intel's DOIT, is a
 * setting only the kernel can change. It says nothing about power or clock
 * frequency.
 *
 * `std/crypto`'s AEADs, HMAC, HKDF, key agreement and signing do this themselves. Its
 * hashes, `bcrypt`, `scram` and the pieces of a cipher or field leave it to their caller.
 *
 * @returns `true` when this call turned it on; `false` when it was on already,
 *   or this machine has none.
 */
export const ditEnter = (): boolean => false

/**
 * Put data-independent timing back as the matching `ditEnter` found it, so a
 * pair inside another leaves the outer one's on.
 *
 * @param _entered What that `ditEnter` answered.
 */
export const ditLeave = (_entered: boolean): void => {
  // The compiler writes the native body; see `emitDitBody` in src/codegen/emit.ts.
}

/**
 * Whether `a` and `b` hold the same bytes, reading all of them.
 *
 * Arrays of different lengths answer `false` at once, because a length is
 * public; arrays of one length are compared in full, with no early exit.
 *
 * The lengths are compared as the `number`s they are, before any `toI32`:
 * under `--number-mode f64` `toI32` saturates at 2^31 - 1, so two arrays past
 * it would have looked the same length and been compared only that far. An
 * array longer than that answers `false` too — no `i32` index reaches its end,
 * and a compare that cannot read every byte must not say "equal".
 *
 * @param a One byte string, such as the tag that was received.
 * @param b The other, such as the tag computed for comparison.
 * @returns `true` only when both lengths match and every byte does; `false` for
 *   different lengths or a length past 2^31 - 1.
 */
export const timingSafeEqual = (a: u8[], b: u8[]): boolean => {
  if (a.length !== b.length || a.length > 2147483647) {
    return false
  }
  const n: i32 = toI32(a.length)
  const entered: boolean = ditEnter()
  let diff: i32 = 0
  // Bounded by both lengths, which are equal here, so the prover drops both
  // bounds checks rather than trusting the comparison above.
  for (let i: i32 = 0; i < n && i < toI32(b.length); i++) {
    diff = diff | toI32(a[i] ^ b[i])
  }
  const same = diff === 0
  ditLeave(entered)
  return same
}

/**
 * Whether the `len` bytes of `a` from `aOff` equal the `len` bytes of `b` from
 * `bOff`, reading all of them.
 *
 * A window that does not lie inside its array — a negative offset or length,
 * or `off + len` past the end — answers `false` instead of panicking on the
 * first out-of-range read. That is a decision about the caller's position: a
 * verifier handed a truncated record should say "not equal", not take the
 * process down, and the bounds are public, so testing them first is safe.
 *
 * @param a The array holding the first window.
 * @param aOff Where the first window starts in `a`.
 * @param b The array holding the second window.
 * @param bOff Where the second window starts in `b`.
 * @param len How many bytes each window covers.
 * @returns `true` only when both windows lie inside their arrays and every byte
 *   matches; `false` for a window out of range.
 */
export const timingSafeEqualAt = (a: u8[], aOff: i32, b: u8[], bOff: i32, len: i32): boolean => {
  const aLen: i32 = toI32(a.length)
  const bLen: i32 = toI32(b.length)
  // Written as `off > length - len` rather than `off + len > length`, so that
  // a huge offset cannot wrap round to a small sum and pass.
  if (aOff < 0 || bOff < 0 || len < 0 || aOff > aLen - len || bOff > bLen - len) {
    return false
  }
  // Two running positions, one per window, rather than `off + k`: the loop
  // condition proves each read in range, and it is the test above that makes
  // the loop run all `len` rounds, so the timing still depends on `len` alone.
  let p: i32 = aOff
  let q: i32 = bOff
  const entered: boolean = ditEnter()
  let diff: i32 = 0
  for (let k: i32 = 0; k < len && p >= 0 && p < aLen && q >= 0 && q < bLen; k++) {
    diff = diff | toI32(a[p] ^ b[q])
    p += 1
    q += 1
  }
  const same = diff === 0
  ditLeave(entered)
  return same
}
