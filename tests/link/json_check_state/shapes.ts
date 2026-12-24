// The classes the case decodes: rows with two patterns, and numbers whose
// `multipleOf` divides in decimal.
import { JsonNumber } from "nish/json-typed";

/** Two patterns, so a decoder holds more than one. */
export class Coded {
  static readonly json = {
    optional: ["zip"],
    constraints: { code: { pattern: "^[A-Z]{2}[0-9]+$" }, zip: { pattern: "^[0-9]{5}$" } },
  };
  code: string = "";
  zip: string = "";
}

export class CodedRows {
  rows: Coded[] = [];
}

/** `Coded`'s first pattern under `coerce`: a string that breaks it takes the default. */
export class CoercedCode {
  static readonly json = {
    coerce: true,
    optional: ["code"],
    constraints: { code: { pattern: "^[A-Z]{2}[0-9]+$" } },
  };
  code: string = "ZZ0";
}

export class CoercedRows {
  static readonly json = { coerce: true };
  rows: CoercedCode[] = [];
}

/** A `JsonNumber` divided on its text. */
export class Exact {
  static readonly json = { constraints: { n: { multipleOf: 1 } } };
  n: JsonNumber;

  constructor() {
    this.n = new JsonNumber();
  }
}

/** An `f64` divided on its text. */
export class Float {
  static readonly json = { constraints: { n: { multipleOf: 0.5 } } };
  n: f64 = 0;
}

export class ExactRows {
  rows: Exact[] = [];
}

export class FloatRows {
  rows: Float[] = [];
}

/** `Float` under `coerce`: a number past the budget takes the default. */
export class CoercedFloat {
  static readonly json = { coerce: true, optional: ["n"], constraints: { n: { multipleOf: 0.5 } } };
  n: f64 = 7;
}

export class CoercedFloatRows {
  static readonly json = { coerce: true };
  rows: CoercedFloat[] = [];
}
