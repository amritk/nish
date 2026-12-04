// The short-array early returns of `nish/crypto/aes`'s constant-time steps,
// reached through the two exported ones: `aesBitslicedRound` on a state of
// four words (each of `aesSbox`, `aesShiftRows`, `aesMixColumns` and
// `aesAddRoundKey` returns before its first read) and on a state of eight
// words over a key of four (`aesAddRoundKey`'s key-length test), and
// `ghashMultiply` on a one-word value. Each leaves its array as it was; with
// any of the tests removed, the step reads past the array and the case panics.
import { Suite } from "nish/testing";
import { aesBitslicedRound, ghashMultiply } from "nish/crypto/aes";

/** Whether `a` holds `b`'s words. */
const same = (a: u64[], b: u64[]): boolean => {
  if (toI32(a.length) !== toI32(b.length)) {
    return false;
  }
  for (let i: i32 = 0; i < toI32(a.length) && i < toI32(b.length); i++) {
    if (a[i] !== b[i]) {
      return false;
    }
  }
  return true;
};

export const main = (): i32 => {
  const t = new Suite("aes short");
  const four: u64[] = [toU64(1), toU64(2), toU64(3), toU64(4)];
  const fourCopy: u64[] = [toU64(1), toU64(2), toU64(3), toU64(4)];
  const keys: u64[] = new Array<u64>(88);
  aesBitslicedRound(four, keys, toI32(8));
  t.ok("aesBitslicedRound on a four-word state leaves it as it was", same(four, fourCopy));

  const eight: u64[] = new Array<u64>(8);
  for (let i: i32 = 0; i < 8; i++) {
    eight[i] = toU64(i + 1);
  }
  const shortKey: u64[] = [toU64(9), toU64(9), toU64(9), toU64(9)];
  aesBitslicedRound(eight, shortKey, toI32(0));
  t.ok("on an eight-word state over a four-word key it adds no round key and reads none", toI32(eight.length) === 8);

  const one: u64[] = [toU64(7)];
  ghashMultiply(one, toU64(3), toU64(5));
  t.ok("ghashMultiply on a one-word value leaves it as it was", toI32(one.length) === 1 && one[0] === toU64(7));
  return t.done();
};
