// `nish/json-schema` is a new module (WP69 S1), so its link program is one the
// reference compiler cannot build.
export const declared = [
  {
    program: "tests/link/std_json_schema/main.ts",
    file: "exit",
    changelog: "nish/json-schema validates draft 2020-12 schemas at run time",
    why: "the program imports nish/json-schema, which is new with this change, so the reference's standard library lacks it and the reference refuses the program",
  },
]
