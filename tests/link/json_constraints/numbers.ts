// The number keywords: integer bounds as `icmp`s, `multipleOf` as a remainder,
// `f64` bounds as the negated ordered pass test, and a `JsonNumber` compared
// on its text.
import { JsonNumber } from "nish/json-typed";

/** Each bound keyword on each integer type. */
export class Ints {
  static readonly json = {
    optional: ["a", "b", "c", "d", "m"],
    constraints: {
      a: { minimum: -5, maximum: 5 },
      b: { exclusiveMinimum: 1, exclusiveMaximum: 4000000000 },
      c: { minimum: -9000000000, exclusiveMaximum: 9000000000 },
      d: { maximum: 9000000000000000000 },
      m: { multipleOf: 3 },
    },
  };
  a: i32 = 0;
  b: u32 = 2;
  c: i64 = 0;
  d: u64 = 0;
  m: i32 = 0;
}

/** An `f64` field's bounds: `NaN` fails each, as the golden's `fcmp` shows. */
export class Floats {
  static readonly json = {
    optional: ["x", "y", "z"],
    constraints: {
      x: { minimum: 0.5, maximum: 1.5 },
      y: { exclusiveMinimum: -1, exclusiveMaximum: 1 },
      z: { multipleOf: 0.25 },
    },
  };
  x: f64 = 1;
  y: f64 = 0;
  z: f64 = 0;
}

/** A `JsonNumber` compared exactly on its text, past any `f64`'s reach. */
export class Big {
  static readonly json = {
    constraints: { n: { minimum: 0, maximum: 100000000000000000000000, multipleOf: 0.1 } },
  };
  n: JsonNumber;

  constructor() {
    this.n = new JsonNumber();
  }
}
