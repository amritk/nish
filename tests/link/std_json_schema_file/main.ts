// `nish/json-schema-file` over a tree of schema files; the cases are in
// cases.ts, which `std_json_schema_file_f64` runs under `--number-mode f64`.
import { Suite } from "nish/testing";
import { jsfCases } from "./cases";

export const main = (): i32 => {
  const t: Suite = new Suite("std/json-schema-file");
  jsfCases(t);
  return t.done();
};
