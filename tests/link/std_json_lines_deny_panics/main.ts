// A `--deny-panics` caller of `jsonLineSpans`: the span walk keeps no panic
// site, though its module imports `nish/threads` for `jsonLinesCheck`. The
// input has a CRLF line, a blank and a whitespace-only line, a CR that ends
// no line and an unterminated last line.
import { jsonLineSpans } from "nish/json-lines";

export const main = (): i32 => {
  const text = `{"a":1}\r\n\n \t\r\n[2]\r3\n"x"`;
  const src: u8[] = [];
  for (let i = 0; i < text.length; i++) {
    src.push(toU8(text.charCodeAt(i)));
  }
  const spans = jsonLineSpans(src);
  let out = `${spans.length}`;
  for (const s of spans) {
    out = `${out} ${s}`;
  }
  console.log(out);
  const none: u8[] = [];
  console.log(`${jsonLineSpans(none).length}`);
  return 0;
};
