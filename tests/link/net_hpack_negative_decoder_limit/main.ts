// A decoder made with a negative SETTINGS_HEADER_TABLE_SIZE is the program's
// mistake. A constructor cannot answer, so the decoder is refused: every
// `decode` answers HPACK_ERR_ARGUMENT (-11) and gives no field.
import { HpackDecoder } from "nish/net/hpack";

export const main = (): i32 => {
  // Read from an array, so the compiler does not know the value when it builds the call.
  const hidden: i32[] = [-1];
  // `:method: GET`, entry 2 of the static table.
  const block: u8[] = [130];
  const dec = new HpackDecoder(0, 65536);
  console.log(`a table of ${dec.settingsLimit} octets: ${dec.decode(block, 0, 1)}`);
  const refused = new HpackDecoder(hidden[0], 65536);
  console.log(`a table of -1 octets: ${refused.decode(block, 0, 1)}, ${refused.names.length} fields`);
  console.log(`and again: ${refused.decode(block, 0, 1)}`);
  return 0;
};
