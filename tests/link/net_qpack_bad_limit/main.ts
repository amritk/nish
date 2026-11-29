// A negative field-section limit is a limit no section can be held to, so the
// decoder keeps it and refuses every section, even one with no fields, with
// QPACK_DECOMPRESSION_FAILED and `QPACK_REASON_LIMIT`, before it reads a byte.
// A limit of 0 is a real limit: the empty section fits it. Without the
// refusal the negative decoder would accept the empty section as well.
import { QPACK_REASON_LIMIT, QpackDecoder } from "nish/net/qpack";

export const main = (): i32 => {
  // Required Insert Count 0, Delta Base 0, and no field lines.
  const empty: u8[] = [0, 0];
  const zero: i32 = 0;
  const fits = new QpackDecoder(zero);
  console.log(`a limit of ${fits.maxFieldSectionSize} bytes: ${fits.decode(empty, 0, 2)}, ${fits.count} fields`);
  const negative: i32 = -1;
  const bad = new QpackDecoder(negative);
  console.log(`a limit of ${bad.maxFieldSectionSize} bytes: ${bad.decode(empty, 0, 2)}, the limit reason ${bad.reason === QPACK_REASON_LIMIT}`);
  console.log(`and again: ${bad.decode(empty, 0, 2)}`);
  return 0;
};
