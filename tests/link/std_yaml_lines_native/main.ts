// `YamlLineIndex`'s UTF-16 columns at every offset of one line, the offsets inside
// a character included. expected.out holds the native answers, where an offset is
// a byte and one inside a UTF-8 sequence is past its whole character;
// `tests/run.js` holds the run under the Node prelude to Node's, where an offset
// is a UTF-16 unit and the column is that unit.
import { YamlLineIndex } from "../../../std/yaml-lines.ts";

export const main = (): i32 => {
  const text = "\né€😀x";
  const lines = new YamlLineIndex(text);
  const length: i32 = toI32(text.length);
  for (let at: i32 = 0; at < length; at++) {
    console.log(`${at}: line0 ${lines.line0(at)}, utf16Column0 ${lines.utf16Column0(at).unwrapOr(-1)}, utf16Column ${lines.utf16Column(at).unwrapOr(-1)}`);
  }
  return 0;
};
