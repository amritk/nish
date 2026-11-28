// A message window that runs past its array is refused by `p256SignSha256Into`
// (it answers false) before any nonce is derived, rather than signing the part
// that fits: `p256ShaInto` tests the window before it hashes. The key here is a
// valid scalar, 1, so only the window test refuses the call; the signature
// array keeps its bytes.
import { Secret, secret, wipe } from "nish:secret";
import { P256SignScratch, p256SignSha256Into } from "nish/crypto/p256";

export const main = (): i32 => {
  const scratch = new P256SignScratch();
  const bytes: u8[] = new Array<u8>(32);
  bytes[31] = 1;
  const key: Secret<u8[]> = secret(bytes);
  const msg: u8[] = new Array<u8>(10);
  const sig: u8[] = new Array<u8>(64);
  sig.fill(0xaa);
  console.log("signing 8 bytes at msg[4] of 10 bytes");
  const ok: boolean = p256SignSha256Into(scratch, key, msg, toI32(4), toI32(8), sig, toI32(0));
  console.log(`refused: ${ok ? "no" : "yes"}, sig[0] still 0xaa: ${sig[0] === 0xaa ? "yes" : "no"}`);
  console.log("the same message within its array, 8 bytes at msg[2]");
  const fits: boolean = p256SignSha256Into(scratch, key, msg, toI32(2), toI32(8), sig, toI32(0));
  wipe(key);
  console.log(`signed: ${fits ? "yes" : "no"}`);
  return 0;
};
