// `nish/json-schema` (std/json-schema.ts): each keyword's error and what
// `compile` refuses (units.ts), what tells the drafts apart and the translation
// of patterns (dialects.ts), every bound (limits.ts), the documents a schema
// refers to (resources.ts), and the JSON-Schema-Test-Suite's groups for all five
// drafts with its format corpus (tests/json-schema-suite) through the validator
// (suite.ts).
import { Suite } from "nish/testing";
import { jsuDialects } from "./dialects";
import { jsuLimits } from "./limits";
import { jsuResources } from "./resources";
import { jsuFormats, jsuSuite } from "./suite";
import { jsuUnits } from "./units";

export const main = (): number => {
  const t = new Suite("std/json-schema");
  jsuUnits(t);
  jsuDialects(t);
  jsuLimits(t);
  jsuResources(t);
  jsuSuite(t);
  jsuFormats(t);
  return t.done();
};
