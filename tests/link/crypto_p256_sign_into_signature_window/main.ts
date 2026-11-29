// A signature window that runs past its array is refused by
// `p256SignSha256Into` (it answers false) before anything is written, rather
// than writing the part of `r || s` that fits. The key here is a valid
// scalar, 1, so only the window check refuses the call; the bytes the window
// covers inside the array keep their value.
import { Secret, secret, wipe } from "nish:secret";
import { P256SignScratch, p256SignSha256Into } from "nish/crypto/p256";

export const main = (): i32 => {
  const scratch = new P256SignScratch();
  const bytes: u8[] = new Array<u8>(32);
  bytes[31] = 1;
  const key: Secret<u8[]> = secret(bytes);
  const msg: u8[] = new Array<u8>(10);
  const sig: u8[] = new Array<u8>(70);
  sig.fill(0xaa);
  console.log("writing a 64-byte signature at sig[7] of 70 bytes");
  const ok: boolean = p256SignSha256Into(scratch, key, msg, toI32(0), toI32(10), sig, toI32(7));
  console.log(`refused: ${ok ? "no" : "yes"}, sig[7] and sig[69] still 0xaa: ${sig[7] === 0xaa && sig[69] === 0xaa ? "yes" : "no"}`);
  console.log("the same signature at sig[6], the last window that fits");
  const fits: boolean = p256SignSha256Into(scratch, key, msg, toI32(0), toI32(10), sig, toI32(6));
  wipe(key);
  console.log(`signed: ${fits ? "yes" : "no"}`);
  return 0;
};
