// `nish/json-schema` (std/json-schema.ts): each keyword's error and what
// `compile` refuses (units.ts), every bound (limits.ts), and the
// JSON-Schema-Test-Suite's draft 2020-12 groups with its format corpus
// (tests/json-schema-suite) through the validator (suite.ts).
import { Suite } from "nish/testing";
import { jsuLimits } from "./limits";
import { jsuFormats, jsuSuite } from "./suite";
import { jsuUnits } from "./units";

export const main = (): number => {
  const t = new Suite("std/json-schema");
  jsuUnits(t);
  jsuLimits(t);
  jsuSuite(t);
  jsuFormats(t);
  return t.done();
};
