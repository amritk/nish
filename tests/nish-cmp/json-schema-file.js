// `nish/json-schema-file` and the external references it loads are new (WP69 S3), and so
// are the programs over them, which the reference compiler cannot build. The bench of
// nish/json-schema is not new, but the module it compiles changed for those references.
const changelog = "nish/json-schema-file"

const newPrograms = [
  "bench/std-json-schema-file.ts",
  "tests/link/std_json_schema_caps/main.ts",
  "tests/link/std_json_schema_file/main.ts",
  "tests/link/std_json_schema_file_caps/main.ts",
  "tests/link/std_json_schema_file_f64/main.ts",
].map((program) => ({
  program,
  file: "exit",
  changelog,
  why: "a program new in this change: it imports nish/json-schema or nish/json-schema-file, which the reference's standard library does not have",
}))

const schemaTypes =
  "external references give nish/json-schema the `JsonSchemaResources` and `JsonSchemaLead` structs, and its tables, builder and compiler the fields that hold them"

export const declared = [
  ...newPrograms,
  ...["json-schema.ll", "std-json-schema.h", "std-json-schema.ll"].map((file) => ({
    program: "bench/std-json-schema.ts",
    file,
    changelog,
    why: schemaTypes,
  })),
]
