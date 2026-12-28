// `std_json_schema_file` again, compiled with `--number-mode f64`: the module
// spells every width it uses, so a program in either mode gets the same answers.
import { Suite } from "nish/testing";
import { jsfCases } from "../std_json_schema_file/cases";

export const main = (): i32 => {
  const t: Suite = new Suite("std/json-schema-file");
  jsfCases(t);
  return t.done();
};
