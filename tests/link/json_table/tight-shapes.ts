// The constraints `More` leaves out, on fields that may be `null` and on maps
// too, and the lists and maps that may be `null` themselves.
import { JsonNumber } from "nish/json-typed";
import { Inner, SoftInner, Tone } from "./shapes";

/** Its two-word slots come first and it has no boolean, as in `More`. */
export class Tight {
  static readonly json = {
    optional: [
      "code",
      "mail",
      "role",
      "kind",
      "rate",
      "num",
      "level",
      "step",
      "tags",
      "many",
      "ins",
      "tones",
      "maybe",
      "flags",
      "rates",
    ],
    constraints: {
      code: { pattern: "^[A-Z]{2}[0-9]+$" },
      mail: { format: "email" },
      role: { enum: ["admin", "member"] },
      kind: { const: "user" },
      rate: { exclusiveMinimum: 0, exclusiveMaximum: 10, multipleOf: 0.25 },
      level: { enum: [1, 2, 3] },
      step: { multipleOf: 5 },
      tags: { maxItems: 2 },
      many: { minItems: 1, maxItems: 2 },
      maybe: { minProperties: 1 },
      flags: { maxProperties: 2 },
    },
  };
  code: string = "AB1";
  mail: string | null = null;
  role: string = "admin";
  kind: string = "user";
  rate: f64 = 0.5;
  num: JsonNumber | null = null;
  level: i32 = 1;
  step: i32 = 5;
  tags: string[] = [];
  many: i32[] | null = null;
  ins: Inner[] | null = null;
  tones: Tone[] | null = null;
  maybe: Map<string, i32> | null = null;
  flags: Map<string, boolean> = new Map<string, boolean>();
  rates: Map<string, f64> = new Map<string, f64>();
}

/** `Tight` under `coerce`. */
export class TightSoft {
  static readonly json = {
    coerce: true,
    constraints: {
      code: { pattern: "^[A-Z]{2}[0-9]+$" },
      mail: { format: "email" },
      role: { enum: ["admin", "member"] },
      kind: { const: "user" },
      rate: { exclusiveMinimum: 0, exclusiveMaximum: 10, multipleOf: 0.25 },
      level: { enum: [1, 2, 3] },
      step: { multipleOf: 5 },
      tags: { maxItems: 2 },
      many: { minItems: 1, maxItems: 2 },
      maybe: { minProperties: 1 },
      flags: { maxProperties: 2 },
    },
  };
  code: string = "AB1";
  mail: string | null = null;
  role: string = "admin";
  kind: string = "user";
  rate: f64 = 0.5;
  num: JsonNumber | null = null;
  level: i32 = 1;
  step: i32 = 5;
  tags: string[] = [];
  many: i32[] | null = null;
  ins: SoftInner[] | null = null;
  tones: Tone[] | null = null;
  maybe: Map<string, i32> | null = null;
  flags: Map<string, boolean> = new Map<string, boolean>();
  rates: Map<string, f64> = new Map<string, f64>();
}
