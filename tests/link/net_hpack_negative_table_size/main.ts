// A table's maximum size is the program's choice, and a constructor cannot
// answer, so a negative one makes a refused encoder: `encodeField` answers false
// and appends nothing until `setMaxTableSize` gives it a size. A refused
// `HpackTable` answers -1 from `add`.
import { HPACK_INDEX_INCREMENTAL, HPACK_INDEX_NEVER, HpackEncoder, HpackTable } from "nish/net/hpack";

export const main = (): i32 => {
  // Read from an array, so the compiler does not know the value when it builds the call.
  const hidden: i32[] = [-1];
  const name: u8[] = [97];
  const value: u8[] = [98];
  const out: u8[] = [];
  const zero = new HpackEncoder(0);
  console.log(`a table of ${zero.table.maxSize} bytes: ${zero.table.count()} entries`);
  const refused = new HpackEncoder(hidden[0]);
  const indexed = refused.encodeField(out, name, value, HPACK_INDEX_INCREMENTAL, false);
  const never = refused.encodeField(out, name, value, HPACK_INDEX_NEVER, false);
  console.log(`a table of -1 bytes: ${indexed} and ${never}, ${toI32(out.length)} bytes`);
  const sized = refused.setMaxTableSize(100);
  const after = refused.encodeField(out, name, value, HPACK_INDEX_INCREMENTAL, false);
  console.log(`given 100: ${sized}, ${after}, ${toI32(out.length)} bytes from ${out[0]}`);
  const table = new HpackTable(hidden[0]);
  console.log(`a bare table: ${table.add(name, value)}, ${table.count()} entries`);
  console.log(`resized: ${table.resize(100)}, ${table.add(name, value)}, ${table.count()} entries`);
  return 0;
};
