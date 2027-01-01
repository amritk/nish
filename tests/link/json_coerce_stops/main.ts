// Under `coerce: true` a limit stops reading the way a syntax error does: the
// decode answers OK, `stopped` and `reason` name the limit's code, the fields
// read before it stand, and every field only a later byte could set holds its
// default. One case per `JsonLimits` limit, `maxMapKeys` and a syntax error,
// each body going on well past its stop. The tokenizer's read offset after the
// decode is checked against the stop: no byte past it was consumed, and the
// tokenizer's error is sticky. Last, a decode with more repairs than
// `JSON_REPAIR_LOG_CAP` keeps that many entries and counts the rest.
import {
  JSON_TOK_ERR_DEPTH,
  JSON_TOK_ERR_NUMBER_LIMIT,
  JSON_TOK_ERR_STRING_LIMIT,
  JSON_TOK_ERR_SYNTAX,
  JSON_TOK_ERR_TOTAL_LIMIT,
  JsonLimits,
} from "nish/json-tokenizer";
import {
  JSON_DECODE_MAP_LIMIT,
  JSON_DECODE_OK,
  JSON_DECODE_TYPE,
  JSON_REPAIR_CONVERTED,
  JSON_REPAIR_LOG_CAP,
  JsonCoerceDecoder,
  jsonDecodeCoerce,
} from "nish/json-typed";
import { Suite } from "nish/testing";

/** A nested coerce class, for the depth case. */
export class Inner {
  static readonly json = { coerce: true };
  n: i32 = 7;
}

/** One field per limit, then `z`, which every body sets after its stop. */
export class Stop {
  static readonly json = { coerce: true };
  a: i32 = 1;
  s: string = "d";
  b: i32 = 2;
  inner: Inner;
  m: Map<string, i32>;
  z: i32 = 9;

  constructor() {
    this.inner = new Inner();
    this.m = new Map<string, i32>();
  }
}

/** A list of strings, each element a repair when the body gives a number. */
export class Many {
  static readonly json = { coerce: true };
  tags: string[];

  constructor() {
    this.tags = [];
  }
}

const bytes = (s: string): u8[] => {
  const out = new Array<u8>(toI32(s.length));
  for (let i: i32 = 0; i < toI32(out.length) && i < toI32(s.length); i += 1) {
    out[i] = toU8(s.charCodeAt(i));
  }
  return out;
};

const limits = (depth: i32, str: i32, num: i32, total: i32): JsonLimits => {
  const l = new JsonLimits();
  l.maxDepth = depth;
  l.maxStringBytes = str;
  l.maxNumberBytes = num;
  l.maxTotalBytes = total;
  return l;
};

export const main = (): i32 => {
  const t = new Suite("json_coerce_stops");
  const big: i32 = 1048576;

  // Each body sets `a`, reaches its limit, then sets `z` and `s`.
  const names: string[] = ["depth", "string", "number", "total", "map keys", "syntax"];
  const bodies: string[] = [
    `{"a":5,"inner":{"x":[[[[1]]]]},"z":3,"s":"late"}`,
    `{"a":5,"s":"toolong","z":3}`,
    `{"a":5,"b":123456,"z":3,"s":"late"}`,
    `{"a":5,"b":6,"z":3,"s":"late","pad":"................................"}`,
    `{"a":5,"m":{"x":1,"y":2,"w":3},"z":3,"s":"late"}`,
    `{"a":5,"b":6 7,"z":3,"s":"late"}`,
  ];
  const lims: JsonLimits[] = [
    limits(3, big, 256, big),
    limits(16, 4, 256, big),
    limits(16, big, 4, big),
    limits(16, big, 256, 40),
    limits(16, big, 256, big),
    limits(16, big, 256, big),
  ];
  const codes: i32[] = [
    JSON_TOK_ERR_DEPTH,
    JSON_TOK_ERR_STRING_LIMIT,
    JSON_TOK_ERR_NUMBER_LIMIT,
    JSON_TOK_ERR_TOTAL_LIMIT,
    JSON_DECODE_MAP_LIMIT,
    JSON_TOK_ERR_SYNTAX,
  ];
  // What `a` holds after the stop: the total limit refuses the window before
  // any byte is read, so `a` takes its default there too.
  const wantA: i32[] = [5, 5, 5, 1, 5, 5];
  // Where each stop is: the depth limit's `[`, the long string's end in its
  // limit, the long number's byte past its limit, the window's limit, the
  // third map key, and the stray `7`.
  const wantAt: i32[] = [21, 16, 15, 40, 24, 13];
  for (let i: i32 = 0; i < toI32(bodies.length); i += 1) {
    const name: string = names[i];
    const text: string = bodies[i];
    const src = bytes(text);
    const c = new JsonCoerceDecoder(src, 0, toI32(src.length), lims[i]);
    c.d.maxMapKeys = 2;
    const out = new Stop();
    out.a = -1;
    out.z = -1;
    out.s = "preset";
    t.eqI32(name + ": answers OK", jsonDecodeCoerce(c, out), JSON_DECODE_OK);
    t.eqI32(name + ": stopped is the limit's code", c.stopped, codes[i]);
    t.eqI32(name + ": and is the reason", c.reason, codes[i]);
    t.eqI32(name + ": the field read before the stop stands, or defaults", out.a, wantA[i]);
    t.eqI32(name + ": a field only a later byte sets defaults", out.z, 9);
    t.eqStr(name + ": so does a later string", out.s, "d");
    // The `,"z"` after the stop was never consumed.
    const after: i32 = toI32(text.indexOf(`,"z"`));
    t.ok(name + ": the read offset is before the bytes past the stop", c.d.tok.tokEnd <= after);
    t.eqI32(name + ": errorAt is the stop", c.errorAt, wantAt[i]);
    if (codes[i] < 0 && codes[i] !== JSON_DECODE_MAP_LIMIT) {
      t.eqI32(name + ": the tokenizer's error is sticky", c.d.tok.next(), codes[i]);
    }
  }

  // Past the log's hard cap: every repair counted, JSON_REPAIR_LOG_CAP kept.
  const n: i32 = JSON_REPAIR_LOG_CAP + 10;
  const parts: string[] = [];
  for (let i: i32 = 0; i < n; i += 1) {
    parts.push("1");
  }
  const src = bytes(`{"tags":[` + parts.join(",") + `]}`);
  const c = new JsonCoerceDecoder(src, 0, toI32(src.length), new JsonLimits());
  c.maxRepairs = n;
  const many = new Many();
  t.eqI32("log cap: decodes", jsonDecodeCoerce(c, many), JSON_DECODE_OK);
  t.eqI32("log cap: every element converted", toI32(many.tags.length), n);
  t.eqI32("log cap: every repair counted", c.repairCount, n);
  t.eqI32("log cap: the last kept entry is the cap's", c.repairAction(JSON_REPAIR_LOG_CAP - 1), JSON_REPAIR_CONVERTED);
  t.eqI32("log cap: its code", c.repairCode(JSON_REPAIR_LOG_CAP - 1), JSON_DECODE_TYPE);
  t.eqI32("log cap: its offset", c.repairAt(JSON_REPAIR_LOG_CAP - 1), 9 + 2 * (JSON_REPAIR_LOG_CAP - 1));
  t.eqI32("log cap: the entry past the cap is not kept", c.repairAt(JSON_REPAIR_LOG_CAP), -1);
  t.eqI32("log cap: nor its action", c.repairAction(JSON_REPAIR_LOG_CAP), 0);

  return t.done();
};
