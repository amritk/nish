// `base64StdPadEncodeRange` and `base64StdPadDecodeRange` refuse an array longer
// than 2^31 - 1 bytes, on either side, and a length whose text would not fit an
// `i32`. Under `--number-mode f64` `toI32` of such a length saturates, so
// without the check a range near the end would be read as inside the array.
import { base64StdPadDecodeRange, base64StdPadEncodeRange } from "nish/crypto/base64url";
import { Suite } from "nish/testing";

export const main = (): i32 => {
  const t = new Suite("base64 byte ranges, long arrays");
  const n: number = 2147483648;
  const long: u8[] = new Array<u8>(n);
  const small: u8[] = [90, 109, 57, 118];
  t.eqI32("encode from a long array", base64StdPadEncodeRange(long, 0, 3, small, 0), -1);
  t.eqI32("encode into a long array", base64StdPadEncodeRange(small, 0, 3, long, 0), -1);
  t.eqI32("decode from a long array", base64StdPadDecodeRange(long, 0, 0, small, 0), -1);
  t.eqI32("decode into a long array", base64StdPadDecodeRange(small, 0, 4, long, 0), -1);
  t.eqStr("nothing was written", String.fromBytes(small, 0, small.length), "Zm9v");
  const most: u8[] = new Array<u8>(1610612734);
  t.eqI32("a text longer than an i32 can say", base64StdPadEncodeRange(most, 0, 1610612734, small, 0), -1);
  return t.done();
};
