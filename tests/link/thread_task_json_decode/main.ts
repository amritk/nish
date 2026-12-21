// A task may decode bytes the spawner holds into an object it builds: each
// task builds a `JsonDecoder` over its own record and `jsonDecode`s it into a
// `Point`. Only the tokenizer's `src` field is the spawner's; a decode into a
// class of number fields calls only the decoder's own methods
// (`decodesNumbers` in src/analysis/attributes.ts), which write nowhere under it
// (`ownWrites`). Before, a decode was taken to write anything it was handed,
// and this was refused. The answers are the serial calls', and the third
// record is malformed, so the failing path runs too.
import { scope } from "nish/threads";
import { JsonLimits } from "nish/json-tokenizer";
import { JsonDecoder, jsonDecode } from "nish/json-typed";

class Point {
  x: i32 = 0;
  y: i32 = 0;
}

const work = (src: u8[]): i64 => {
  const d = new JsonDecoder(src, 0, toI32(src.length), new JsonLimits());
  const pt = new Point();
  const rc = jsonDecode(d, pt);
  return toI64(pt.x) * 1000 + toI64(pt.y) * 10 + toI64(rc === 0 ? 0 : 1);
};

const bytes = (s: string): u8[] => {
  const b: u8[] = [];
  for (let j = 0; j < s.length; j++) {
    b.push(toU8(s.charCodeAt(j)));
  }
  return b;
};

export const main = (): i32 => {
  const a = bytes(`{"x":1,"y":2}`);
  const b = bytes(`{"y":4,"x":3}`);
  const c = bytes(`{"x":[5],"y":6}`);
  const out: i64[] = [0, 0, 0];
  {
    using s = scope();
    s.spawn(work, a, out, 0);
    s.spawn(work, b, out, 1);
    s.spawn(work, c, out, 2);
  }
  const same = out[0] === work(a) && out[1] === work(b) && out[2] === work(c);
  console.log(`${out[0]} ${out[1]} ${out[2]} ${same} ${a[0]}`);
  return 0;
};
