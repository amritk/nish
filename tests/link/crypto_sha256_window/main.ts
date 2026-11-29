// A window that runs past the end of its buffer answers `false` and absorbs
// nothing, rather than hashing the bytes that are there: a digest of a short
// read looks exactly like a digest of the right bytes. The digest after the
// refused window is the empty message's, so the window left no trace; with
// `sha256Absorb`'s window check removed, the first line reads `true`.
import { Sha256 } from "nish/crypto/sha256";

export const main = (): i32 => {
  const data: u8[] = [97, 98, 99];
  const off: i32 = 1;
  const len: i32 = 3;
  const h: Sha256 = new Sha256();
  console.log(`update data[1 .. 4) of a 3-byte buffer: ${h.update(data, off, len)}`);
  const got: u8[] = h.digest();
  const empty: u8[] = new Sha256().digest();
  let same: boolean = got.length === empty.length;
  for (let i: i32 = 0; i < toI32(got.length) && i < toI32(empty.length); i += 1) {
    same = same && got[i] === empty[i];
  }
  console.log(`digest is the empty message's: ${same}`);
  return 0;
};
