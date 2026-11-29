// A window whose `off + len` passes 2^31 - 1 answers `false`. Summed in an
// `i32`, 1 + (2^31 - 1) wraps to a negative end that a check written as
// `off + len > size` would let through; `Sha256.update` compares `len` with
// `size - off` instead, which cannot wrap. The digest after it is the empty
// message's: nothing was absorbed.
import { Sha256 } from "nish/crypto/sha256";

export const main = (): i32 => {
  const data: u8[] = [97, 98, 99];
  const off: i32 = 1;
  const len: i32 = 2147483647;
  const h: Sha256 = new Sha256();
  console.log(`update data[1 .. 2^31) of a 3-byte buffer: ${h.update(data, off, len)}`);
  const got: u8[] = h.digest();
  const empty: u8[] = new Sha256().digest();
  let same: boolean = got.length === empty.length;
  for (let i: i32 = 0; i < toI32(got.length) && i < toI32(empty.length); i += 1) {
    same = same && got[i] === empty[i];
  }
  console.log(`digest is the empty message's: ${same}`);
  return 0;
};
