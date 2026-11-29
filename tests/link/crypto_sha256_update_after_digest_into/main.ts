// `Sha256.digestInto` finishes the hasher as `digest` does, so an `update`
// after it answers `false` and absorbs nothing, as does `updateAll`.
import { Sha256 } from "nish/crypto/sha256";

export const main = (): i32 => {
  const data: u8[] = [97, 98, 99];
  const start: i32 = 0;
  const h: Sha256 = new Sha256();
  h.update(data, start, toI32(data.length));
  const out: u8[] = new Array<u8>(32);
  console.log(`digestInto: ${h.digestInto(out, start)}`);
  console.log(`update after digestInto: ${h.update(data, start, toI32(data.length))}`);
  console.log(`updateAll after digestInto: ${h.updateAll(data)}`);
  return 0;
};
