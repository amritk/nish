// A parallel body may decode its own slice of bytes its caller holds into an
// object it builds: each element builds a `JsonDecoder` over one 16-byte
// record and `jsonDecode`s it into a `Point`. The decoder holds a tokenizer
// that keeps the caller's bytes in `src`; everything else in both is what
// their constructors allocated. A decode into a class of number fields calls
// only the decoder's own methods on it (`decodesNumbers` in
// src/analysis/attributes.ts), and those write nowhere under `src` (`ownWrites`).
// Before, a decode was taken to write anything it was handed, and this was
// refused. Every 40th record is malformed, so the failing path runs too. The
// checksum is the serial loop's, and the caller's bytes read the same after
// `churn()` reuses the freed memory.
import { parallelFrom } from "nish/threads";
import { JsonLimits } from "nish/json-tokenizer";
import { JsonDecoder, jsonDecode } from "nish/json-typed";

class Point {
  x: i32 = 0;
  y: i32 = 0;
}

const CHUNK: i32 = 16;

const decodeAt = (src: u8[], p: i32): i64 => {
  const d = new JsonDecoder(src, p * CHUNK, CHUNK - 1, new JsonLimits());
  const pt = new Point();
  const rc = jsonDecode(d, pt);
  return toI64(pt.x) * 1000 + toI64(pt.y) * 10 + toI64(rc === 0 ? 0 : 1);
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
    let rec = i % 40 === 9 ? `{"x":"a","y":1}` : `{"x":${i % 10},"y":${i % 7}}`;
    while (rec.length < 15) {
      rec = rec + " ";
    }
    rec = rec + "\n";
    for (let j = 0; j < rec.length; j++) {
      src.push(toU8(rec.charCodeAt(j)));
    }
  }
  const got = parallelFrom(1000, (p) => decodeAt(src, p));
  churn();
  let sum: i64 = 0;
  let serial: i64 = 0;
  for (let i: i32 = 0; i < 1000; i++) {
    sum = sum + got[i];
    serial = serial + decodeAt(src, i);
  }
  console.log(`${got[3]} ${got[9]} ${sum} ${sum === serial} ${src[15]}`);
  return 0;
};
