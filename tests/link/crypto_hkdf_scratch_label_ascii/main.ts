// HKDF-Expand-Label through the scratch answers `false` for a label holding a
// character above U+007F, as `hkdfExpandLabelSha256` answers null, and
// leaves `out` untouched; an ASCII label derives. Exit 0.
import { HkdfHash, HkdfScratch, hkdfExpandLabelInto, tryHkdfExpandLabelInto } from "nish/crypto/hkdf";

/** How many bytes of `out` are not zero. */
const changed = (out: u8[]): i32 => {
  let n: i32 = 0;
  for (let i: i32 = 0; i < toI32(out.length); i += 1) {
    if (out[i] !== 0) {
      n += 1;
    }
  }
  return n;
};

export const main = (): i32 => {
  const kdf = new HkdfScratch();
  const secret: u8[] = new Array<u8>(48);
  const none: u8[] = [];
  const out: u8[] = new Array<u8>(16);
  const wide: boolean = hkdfExpandLabelInto(kdf, HkdfHash.Sha256, secret, "\u0161", none, toI32(0), toI32(0), out, toI32(0), toI32(16));
  console.log(`"\\u0161" refused: ${!wide}, out changed: ${changed(out)}`);
  const high: boolean = tryHkdfExpandLabelInto(kdf, HkdfHash.Sha384, secret, "\u0080", none, toI32(0), toI32(0), out, toI32(0), toI32(16));
  console.log(`try "\\u0080" refused: ${!high}, out changed: ${changed(out)}`);
  const ascii: boolean = hkdfExpandLabelInto(kdf, HkdfHash.Sha256, secret, "\u007f", none, toI32(0), toI32(0), out, toI32(0), toI32(16));
  console.log(`"\\u007f" derives: ${ascii}`);
  return 0;
};
