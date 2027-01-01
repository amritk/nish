// `nish/json-schema-http` is new (WP69 S4), and so is every program that imports it.
const changelog = "nish/json-schema-http"

export const declared = [
  "tests/link/std_json_schema_http/main.ts",
  "tests/link/std_json_schema_http_caps/main.ts",
  "tests/link/std_json_schema_http_f64/main.ts",
].map((program) => ({
  program,
  file: "exit",
  changelog,
  why: "a program new in this change: it imports nish/json-schema-http, which the reference's standard library does not have",
}))
