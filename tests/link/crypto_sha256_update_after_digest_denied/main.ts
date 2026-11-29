// `Sha256.update` after `digest` is `misuse` (`nish:panic`): the order of
// calls is the program's own. `crypto_sha256_update_proven` builds under the
// default rule, which allows it; `--deny-misuse` refuses it again, so the
// call into `update` is NL2458 naming the after-digest `misuse` site. The
// error names only the first site `update` reaches, so this case says
// nothing about the window's `misuse` below it.
import { Sha256 } from "nish/crypto/sha256";

export const main = (): i32 => {
  const data: u8[] = [97, 98, 99];
  const h: Sha256 = new Sha256();
  h.update(data, 0, toI32(data.length));
  return toI32(h.digest().length);
};
