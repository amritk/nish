// `coerce: true` against strict typed JSON, over bodies a seeded generator
// writes. Two twin classes with the same fields, `S` strict and `C` coerce,
// read each body.
//
// The differential: every body `S` accepts, `C` reads the same way, with no
// stop, no reason and no repair, and the two encode to the same text. The one
// exception is a number past f64's range for `f`: strict reads it as an
// infinity, and coerce gives `f` its default and logs the RANGE repair.
//
// The fuzz: whatever the body (a wrong type, a null, a missing, repeated or
// unknown key, a truncation, a stray or flipped byte, nesting past the depth
// limit, a long string), `C` answers OK, and the text `C` then encodes to is
// a body `S` accepts. The generator is xorshift32 from a fixed seed, so a
// failure names the body's index and replays.
import { JsonWriter } from "nish/json";
import { JsonLimits } from "nish/json-tokenizer";
import {
  JSON_DECODE_OK,
  JSON_DECODE_RANGE,
  JSON_REPAIR_DEFAULTED,
  JsonCoerceDecoder,
  JsonDecoder,
  JsonNumber,
  jsonDecode,
  jsonDecodeCoerce,
  jsonEncode,
} from "nish/json-typed";
import { Suite } from "nish/testing";

/** The strict nested class. */
export class SInner {
  n: i32 = 7;
  s: string = "s";
}

/** Every kind of field the two classes share, strict. */
export class S {
  i: i32 = -1;
  w: i64 = 1;
  u: u64 = 9;
  f: f64 = 0.5;
  b: boolean = false;
  s: string = "none";
  tags: string[];
  inner: SInner;
  note: string | null;
  m: Map<string, i32>;
  num: JsonNumber;

  constructor() {
    this.tags = [];
    this.inner = new SInner();
    this.note = null;
    this.m = new Map<string, i32>();
    this.num = new JsonNumber();
  }
}

/** `SInner` under `coerce`. */
export class CInner {
  static readonly json = { coerce: true };
  n: i32 = 7;
  s: string = "s";
}

/** `S` under `coerce`, field for field. */
export class C {
  static readonly json = { coerce: true };
  i: i32 = -1;
  w: i64 = 1;
  u: u64 = 9;
  f: f64 = 0.5;
  b: boolean = false;
  s: string = "none";
  tags: string[];
  inner: CInner;
  note: string | null;
  m: Map<string, i32>;
  num: JsonNumber;

  constructor() {
    this.tags = [];
    this.inner = new CInner();
    this.note = null;
    this.m = new Map<string, i32>();
    this.num = new JsonNumber();
  }
}

/** xorshift32: a fixed seed gives the same bodies on every target. */
export class Rng {
  x: u32 = 0;

  constructor(seed: u32) {
    this.x = seed;
  }

  /**
   * The next draw, below `n`.
   *
   * @param n - the bound, at least 1.
   * @returns A value in `0 .. n)`.
   */
  below(n: i32): i32 {
    let x = this.x;
    x = x ^ (x << 13);
    x = x ^ (x >> 17);
    x = x ^ (x << 5);
    this.x = x;
    return n > 0 ? toI32(x % toU32(n)) : 0;
  }
}

const bytes = (s: string): u8[] => {
  const out = new Array<u8>(toI32(s.length));
  for (let i: i32 = 0; i < toI32(out.length) && i < toI32(s.length); i += 1) {
    out[i] = toU8(s.charCodeAt(i));
  }
  return out;
};

/** `src` with `del` bytes at `at` replaced by `ins`. */
const splice = (src: u8[], at: i32, del: i32, ins: u8[]): u8[] => {
  const n: i32 = toI32(src.length);
  const a: i32 = at < 0 ? 0 : at > n ? n : at;
  const e: i32 = a + del > n ? n : a + del;
  const out: u8[] = [];
  for (let i: i32 = 0; i < a; i += 1) {
    out.push(src[i]);
  }
  for (let i: i32 = 0; i < toI32(ins.length); i += 1) {
    out.push(ins[i]);
  }
  for (let i: i32 = e; i < n; i += 1) {
    out.push(src[i]);
  }
  return out;
};

/** The values and bytes the generator draws from. */
export class Pools {
  keys: string[] = [];
  /** Values `S` accepts for each key, in `keys` order, at the type's edges where it has them. */
  good: string[][] = [];
  /** Values of the wrong type or past a range, for any key. */
  bad: string[] = [];
  /** Bytes a splice drops in: structure, a key, a lone quote or escape. */
  stray: string[] = [];

  constructor() {
    this.keys = ["i", "w", "u", "f", "b", "s", "tags", "inner", "note", "m", "num"];
    this.good = [
      ["0", "-2147483648", "2147483647", "42", "-7"],
      ["9223372036854775807", "-9223372036854775808", "0", "123"],
      ["18446744073709551615", "0", "7"],
      ["0", "-0", "1.5", "1e300", "-2.5e-300", "5e-324", "1.7976931348623157e308", "3", "1e999", "-1e999"],
      ["true", "false"],
      [`""`, `"abc"`, `"a\\"b\\\\c\\n\\t"`, `"\\u00e9\\ud83d\\ude00"`, `"\\u0000"`],
      ["[]", `["x"]`, `["a","b","c"]`],
      [`{"n":1,"s":"b"}`, `{"s":"q","n":-3}`],
      ["null", `"n"`],
      ["{}", `{"a":1,"b":2}`],
      ["0", "-1.5e10", "123456789012345678901234567890", "1e999"],
    ];
    this.bad = [
      `"x"`, "null", "true", "false", "[]", "{}", "1.5", "-1", "1e999", "-1e999", `"12"`,
      "18446744073709551616", "-9223372036854775809", "2147483648", `"true"`, "1", "1e2",
      `[1,"a",null]`, `{"n":"3","s":1,"zz":2}`, `{"a":"x","b":1.5}`, `"\\ud800"`,
    ];
    this.stray = ["[", "]", "{", "}", ",", ":", `"`, `"k":`, "null", "-", "\\", " "];
  }
}

/** A body: every key once, in a random order, each from `good`. */
const clean = (p: Pools, r: Rng, long: string): string => {
  const order: i32[] = [];
  for (let i: i32 = 0; i < toI32(p.keys.length); i += 1) {
    order.push(i);
  }
  for (let i: i32 = toI32(order.length) - 1; i > 0; i -= 1) {
    const j: i32 = r.below(i + 1);
    const k: i32 = order[i];
    order[i] = order[j];
    order[j] = k;
  }
  const parts: string[] = [];
  for (let i: i32 = 0; i < toI32(order.length); i += 1) {
    const k: i32 = order[i];
    const vals: string[] = p.good[k];
    let v: string = vals[r.below(toI32(vals.length))];
    if (k === 5 && r.below(16) === 0) {
      v = long;
    }
    parts.push(`"${p.keys[k]}":${v}`);
  }
  return "{" + parts.join(",") + "}";
};

/** A body with wrong values, missing, repeated and unknown keys. */
const messy = (p: Pools, r: Rng, long: string): string => {
  const parts: string[] = [];
  for (let k: i32 = 0; k < toI32(p.keys.length); k += 1) {
    const roll: i32 = r.below(10);
    if (roll === 0) {
      continue;
    }
    const times: i32 = roll === 1 ? 2 : 1;
    for (let t: i32 = 0; t < times; t += 1) {
      const vals: string[] = p.good[k];
      let v: string = r.below(3) === 0 ? p.bad[r.below(toI32(p.bad.length))] : vals[r.below(toI32(vals.length))];
      if (r.below(24) === 0) {
        v = long;
      }
      parts.push(`"${p.keys[k]}":${v}`);
    }
    if (r.below(8) === 0) {
      parts.push(`"zz${k}":${p.bad[r.below(toI32(p.bad.length))]}`);
    }
  }
  return "{" + parts.join(",") + "}";
};

/** One byte-level change: a truncation, a stray token, a cut, a flipped byte or deep nesting. */
const mutate = (p: Pools, r: Rng, src: u8[]): u8[] => {
  const n: i32 = toI32(src.length);
  const at: i32 = r.below(n + 1);
  const how: i32 = r.below(5);
  if (how === 0) {
    return splice(src, at, n, []);
  }
  if (how === 1) {
    return splice(src, at, 0, bytes(p.stray[r.below(toI32(p.stray.length))]));
  }
  if (how === 2) {
    return splice(src, at, 1 + r.below(8), []);
  }
  if (how === 3) {
    const flip: u8[] = [toU8(r.below(256))];
    return splice(src, at, 1, flip);
  }
  const deep: u8[] = [];
  for (let i: i32 = 0; i < 300; i += 1) {
    deep.push(toU8(91));
  }
  return splice(src, at, 0, deep);
};

export const main = (): i32 => {
  const t = new Suite("json_coerce_differential");
  const seed: u32 = 0x5eed1234;
  const r = new Rng(seed);
  const p = new Pools();
  const longParts: string[] = [];
  for (let i: i32 = 0; i < 70000; i += 1) {
    longParts.push("a");
  }
  const long: string = `"` + longParts.join("") + `"`;
  const out = new Array<u8>(1 << 19);

  const rounds: i32 = 3000;
  let accepted: i32 = 0;
  let infinite: i32 = 0;
  let mutated: i32 = 0;
  let firstDiff = "";
  let firstFuzz = "";
  for (let i: i32 = 0; i < rounds; i += 1) {
    const kind: i32 = r.below(3);
    let src: u8[] = bytes(kind === 0 ? clean(p, r, long) : messy(p, r, long));
    if (kind === 2) {
      src = mutate(p, r, src);
      mutated += 1;
    }
    const where = `body ${i} of seed ${seed}`;

    const s = new S();
    const sd = new JsonDecoder(src, 0, toI32(src.length), new JsonLimits());
    const sAnswer: i32 = jsonDecode(sd, s);

    const c = new C();
    const cd = new JsonCoerceDecoder(src, 0, toI32(src.length), new JsonLimits());
    const cAnswer: i32 = jsonDecodeCoerce(cd, c);

    // The fuzz: OK, and the encoded result is a body strict accepts.
    const w = new JsonWriter(out, 0);
    jsonEncode(w, c);
    let reread: i32 = -1;
    if (w.complete()) {
      reread = jsonDecode(new JsonDecoder(out, 0, w.end, new JsonLimits()), new S());
    }
    if (firstFuzz === "" && (cAnswer !== JSON_DECODE_OK || !w.complete() || reread !== JSON_DECODE_OK)) {
      firstFuzz = `${where}: coerce ${cAnswer}, encoded ${w.complete()}, reread ${reread}`;
    }

    // The differential, on the bodies strict accepts.
    if (sAnswer === JSON_DECODE_OK) {
      accepted += 1;
      const same: boolean = cAnswer === JSON_DECODE_OK && cd.stopped === JSON_DECODE_OK;
      if (s.f - s.f !== 0.0) {
        // Strict's infinity: coerce defaults `f`, the one repair, which is
        // also the reason.
        infinite += 1;
        const range: boolean = cd.repairCount === 1 && cd.reason === JSON_DECODE_RANGE &&
          cd.repairCode(0) === JSON_DECODE_RANGE && cd.repairAction(0) === JSON_REPAIR_DEFAULTED && c.f === 0.5;
        if (firstDiff === "" && !(same && range)) {
          firstDiff = `${where}: an infinite f gave ${cd.repairCount} repairs (code ${cd.repairCode(0)}, action ${cd.repairAction(0)}), f ${c.f}, reason ${cd.reason}, stopped ${cd.stopped}, answer ${cAnswer}`;
        }
      } else {
        const sw = new JsonWriter(new Array<u8>(1 << 19), 0);
        jsonEncode(sw, s);
        const sText: string = sw.complete() ? sw.text() : "strict did not encode";
        const cText: string = w.complete() ? w.text() : "coerce did not encode";
        if (firstDiff === "" && !(same && cd.reason === JSON_DECODE_OK && cd.repairCount === 0 && sText === cText)) {
          firstDiff = `${where}: reason ${cd.reason}, stopped ${cd.stopped}, ${cd.repairCount} repairs`;
          if (sText !== cText) {
            firstDiff = firstDiff + `, strict ${sText.slice(0, 200)} coerce ${cText.slice(0, 200)}`;
          }
        }
      }
    }
  }

  t.eqStr("fuzz: every body answers OK and re-encodes to a body strict accepts", firstFuzz, "");
  t.eqStr("differential: every body strict accepts decodes the same under coerce", firstDiff, "");
  // The draws reach every branch: enough bodies strict accepts, some with an
  // infinite `f`, and the rest mutated.
  t.ok("differential: strict accepts at least 600 bodies", accepted >= 600);
  t.ok("differential: at least 20 of them have an infinite f", infinite >= 20);
  t.ok("fuzz: at least 800 bodies are mutated", mutated >= 800);
  return t.done();
};
