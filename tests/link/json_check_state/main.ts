// What a decoder keeps for its `constraints` between values
// (docs/security/json.md, JSON-25 and JSON-28).
//
// A `pattern` is compiled once per decoder: one that has read a single
// patterned row reads 500 more without allocating, where a compile allocates.
// The steps `multipleOf` takes in decimal are bounded over one input:
// `1e1000000` is nine bytes and a million steps, so sixteen fit in the default
// budget and a body of a thousand fails at the seventeenth.
import { wrappingSub } from "nish:unsafe";
import { JsonLimits } from "nish/json-tokenizer";
import { JsonCoerceDecoder, JsonDecoder, jsonDecode, jsonDecodeCoerce } from "nish/json-typed";
import {
  Coded,
  CodedRows,
  CoercedFloatRows,
  CoercedRows,
  ExactRows,
  FloatRows,
} from "./shapes";

const bytes = (s: string): u8[] => {
  const out = new Array<u8>(toI32(s.length));
  for (let i: i32 = 0; i < toI32(out.length) && i < toI32(s.length); i += 1) {
    out[i] = toU8(s.charCodeAt(i));
  }
  return out;
};

/** `{"rows":[row,row,…]}`, `count` of them. */
const body = (row: string, count: i32): u8[] => {
  const parts: string[] = [];
  for (let i: i32 = 0; i < count; i += 1) {
    parts.push(row);
  }
  return bytes(`{"rows":[${parts.join(",")}]}`);
};

/** `failedKeyword` means nothing until a decode fails. */
const state = (d: JsonDecoder): string =>
  d.failed === 0 ? "ok" : `${d.failed} ${d.errorAt} ${d.failedKeyword}`;

/** `jsonDecode` of the whole of `src`, as `d`'s next input. */
const decode = <T>(d: JsonDecoder, src: u8[], out: T): void => {
  d.reset(src, 0, toI32(src.length));
  jsonDecode(d, out);
};

/**
 * How far `jsonDecode` of `src` into `out` moves the arena. `Arena.used` is an
 * offset in one chunk, so only 0 is an amount: an `out` that already holds
 * `src`'s rows takes nothing to read them into.
 */
const cost = <T>(d: JsonDecoder, src: u8[], out: T): i64 => {
  d.reset(src, 0, toI32(src.length));
  const before = Arena.used();
  jsonDecode(d, out);
  const after = Arena.used();
  if (d.failed !== 0) {
    console.log(`unexpected: ${state(d)}`);
  }
  return wrappingSub(after, before);
};

const patterns = (): void => {
  const one = body(`{"code":"AB12","zip":"12345"}`, 1);
  const many = body(`{"code":"AB12","zip":"12345"}`, 500);
  const limits = new JsonLimits();
  const none = bytes("");

  // Filled by another decoder, so what `second` allocates is what it compiles.
  const row = new CodedRows();
  cost(new JsonDecoder(none, 0, 0, limits), one, row);
  const rows = new CodedRows();
  cost(new JsonDecoder(none, 0, 0, limits), many, rows);

  const second = new JsonDecoder(none, 0, 0, limits);
  console.log(`the first row compiles: ${cost(second, one, row) !== 0}`);
  console.log(`500 rows after it: ${cost(second, many, rows)}`);

  // Both patterns are still told apart, and still checked.
  const wrong = body(`{"code":"AB12","zip":"AB12"}`, 1);
  decode(second, wrong, new CodedRows());
  console.log(`the second pattern: ${state(second)}`);

  const coerced = new JsonCoerceDecoder(none, 0, 0, limits);
  const mixed = bytes(`{"rows":[{"code":"AB1"},{"code":"nope"},{"code":"CD2"}]}`);
  coerced.reset(mixed, 0, toI32(mixed.length));
  const out = new CoercedRows();
  jsonDecodeCoerce(coerced, out);
  const codes: string[] = [];
  for (const row of out.rows) {
    codes.push(row.code);
  }
  console.log(`coerced: ${codes.join(" ")}`);
};

/** Decodes one row into an object of its own, and answers whether it failed. */
const decodeOnce = (d: JsonDecoder, src: u8[]): i32 => {
  decode(d, src, new Coded());
  return d.failed;
};

/** Arena memory, written over whatever a pass gave back too early. */
const churn = (n: i32): i32 => {
  const xs: i32[] = [];
  for (let i: i32 = 0; i < n; i += 1) {
    xs.push(-1);
  }
  return toI32(xs.length);
};

/**
 * The first pass compiles the pattern and the decoder is older than the loop,
 * so no pass may give its memory back. Nothing else here outlives a pass: only
 * the decode keeps the compiler from reclaiming each one.
 */
const passes = (): void => {
  const good = bytes(`{"code":"AB12"}`);
  const bad = bytes(`{"code":"ab12"}`);
  const d = new JsonDecoder(good, 0, toI32(good.length), new JsonLimits());
  let taken: i32 = 0;
  let refused: i32 = 0;
  let filled: i32 = 0;
  for (let i: i32 = 0; i < 3; i += 1) {
    if (decodeOnce(d, good) === 0) {
      taken += 1;
    }
    filled += churn(4000);
    if (decodeOnce(d, bad) !== 0) {
      refused += 1;
    }
  }
  console.log(`a loop's passes share the pattern: ${taken} ${refused} ${filled}`);
};

/** The numbers a coercing decode of `rows` leaves, under `limits`. */
const coerced = (limits: JsonLimits, rows: string): string => {
  const src = bytes(`{"rows":[${rows}]}`);
  const d = new JsonCoerceDecoder(src, 0, toI32(src.length), limits);
  const out = new CoercedFloatRows();
  jsonDecodeCoerce(d, out);
  const ns: string[] = [];
  for (const row of out.rows) {
    ns.push(`${row.n}`);
  }
  return ns.join(" ");
};

const budget = (): void => {
  const limits = new JsonLimits();
  console.log(`default budget: ${limits.maxMultipleOfSteps}`);
  const none = bytes("");
  const d = new JsonDecoder(none, 0, 0, limits);

  // A row is 15 bytes and a comma, after the 9 of `{"rows":[`.
  const fits = body(`{"n":1e1000000}`, 16);
  const many = body(`{"n":1e1000000}`, 1000);
  decode(d, fits, new ExactRows());
  console.log(`16 of 1e1000000: ${state(d)}`);
  decode(d, many, new ExactRows());
  console.log(`1000 of 1e1000000: ${state(d)}`);
  // `reset` gives the whole budget back.
  decode(d, fits, new ExactRows());
  console.log(`16 again after a reset: ${state(d)}`);

  // A program's own budget, on an `f64`: `10` is three steps of a half.
  limits.maxMultipleOfSteps = 7;
  const small = new JsonDecoder(none, 0, 0, limits);
  const tens = body(`{"n":10}`, 3);
  decode(small, tens, new FloatRows());
  console.log(`3 tens in 7 steps: ${state(small)}`);
  // What needs no division spends nothing.
  const zeros = body(`{"n":0}`, 50);
  decode(small, zeros, new FloatRows());
  console.log(`50 zeros: ${state(small)}`);

  // Under `coerce` a value past the budget takes the default, 7, and the next
  // one is read: a billion is eleven steps of a half, and refusing it leaves
  // the seven for the ten.
  console.log(`coerced past the budget: ${coerced(limits, `{"n":10},{"n":10},{"n":10}`)}`);
  console.log(`a refused value spends nothing: ${coerced(limits, `{"n":1000000000},{"n":10}`)}`);
  // A number in quotes is checked as the number it is.
  console.log(`coerced from strings: ${coerced(limits, `{"n":"2.5"},{"n":"2.4"},{"n":"-3"}`)}`);

  // A check reads the number where it stands, and keeps nothing of it.
  const warm = new JsonDecoder(none, 0, 0, new JsonLimits());
  const halves = body(`{"n":2.5}`, 500);
  const read = new FloatRows();
  cost(warm, halves, read);
  console.log(`kept by 500 divisions: ${cost(warm, halves, read)}`);
};

export const main = (): i32 => {
  patterns();
  passes();
  budget();
  return 0;
};
