// A `--deny-panics` caller of `jsonLineSpans` and `jsonLinesCheck`: the span
// walk keeps no panic site, and the check's `parallelMap` reaches only the
// sites `nish/threads` keeps. The input has a CRLF line, a blank and a
// whitespace-only line, a CR that ends no line and an unterminated last line.
import { jsonLineSpans, jsonLinesCheck } from "nish/json-lines";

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
  const codes = jsonLinesCheck(src, spans);
  let checked = `${codes.length}`;
  for (const c of codes) {
    checked = `${checked} ${c}`;
  }
  console.log(checked);
  const none: u8[] = [];
  console.log(`${jsonLineSpans(none).length}`);
  return 0;
};
