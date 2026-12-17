# JSON Lines

`nish/json-lines` reads NDJSON (JSON Lines): a buffer holding one JSON value
per line, the shape of a log file, a data export or a streamed API answer.
`jsonLineSpans` finds where each record is, and `jsonLinesCheck` checks every
record on as many threads as the machine has. It is written in Nish and
imported like any other library module
([`export` and `import`](../../reference/language/declarations.md#export-and-import)).

## Finding and checking the records

`jsonLineSpans(src)` reads the buffer once and answers two numbers for each
record, its offset and its length: record `r` is the bytes from
`spans[2 * r]`, `spans[2 * r + 1]` long. A line ends at a newline (`\n`). A
carriage return just before it is not part of the record, so Windows line
endings read the same; a line holding only spaces, tabs or carriage returns is
skipped and has no span; and a last line with no newline after it is a record
like any other.

`jsonLinesCheck(src, spans)` answers one code per record: `0` for a
well-formed JSON value, or the negative `JSON_TOK_ERR_*` code
[`nish/json-tokenizer`](standard-library.md#nishjson-tokenizer) gives it. Each
record is checked on its own under the default `JsonLimits` (128 levels of
nesting, 256 bytes of number, 1 MiB of string), so a malformed record answers
its code and the others are checked as before. The answer is the same at any
thread count, and on `wasm32`, which runs the work serially.

The examples on this page build with
[`--allow-panics`](cli.md#asking-what-a-program-can-do): `jsonLinesCheck`
and `parallelFrom` run on [`nish/threads`](threads.md), which keeps panic
sites no proof removes yet. A program that calls only `jsonLineSpans` builds
without the flag, under `--deny-panics` too.

<!-- allow-panics: calls `std/threads.ts` code that keeps panic sites no proof removes yet -->
<!-- nish:ok --allow-panics -->
```ts
import { jsonLineSpans, jsonLinesCheck } from "nish/json-lines";
import { JSON_TOK_ERR_SYNTAX } from "nish/json-tokenizer";

const shown = (xs: i32[]): string => {
  const parts: string[] = [];
  for (let i: i32 = 0; i < xs.length; i++) {
    parts.push(`${xs[i]}`);
  }
  return parts.join(",");
};

export const main = (): i32 => {
  const text: string = '{"a":1}\r\n\n{"a":}\n[2]';
  const src: u8[] = [];
  for (let i: i32 = 0; i < toI32(text.length); i++) {
    src.push(toU8(text.charCodeAt(i)));
  }
  const spans: i32[] = jsonLineSpans(src);
  console.log(shown(spans)); // 0,7,10,6,17,3
  const codes: i32[] = jsonLinesCheck(src, spans);
  console.log(shown(codes)); // 0,-1,0
  console.log(`${codes.length > 1 && codes[1] === JSON_TOK_ERR_SYNTAX}`); // true
  return 0;
};
```

Neither call copies a record: a span is a window of `src`, and the tokenizer
or decoder you hand it reads the bytes in place. `jsonLineSpans` allocates
its answer, two `i32`s a record, and `jsonLinesCheck` one `i32` a record.

## Decoding the records in parallel

`jsonLinesCheck` says which records are JSON. To read each one into a class,
write the `parallelFrom` yourself, over the record count, with a top-level
function that builds a `JsonDecoder` over one record's span
([`nish/json-typed`](standard-library.md#nishjson-typed)) and answers a
number. The module has no map that takes your decode function as an
argument: a `parallelFrom` body may not call a function its enclosing
function was handed (NL2587), so the function is named at the call instead.

<!-- allow-panics: calls `std/threads.ts` code that keeps panic sites no proof removes yet -->
<!-- nish:ok --allow-panics -->
```ts
import { jsonLineSpans } from "nish/json-lines";
import { JsonLimits } from "nish/json-tokenizer";
import { JsonDecoder, jsonDecode } from "nish/json-typed";
import { parallelFrom } from "nish/threads";

class Order {
  id: i32 = 0;
  qty: i32 = 0;
}

// The quantity of record `r`, or -1 when it is not an order.
const qtyAt = (src: u8[], spans: i32[], r: i32): i32 => {
  if (r < 0 || r >= 67108864) {
    return -1;
  }
  const j: i32 = r * 2;
  if (j + 1 >= spans.length) {
    return -1;
  }
  const d = new JsonDecoder(src, spans[j], spans[j + 1], new JsonLimits());
  const o = new Order();
  return jsonDecode(d, o) === 0 ? o.qty : -1;
};

export const main = (): i32 => {
  const lines: string[] = [];
  for (let i: i32 = 0; i < 1000; i++) {
    lines.push(i % 100 === 7 ? `{"id":${i},"qty":"x"}` : `{"id":${i},"qty":${i % 5}}`);
  }
  const text: string = lines.join("\n");
  const src: u8[] = [];
  for (let i: i32 = 0; i < toI32(text.length); i++) {
    src.push(toU8(text.charCodeAt(i)));
  }
  const spans: i32[] = jsonLineSpans(src);
  const qty: i32[] = parallelFrom(toI32(spans.length) / 2, (r) => qtyAt(src, spans, r));
  let bad: i32 = 0;
  let empty: i32 = 0;
  for (let r: i32 = 0; r < qty.length; r++) {
    if (qty[r] < 0) {
      bad = bad + 1;
    } else if (qty[r] === 0) {
      empty = empty + 1;
    }
  }
  console.log(`${qty.length} records, ${bad} bad, ${empty} empty`); // 1000 records, 10 bad, 200 empty
  return 0;
};
```

- **The body reads the caller's bytes and writes nothing of theirs.** Each
  element builds its own decoder and `Order`, so the checker can prove the
  elements independent; a decode into a class of number fields is one it
  proves. The [Threads](threads.md) page has the rules a body follows.
- **One record's failure stays its own.** A record that is not JSON, or not
  an `Order`, answers `-1` here and the others decode as before.
- **The work is split by cost.** A short buffer is just a loop, and a long
  one is cut into pieces the threads take as they finish, as for any
  `parallelFrom`.
