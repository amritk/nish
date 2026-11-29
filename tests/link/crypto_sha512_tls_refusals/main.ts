// The SHA-384 side of `TlsTranscript.update` and `tlsFinishedVerifyDataInto`
// answers a window outside its array as the SHA-256 side does: the transcript
// is marked `refused`, and `tlsFinishedVerifyDataInto` answers `false` (before,
// both panicked inside `Sha384.update` and `HmacSha384Scratch.finishInto`).
// With the transcript's mark removed the bad window reads `refused: false`;
// with either `&&` step dropped from `tlsFinishedVerifyDataInto` its bad
// window reads `true` or panics.
import { HkdfScratch } from "nish/crypto/hkdf";
import { TlsTranscript, tlsFinishedVerifyDataInto } from "nish/net/tls/schedule";

export const main = (): i32 => {
  const message: u8[] = [1, 0, 0, 1, 7];
  const start: i32 = 0;
  const past: i32 = 3;
  const t = new TlsTranscript(48);
  t.update(message, start, toI32(message.length));
  console.log(`sha384 whole window refused: ${t.refused()}`);
  t.update(message, past, toI32(message.length));
  console.log(`sha384 bad window refused: ${t.refused()}`);

  const kdf = new HkdfScratch();
  const base: u8[] = new Array<u8>(48);
  const hash: u8[] = new Array<u8>(48);
  const out: u8[] = new Array<u8>(48);
  for (let h: i32 = 32; h <= 48; h += 16) {
    console.log(`${h}: whole windows: ${tlsFinishedVerifyDataInto(kdf, h, base, hash, start, out, start)}`);
    console.log(`${h}: hash window past its array: ${tlsFinishedVerifyDataInto(kdf, h, base, hash, 17, out, start)}`);
    console.log(`${h}: out window past its array: ${tlsFinishedVerifyDataInto(kdf, h, base, hash, start, out, 17)}`);
  }
  return 0;
};
