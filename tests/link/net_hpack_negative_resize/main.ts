// `setMaxTableSize` and `HpackTable.resize` answer false for a negative size,
// with the maximum and the entries as they were and no update owed for it.
import { HPACK_INDEX_INCREMENTAL, HpackEncoder } from "nish/net/hpack";

export const main = (): i32 => {
  // Read from an array, so the compiler does not know the value when it builds the call.
  const hidden: i32[] = [-1];
  const enc = new HpackEncoder(4096);
  const name: u8[] = [97];
  const value: u8[] = [98];
  const out: u8[] = [];
  const next: u8[] = [];
  enc.encodeField(out, name, value, HPACK_INDEX_INCREMENTAL, false);
  const encoder = enc.setMaxTableSize(hidden[0]);
  console.log(`an encoder: ${encoder}, ${enc.table.maxSize} bytes, ${enc.table.count()} entries`);
  const table = enc.table.resize(hidden[0]);
  console.log(`a table: ${table}, ${enc.table.maxSize} bytes, ${enc.table.count()} entries`);
  enc.encodeField(next, name, value, HPACK_INDEX_INCREMENTAL, false);
  console.log(`the next block has no update: ${toI32(next.length)} byte, ${next[0]}`);
  console.log(`resized: ${enc.setMaxTableSize(0)}, ${enc.table.maxSize} bytes`);
  return 0;
};
