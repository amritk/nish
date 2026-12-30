// A SETTINGS_HEADER_TABLE_SIZE is unsigned on the wire, so a negative limit can
// only be the program's mistake: `setSettingsLimit` answers false, and the
// decoder keeps the limit it had and goes on decoding.
import { HpackDecoder } from "nish/net/hpack";

export const main = (): i32 => {
  // Read from an array, so the compiler does not know the value when it builds the call.
  const hidden: i32[] = [-1];
  // `:method: GET`, entry 2 of the static table.
  const block: u8[] = [130];
  const dec = new HpackDecoder(4096, 65536);
  const refused = dec.setSettingsLimit(hidden[0]);
  console.log(`a limit of -1: ${refused}, still ${dec.settingsLimit}`);
  console.log(`a block decodes: ${dec.decode(block, 0, 1)}`);
  console.log(`a limit of 0: ${dec.setSettingsLimit(0)}, now ${dec.settingsLimit}`);
  return 0;
};
