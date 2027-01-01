// `sha3_256` of an array longer than 2^31 - 1 bytes hashes all of it. Under
// `--number-mode f64` a length is exact but `toI32` of it saturates at
// 2^31 - 1, so a hasher that took its length through `toI32` would answer the
// digest of a prefix; `sha3AbsorbWhole` walks a longer array with `for...of`
// instead. 2^31 is not a multiple of the 136-byte rate, so the last block is a
// part one. The first and last bytes are not zero, because a sponge that never
// absorbed a zero block would answer the same digest. The expected digest is
// Python's `hashlib.sha3_256`. docs/security/crypto-sha3.md, finding SHA3-4.
import { sha3_256 } from "nish/crypto/sha3";

const HEX_DIGITS: string = "0123456789abcdef";

const hex = (bytes: u8[]): string => {
  const parts: string[] = [];
  for (const b of bytes) {
    const v: i32 = toI32(b);
    parts.push(HEX_DIGITS.substring(v >> 4, (v >> 4) + 1));
    parts.push(HEX_DIGITS.substring(v & 15, (v & 15) + 1));
  }
  return parts.join("");
};

export const main = (): i32 => {
  const n: number = 2147483648;
  const message: u8[] = new Array<u8>(n);
  if (message.length === n) {
    message[0] = 1;
    message[n - 1] = 2;
  }
  console.log("a 2^31-byte message");
  console.log(hex(sha3_256(message)));
  return 0;
};
