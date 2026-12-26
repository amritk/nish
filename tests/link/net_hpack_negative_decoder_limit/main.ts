// A decoder made with a negative SETTINGS_HEADER_TABLE_SIZE is the program's
// mistake, and it panics before anything is decoded. The constructor makes the
// check itself, so that a call with a limit known to be positive is known not
// to panic (docs/LANGUAGE.md, "Contracts a call must meet").
//
// It panics, on stderr, with
//
//     HpackTable: a maximum size of -1
//
// and exits 1. The link harness compares stdout and the exit code only, so
// the message is named here rather than pinned.
import { HpackDecoder } from "nish/net/hpack";

export const main = (): i32 => {
  // Read from an array, so the call has no constant argument the compiler
  // refuses: it panics when run.
  const hidden: i32[] = [-1];
  const dec = new HpackDecoder(0, 65536);
  console.log(`a table of ${dec.settingsLimit} octets`);
  const refused = new HpackDecoder(hidden[0], 65536);
  console.log(`unreachable: a limit of ${refused.settingsLimit}`);
  return 0;
};
