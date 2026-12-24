// The ten-limb field of `nish/crypto/x25519` in a native build, where the
// module's own ladder runs on five limbs and only `nish/crypto/ed25519` still
// calls this one. The ladder below is RFC 7748 §5's over the exported
// `f25519*` functions, so it is ten limbs on every target: it answers §5.2's
// vectors, the 1,000-iteration one included, and it agrees with `x25519` on
// the edges of the field and on a chain of 200 derived inputs. Native, that
// compares the two fields; on wasm32 and under Node both sides are ten limbs.
import { Suite } from "nish/testing";
import {
  f25519Add,
  f25519Copy,
  f25519Decode,
  f25519Encode,
  f25519Invert,
  f25519Mul,
  f25519Small,
  f25519Square,
  f25519Sub,
  f25519Swap,
  f25519Zero,
} from "nish/crypto/x25519";
import { copyOf, x25519Plain } from "../crypto_x25519/plain";
import { fromHex, toHex } from "../crypto_x25519/hex";

/** X25519 over the ten-limb field, by RFC 7748 §5's own formulas. */
const tenLimbs = (scalar: u8[], point: u8[]): u8[] => {
  const k: u8[] = copyOf(scalar);
  if (toI32(k.length) !== 32) {
    return k;
  }
  k[0] = k[0] & toU8(248);
  k[31] = (k[31] & toU8(127)) | toU8(64);
  const u: i64[] = f25519Decode(point);
  const x2: i64[] = f25519Small(toI64(1));
  const z2: i64[] = f25519Zero();
  const x3: i64[] = f25519Zero();
  const z3: i64[] = f25519Small(toI64(1));
  f25519Copy(x3, u);
  const a24: i64[] = f25519Small(toI64(121665));
  const a: i64[] = f25519Zero();
  const aa: i64[] = f25519Zero();
  const b: i64[] = f25519Zero();
  const bb: i64[] = f25519Zero();
  const e: i64[] = f25519Zero();
  const da: i64[] = f25519Zero();
  const cb: i64[] = f25519Zero();
  const t: i64[] = f25519Zero();
  let swap: i64 = 0;
  for (let i: i32 = 254; i >= 0; i--) {
    const byte: i32 = i >> 3;
    const bit: i64 = toI64(k[byte] >> toU8(i & 7)) & toI64(1);
    f25519Swap(x2, x3, swap ^ bit);
    f25519Swap(z2, z3, swap ^ bit);
    swap = bit;
    f25519Add(a, x2, z2);
    f25519Sub(b, x2, z2);
    f25519Sub(t, x3, z3);
    f25519Mul(da, t, a);
    f25519Add(t, x3, z3);
    f25519Mul(cb, t, b);
    f25519Square(aa, a);
    f25519Square(bb, b);
    f25519Sub(e, aa, bb);
    f25519Add(t, da, cb);
    f25519Square(x3, t);
    f25519Sub(t, da, cb);
    f25519Square(t, t);
    f25519Mul(z3, u, t);
    f25519Mul(x2, aa, bb);
    f25519Mul(t, a24, e);
    f25519Add(t, aa, t);
    f25519Mul(z2, e, t);
  }
  f25519Swap(x2, x3, swap);
  f25519Swap(z2, z3, swap);
  f25519Invert(t, z2);
  f25519Mul(x2, x2, t);
  return f25519Encode(x2);
};

/** RFC 7748 §5.2's iterated vector on the ten-limb ladder. */
const iterate = (times: i32): string => {
  let k: u8[] = new Array<u8>(32);
  k[0] = 9;
  let u: u8[] = copyOf(k);
  for (let i: i32 = 0; i < times; i++) {
    const next: u8[] = tenLimbs(k, u);
    u = k;
    k = next;
  }
  return toHex(k);
};

export const main = (): i32 => {
  const t = new Suite("x25519 (ten limbs)");

  const scalar: u8[] = fromHex("a546e36bf0527c9d3b16154b82465edd62144c0ac1fc5a18506a2244ba449ac4");
  t.eqStr(
    "§5.2 first vector",
    toHex(tenLimbs(scalar, fromHex("e6db6867583030db3594c1a424b15f7c726624ec26b3353b10a903a6d0ab1c4c"))),
    "c3da55379de9c6908e94ea4df28d084f32eccf03491c71f754b4075577a28552"
  );
  t.eqStr(
    "§5.2 second vector",
    toHex(
      tenLimbs(
        fromHex("4b66e9d4d1b4673c5ad22691957d6af5c11b6421e0ea01d42ca4169e7918ba0d"),
        fromHex("e5210f12786811d3f4b7959d0538ae2c31dbe7106fc03c3efc4cd549c715a493")
      )
    ),
    "95cbde9476e8907d7aade45cb4b873f88b595a68799fa152e6f8f7647aac7957"
  );
  t.eqStr("§5.2 iterated, after 1 iteration", iterate(1), "422c8e7a6227d7bca1350b3e2bb7279f7897b87bb6854b783c60e80311ae3079");
  t.eqStr(
    "§5.2 iterated, after 1,000 iterations",
    iterate(1000),
    "684cf59ba83309552800ef566f2f4d3c1c3887c49360e3875f2eb94d99532c51"
  );

  // The edges: 0, 1, p - 1, p, p + 1, 2^255 - 1, all ones, and one limb full.
  const edges: string[] = [
    "0000000000000000000000000000000000000000000000000000000000000000",
    "0100000000000000000000000000000000000000000000000000000000000000",
    "ecffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7f",
    "edffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7f",
    "eeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7f",
    "ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7f",
    "ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff",
    "ffffffffffff0700000000000000000000000000000000000000000000000000",
    "000000000000f8ffffffffffff3f000000000000000000000000000000000000",
    "00000000000000000000000000000000000000000000000000000000000000ff",
  ];
  let differing: i32 = 0;
  for (let i: i32 = 0; i < toI32(edges.length); i++) {
    const point: u8[] = fromHex(edges[i]);
    if (toHex(x25519Plain(scalar, point)) !== toHex(tenLimbs(scalar, point))) {
      differing++;
    }
    if (toHex(x25519Plain(point, scalar)) !== toHex(tenLimbs(point, scalar))) {
      differing++;
    }
  }
  t.eqI32("x25519 answers what the ten limbs do at the field's edges", differing, 0);

  // Each step hands both ladders the last answer as the scalar and the one before as the point.
  differing = 0;
  let k: u8[] = copyOf(scalar);
  let u: u8[] = fromHex("ecffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7f");
  u[0] = 5;
  for (let i: i32 = 0; i < 200; i++) {
    const next: u8[] = tenLimbs(k, u);
    if (toHex(x25519Plain(k, u)) !== toHex(next)) {
      differing++;
    }
    u = k;
    k = next;
  }
  t.eqI32("x25519 answers what the ten limbs do over 200 derived inputs", differing, 0);

  return t.done();
};
