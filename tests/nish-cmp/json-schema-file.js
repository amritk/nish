// `nish/json-schema-file` is new (WP69 S3), and with it the external references of
// nish/json-schema: `missing`, `addResource` and what the module keeps for them.
const changelog = "nish/json-schema-file"

const refusals = (programs, why) => programs.map((program) => ({ program, file: "exit", changelog, why }))

export const declared = [
  ...refusals(
    [
      "bench/std-json-schema-file.ts",
      "tests/link/std_json_schema_file/main.ts",
      "tests/link/std_json_schema_file_caps/main.ts",
      "tests/link/std_json_schema_file_f64/main.ts",
    ],
    "a program new in this change: it imports nish/json-schema-file, which the reference's standard library does not have"
  ),
  ...refusals(
    [
      "tests/link/std_json_schema/main.ts",
      "tests/link/std_json_schema_ajv/main.ts",
      "tests/link/std_json_schema_caps/main.ts",
      "tests/link/std_json_schema_f64/main.ts",
    ],
    "the program calls `SchemaCompiler.missing`, which the reference's nish/json-schema does not have, so only the candidate compiles it"
  ),
  ...["json-schema.ll", "std-json-schema.h", "std-json-schema.ll"].map((file) => ({
    program: "bench/std-json-schema.ts",
    file,
    changelog,
    why: "external references give nish/json-schema the `JsonSchemaResources` and `JsonSchemaLead` structs, and its tables, builder and compiler the fields that hold them",
  })),
]
