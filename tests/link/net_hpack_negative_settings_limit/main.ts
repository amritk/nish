// A SETTINGS_HEADER_TABLE_SIZE is unsigned on the wire, so a negative limit
// can only be the program's mistake, and it panics. A constant `-1` breaks
// that contract at compile time, so the call is refused with NL2828
// (docs/LANGUAGE.md, "Contracts a call must meet").
import { HpackDecoder } from "nish/net/hpack";

export const main = (): i32 => {
  const dec = new HpackDecoder(4096, 65536);
  dec.setSettingsLimit(0);
  console.log(`a SETTINGS limit of ${dec.settingsLimit}`);
  dec.setSettingsLimit(-1);
  console.log(`unreachable: a limit of ${dec.settingsLimit}`);
  return 0;
};
