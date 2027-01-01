// `HpackEncoder.encodeField` takes one of the three `HPACK_INDEX_*` modes. The
// mode is the program's choice, so any other answers false: nothing is
// appended, the table is as it was, and the next field encodes normally.
import { HPACK_INDEX_INCREMENTAL, HPACK_INDEX_NEVER, HpackEncoder } from "nish/net/hpack";

export const main = (): i32 => {
  // Read from an array, so the compiler does not know the value when it builds the call.
  const hidden: i32[] = [3, -1];
  const enc = new HpackEncoder(4096);
  const name: u8[] = [97];
  const value: u8[] = [];
  const out: u8[] = [];
  enc.encodeField(out, name, value, HPACK_INDEX_NEVER, false);
  console.log(`never indexed: ${toI32(out.length)} bytes`);
  const above = enc.encodeField(out, name, value, hidden[0], false);
  console.log(`a mode of 3: ${above}, ${toI32(out.length)} bytes`);
  const below = enc.encodeField(out, name, value, hidden[1], false);
  console.log(`a mode of -1: ${below}, ${toI32(out.length)} bytes, ${enc.table.count()} entries`);
  const next = enc.encodeField(out, name, value, HPACK_INDEX_INCREMENTAL, false);
  console.log(`indexed: ${next}, ${toI32(out.length)} bytes, ${enc.table.count()} entries`);
  return 0;
};
