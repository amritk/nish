// `jsonLinesCheck` tokenizes each NDJSON record in its own `parallelFrom`
// element, and its codes are the serial loop's whatever the thread count
// (tests/run.js reruns a `par_` program at 1, 2 and 8 threads). The corpus is
// 12000 lines, about 340 groups of 32 records against a grain of 66 groups, so
// the map divides; it mixes LF and CRLF endings, blank and
// whitespace-only lines, a malformed record for each of five error codes in
// the middle, and an unterminated last line. A caller decodes a number from
// each record the same way, with a top-level function inside its own
// `parallelFrom`, and the sum is the serial one. The small inputs pin the
// edges: no bytes, an empty last line, a lone CRLF and a CR not before a LF.
import { parallelFrom } from "nish/threads";
import { JsonLimits, JsonTokenizer } from "nish/json-tokenizer";
import { JsonDecoder, jsonDecode } from "nish/json-typed";
import { jsonLineSpans, jsonLinesCheck } from "nish/json-lines";

class Rec {
  n: i32 = 0;
}

const bytesOf = (s: string): u8[] => {
  const out: u8[] = [];
  for (let i = 0; i < s.length; i++) {
    out.push(toU8(s.charCodeAt(i)));
  }
  return out;
};

// The serial answer `jsonLinesCheck` is held to: one tokenizer per record.
const serialCode = (src: u8[], off: i32, len: i32): i32 => {
  const t = new JsonTokenizer(src, off, len, new JsonLimits());
  let k: i32 = t.next();
  while (k > 0) {
    k = t.next();
  }
  return t.failed;
};

// The caller-side decode the guide page shows: `n` of record `r`, or -1.
const decodeLine = (src: u8[], spans: i32[], r: i32): i32 => {
  if (r < 0 || r >= toI32(spans.length) / 2) {
    return -1;
  }
  const d = new JsonDecoder(src, spans[r * 2], spans[r * 2 + 1], new JsonLimits());
  const rec = new Rec();
  return jsonDecode(d, rec) === 0 ? rec.n : -1;
};

const lineAt = (i: i32): string => {
  if (i === 6000) {
    return `{"n":}`;
  }
  if (i === 6001) {
    return `{"n":"abc`;
  }
  if (i === 6002) {
    return `[1] 2`;
  }
  if (i === 6003) {
    return `{"n":1e}`;
  }
  if (i === 6004) {
    return `"\\q"`;
  }
  if (i % 37 === 5) {
    return "";
  }
  if (i % 41 === 7) {
    return " \t ";
  }
  return `{"n":${i}}`;
};

const shown = (xs: i32[]): string => {
  let s = "[";
  for (let i: i32 = 0; i < toI32(xs.length); i++) {
    s = s + (i > 0 ? "," : "") + `${xs[i]}`;
  }
  return s + "]";
};

/** `s` written `n` times. */
const times = (s: string, n: i32): string => {
  const parts: string[] = [];
  for (let i = 0; i < n; i++) {
    parts.push(s);
  }
  return parts.join("");
};

export const main = (): i32 => {
  const lines: string[] = [];
  for (let i: i32 = 0; i < 12000; i++) {
    lines.push(lineAt(i) + (i % 3 === 0 ? "\r\n" : "\n"));
  }
  lines.push(`{"n":7}`);
  const text = lines.join("");
  const src = bytesOf(text);
  const spans = jsonLineSpans(src);
  const records: i32 = toI32(spans.length) / 2;
  const codes = jsonLinesCheck(src, spans);
  const ns = parallelFrom(records, (r) => decodeLine(src, spans, r));
  let same = toI32(codes.length) === records;
  let failed = "";
  let sum: i64 = 0;
  let serialSum: i64 = 0;
  for (let r: i32 = 0; r < records; r++) {
    const want = serialCode(src, spans[r * 2], spans[r * 2 + 1]);
    if (r < toI32(codes.length) && codes[r] !== want) {
      same = false;
    }
    if (want !== 0) {
      failed = failed + ` ${r}:${want}`;
    }
    sum = sum + toI64(ns[r]);
    serialSum = serialSum + toI64(decodeLine(src, spans, r));
  }
  const last = src[spans[(records - 1) * 2] + spans[(records - 1) * 2 + 1] - 1];
  console.log(`${records} ${same}${failed}`);
  console.log(`${sum} ${sum === serialSum} ${last}`);
  // A CRLF line's span stops before its CR; a blank line has none.
  console.log(shown(jsonLineSpans(bytesOf(`{"a":1}\r\n\n{"a":}\n[2]`))));
  console.log(shown(jsonLinesCheck(bytesOf(`{"a":1}\r\n\n{"a":}\n[2]`), jsonLineSpans(bytesOf(`{"a":1}\r\n\n{"a":}\n[2]`)))));
  const none: u8[] = [];
  console.log(`${shown(jsonLineSpans(none))} ${shown(jsonLinesCheck(none, jsonLineSpans(none)))}`);
  console.log(shown(jsonLineSpans(bytesOf("[1]\n"))));
  console.log(shown(jsonLineSpans(bytesOf("\r\n\n  \n"))));
  console.log(shown(jsonLineSpans(bytesOf("1\r2\r"))));
  // An odd span list's last half pair is no record; a span outside the bytes
  // answers JSON_TOK_ERR_WINDOW.
  console.log(shown(jsonLinesCheck(bytesOf("[1]"), [0, 3, 1])));
  console.log(shown(jsonLinesCheck(bytesOf("[1]"), [2, 5])));
  // Each record is held to the default JsonLimits: 128 levels pass and 129
  // answer JSON_TOK_ERR_DEPTH, 256 digits pass and 257 answer
  // JSON_TOK_ERR_NUMBER_LIMIT.
  const deep: string = `${times("[", 128)}${times("]", 128)}\n${times("[", 129)}${times("]", 129)}`;
  const long: string = `\n${times("1", 256)}\n${times("1", 257)}`;
  const limited: u8[] = bytesOf(`${deep}${long}`);
  console.log(shown(jsonLinesCheck(limited, jsonLineSpans(limited))));
  return 0;
};
