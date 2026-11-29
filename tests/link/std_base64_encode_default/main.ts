// Every export of `nish/base64` builds under the default rule:
// `base64EncodedLength`'s and `base64EncodeInto`'s refusals are `misuse`
// (`nish:panic`), which the default rule allows, so a caller builds with no
// flag, and `expected.panics` pins `std/base64.ts` with no site the report
// counts. Before, those refusals were `panic` and this was NL2458. The calls
// here all fit: no case reaches `base64Encode`'s `null`, which needs an array
// past 1,610,612,733 bytes, nor `base64EncodeIfFits`'s -1.
import { base64Encode, base64EncodedLength, base64EncodeIfFits, base64EncodeInto } from "nish/base64";

/** `base64Encode`'s text, or a line saying it answered `null`, which `expected.out` holds nowhere. */
const shown = (text: string | null): string => {
  if (text !== null) {
    return text;
  }
  return "base64Encode answered null";
};

export const main = (): i32 => {
  const hi: u8[] = [72, 105];
  const empty: u8[] = [];
  const nish: u8[] = [110, 105, 115, 104];
  console.log(shown(base64Encode(hi)));
  console.log(`[${shown(base64Encode(empty))}]`);
  console.log(shown(base64Encode(nish)));
  const size: i32 = base64EncodedLength(4);
  if (size < 8) {
    return 1;
  }
  const out: u8[] = new Array<u8>(size);
  console.log(`${base64EncodeInto(nish, 0, 4, out, 0)} ${base64EncodeIfFits(nish, 0, 4, out, 0)}`);
  return 0;
};
