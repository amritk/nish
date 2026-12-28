// `nish/json-schema-file` and the external references it loads are new (WP69 S3), and so
// are the programs over them, which the reference compiler cannot build.
export const declared = [
  "bench/std-json-schema-file.ts",
  "tests/link/std_json_schema_caps/main.ts",
  "tests/link/std_json_schema_file/main.ts",
  "tests/link/std_json_schema_file_caps/main.ts",
  "tests/link/std_json_schema_file_f64/main.ts",
].map((program) => ({
  program,
  file: "exit",
  changelog: "nish/json-schema-file",
  why: "a program new in this change: it imports nish/json-schema or nish/json-schema-file, which the reference's standard library does not have",
}))
