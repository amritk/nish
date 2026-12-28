// `std_json_schema` again, compiled with `--number-mode f64`: the module spells
// every width it uses, so a program in either mode gets the same answers. The
// JSON-Schema-Test-Suite stays with the i32 program.
import { Suite } from "nish/testing";
import { jsuDialects } from "../std_json_schema/dialects";
import { jsuLimits } from "../std_json_schema/limits";
import { jsuResources } from "../std_json_schema/resources";
import { jsuUnits } from "../std_json_schema/units";

export const main = (): i32 => {
  const t = new Suite("std/json-schema");
  jsuUnits(t);
  jsuDialects(t);
  jsuLimits(t);
  jsuResources(t);
  return t.done();
};
