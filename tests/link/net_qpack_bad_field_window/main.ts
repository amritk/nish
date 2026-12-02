// A field's name and value are windows the program chose, so a name window
// that does not lie inside its buffer is the program's mistake: `encodeField`
// answers QPACK_BAD_WINDOW (-2) and writes nothing.
import { QpackEncoder } from "nish/net/qpack";

export const main = (): i32 => {
  const enc = new QpackEncoder();
  const out: u8[] = [];
  const name: u8[] = [58, 112, 97, 116, 104];
  const value: u8[] = [47];
  const zero: i32 = 0;
  const one: i32 = 1;
  const five: i32 = 5;
  console.log(`a field inside its windows: ${enc.encodeField(out, name, zero, five, value, zero, one, false, false)}`);
  console.log(`${out.length} byte`);
  console.log(`a name window past the end: ${enc.encodeField(out, name, one, five, value, zero, one, false, false)}`);
  console.log(`still ${out.length} byte`);
  return 0;
};
