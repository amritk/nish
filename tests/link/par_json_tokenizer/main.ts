// A parallel body may tokenize its own slice of bytes its caller holds: each
// element builds a `JsonTokenizer` over one 16-byte record and steps it to
// the end. The tokenizer keeps the caller's bytes in `src` and writes only
// what its constructor allocated (its nesting stack and counters): its
// constructor's `this.reset(src, off, len)` is read through the method's own
// stores (`methodKeeps` in src/analysis/attributes.ts), so only `src` is the caller's,
// and `next` writes nowhere under it (`ownWrites`). Before, the `reset` call
// made the tokenizer hold anything, and this was refused. Every 50th record
// is malformed, so the failing path runs too. The checksum is the serial
// loop's, and the caller's bytes read the same after `churn()` reuses the
// freed memory.
import { parallelFrom } from "nish/threads";
import { JSON_TOK_END, JsonLimits, JsonTokenizer } from "nish/json-tokenizer";

const CHUNK: i32 = 16;

const count = (src: u8[], p: i32): i64 => {
  const t = new JsonTokenizer(src, p * CHUNK, CHUNK, new JsonLimits());
  let n: i64 = 0;
  let kinds: i64 = 0;
  let k = t.next();
  while (k !== JSON_TOK_END && t.failed === 0) {
    n = n + 1;
    kinds = kinds + toI64(k);
    k = t.next();
  }
  return n * 1000 + kinds * 10 + toI64(t.failed === 0 ? 0 : 1);
};

const churn = (): i32 => {
  const kept: string[] = [];
  let t = 0;
  for (let i = 0; i < 6000; i++) {
    const s = `kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk${i}`;
    kept.push(s);
    t = t + s.length;
  }
  return t + kept.length - 6000;
};

export const main = (): i32 => {
  const src: u8[] = [];
  for (let i = 0; i < 1000; i++) {
    let rec = i % 50 === 7 ? `{"x":,"y":}` : `{"x":${i % 10},"y":[${i % 7}]}`;
    while (rec.length < 15) {
      rec = rec + " ";
    }
    rec = rec + "\n";
    for (let j = 0; j < rec.length; j++) {
      src.push(toU8(rec.charCodeAt(j)));
    }
  }
  const got = parallelFrom(1000, (p) => count(src, p));
  churn();
  let sum: i64 = 0;
  let serial: i64 = 0;
  for (let i: i32 = 0; i < 1000; i++) {
    sum = sum + got[i];
    serial = serial + count(src, i);
  }
  console.log(`${got[0]} ${got[7]} ${sum} ${sum === serial} ${src[15]}`);
  return 0;
};
