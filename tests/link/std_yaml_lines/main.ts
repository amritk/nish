// `YamlLineIndex`'s zero-based line and UTF-16 columns. Each offset is the length
// of the text before the place, bytes natively and UTF-16 units under Node, so
// both hosts answer the same: the link loop holds the native run to
// expected.out, and `tests/run.js` holds the run under the Node prelude to it.
import { YamlLineIndex } from "../../../std/yaml-lines.ts";

const shown = (answer: Result<i32, string>): string => (answer.isOk() ? `${answer.value}` : answer.error);

/** Prints the place between `before` and `after`. */
const place = (name: string, before: string, after: string): void => {
  const lines = new YamlLineIndex(`${before}${after}`);
  const at: i32 = toI32(before.length);
  console.log(`${name}: line0 ${lines.line0(at)}, utf16Column0 ${shown(lines.utf16Column0(at))}, utf16Column ${shown(lines.utf16Column(at))}`);
};

export const main = (): i32 => {
  place("an empty text", "", "");
  place("the start", "", "abc");
  place("the end", "abc", "");
  // One unit each in one, two and three bytes, and two units in four.
  place("after ASCII", "a: ", "b");
  place("after two-byte characters", "éß", "x");
  // Units from 0x80 to 0xBF, which `column` skips under Node.
  place("after characters from U+0080 to U+00BF", "©®µ", "x");
  place("after a three-byte character", "€", "x");
  place("after U+FFFD, the last three-byte lead", "\ufffd", "x");
  place("after an astral character", "😀", "x");
  place("after U+10FFFF", "\u{10ffff}", "x");
  place("a mixed prefix", "a©€😀b", "x");
  // Only the offset's own line is counted, whichever break ends the last one.
  place("after LF", "😀\né😀", "x");
  place("after CR LF", "😀\r\né😀", "x");
  place("after a lone CR", "😀\ré😀", "x");
  place("between CR and LF", "😀\r", "\nx");
  place("on an empty last line", "a\r\nb\rc\n", "");

  const lines = new YamlLineIndex("a\nbc\r\nd\re");
  console.log(`line0 clamps: ${lines.line0(-5)}, ${lines.line0(99)}`);
  console.log(`utf16Column0 below: ${shown(lines.utf16Column0(-1))}`);
  console.log(`utf16Column0 past: ${shown(lines.utf16Column0(10))}`);
  console.log(`utf16Column below: ${shown(lines.utf16Column(-1))}`);
  console.log(`utf16Column past: ${shown(lines.utf16Column(10))}`);
  return 0;
};
