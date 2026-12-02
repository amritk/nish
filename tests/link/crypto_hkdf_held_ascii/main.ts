// A label holding a character above U+007F answers `false` from the held
// forms of HKDF-Expand-Label, leaving the destination untouched: `dst` still
// holds its 0xaa bytes and `out` its zeros. Exit 0.
import { Secret, expose, secret, wipe } from "nish:secret";
import {
  HkdfHash,
  hkdfExpandLabelHeldInto,
  hkdfExpandLabelSha256Held,
  hkdfExpandLabelSha384Held,
  tryHkdfExpandLabelHeldInto,
} from "nish/crypto/hkdf";

/** How many bytes of `bytes` are not `value`. */
const changed = (bytes: u8[], value: u8): i32 => {
  let n: i32 = 0;
  for (let i: i32 = 0; i < toI32(bytes.length); i += 1) {
    if (bytes[i] !== value) {
      n += 1;
    }
  }
  return n;
};

/** How many bytes of the held `dst` are not 0xaa. */
const heldChanged = (bytes: u8[]): i32 => changed(bytes, toU8(0xaa));

export const main = (): i32 => {
  const prk: Secret<u8[]> = secret(new Array<u8>(48));
  const context: u8[] = [];
  const fill: u8[] = new Array<u8>(16);
  for (let i: i32 = 0; i < 16; i += 1) {
    fill[i] = toU8(0xaa);
  }
  const dst: Secret<u8[]> = secret(fill);
  const sha256: boolean = hkdfExpandLabelSha256Held(dst, prk, "\u0161", context);
  console.log(`sha256 held "\\u0161" refused: ${!sha256}, dst changed: ${expose(dst, heldChanged)}`);
  const sha384: boolean = hkdfExpandLabelSha384Held(dst, prk, "\u0080", context);
  console.log(`sha384 held "\\u0080" refused: ${!sha384}, dst changed: ${expose(dst, heldChanged)}`);
  const out: u8[] = new Array<u8>(16);
  const into: boolean = hkdfExpandLabelHeldInto(HkdfHash.Sha256, prk, "\u0161", context, out, toI32(0), toI32(16));
  console.log(`held into "\\u0161" refused: ${!into}, out changed: ${changed(out, toU8(0))}`);
  const tried: boolean = tryHkdfExpandLabelHeldInto(HkdfHash.Sha384, prk, "\u0080", context, out, toI32(0), toI32(16));
  console.log(`try held into "\\u0080" refused: ${!tried}, out changed: ${changed(out, toU8(0))}`);
  const ascii: boolean = hkdfExpandLabelHeldInto(HkdfHash.Sha256, prk, "a", context, out, toI32(0), toI32(16));
  console.log(`held into "a" derives: ${ascii}`);
  wipe(dst);
  wipe(prk);
  return 0;
};
