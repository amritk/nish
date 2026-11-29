// `quicConnResetTokenInto` over a connection-ID window outside its array
// answers `false` and writes nothing, so `statelessReset` sends no reset
// rather than one keyed on part of the ID. With the check on `update`'s
// answer removed it answers `true` and writes a token.
import { HmacSha256Scratch } from "nish/crypto/hmac";
import { quicConnResetTokenInto } from "nish/net/quic";

export const main = (): i32 => {
  const key: u8[] = new Array<u8>(32);
  const cid: u8[] = [1, 2, 3, 4, 5, 6, 7, 8];
  const out: u8[] = new Array<u8>(16);
  const start: i32 = 0;
  const past: i32 = 4;
  const mac = new HmacSha256Scratch();
  const whole: boolean = quicConnResetTokenInto(mac, key, cid, start, toI32(cid.length), out, start);
  console.log(`whole ID: ${whole}, first byte set: ${out[0] !== 0 || out[1] !== 0}`);
  const blank: u8[] = new Array<u8>(16);
  const bad: boolean = quicConnResetTokenInto(mac, key, cid, past, toI32(cid.length), blank, start);
  let written: i32 = 0;
  for (let k: i32 = 0; k < toI32(blank.length); k += 1) {
    if (blank[k] !== 0) {
      written += 1;
    }
  }
  console.log(`window past the end: ${bad}, bytes written: ${written}`);
  return 0;
};
