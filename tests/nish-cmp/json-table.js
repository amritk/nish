/**
 * JSON views S3: `nish/json-typed` gains `jsonDecodeTable`, its coerce sibling
 * and the `JsonTableWriter` they write through. Every program that compiles the
 * module carries the new code, used or not, and no body it had before changes.
 */
const changelog = "Decode JSON straight into a table with jsonDecodeTable"

const MODULE =
  "the module's own IR gains the table writer, the two new decode calls and the coerce decoder's span readers, and every function it had keeps its body"
const HEADER =
  "the header names `JsonTableWriter`, which the program reaches through `JsonCoerceDecoder`'s span readers, so the structs after it move down"
const DECLARES =
  "the program imports `JsonCoerceDecoder`, whose span readers take a `JsonTableWriter`, so it declares that struct and its methods; no function body changes"
const CONSTANTS =
  "`nish/json-typed` now imports nish/bytes itself, so the module comes one place earlier in the program and the number in its constant tables' names is one less"

/** The programs a default run reports as refused by both for their sidecars: compared only under `--no-sidecars`. */
const BARE = [
  "docs/cookbook/json-kind-union.ts",
  "docs/cookbook/json-union.ts",
  "tests/link/compact_json/main.ts",
  "tests/link/json_enum_string/main.ts",
  "tests/link/json_kind_union/main.ts",
  "tests/link/json_tagged_union/main.ts",
  "tests/link/schema_coerce/main.ts",
  "tests/link/schema_discriminator/main.ts",
  "tests/link/schema_unions/main.ts",
]

const entries = (why, rows) => rows.map(([program, file]) => ({ program, file, changelog, why }))

export const declared = [
  {
    program: "docs/cookbook/json-table.ts",
    file: "exit",
    changelog,
    why: "a program new in this change that imports `JsonTable` from nish/json-typed, which the reference does not export, so only the candidate compiles it",
  },
  {
    program: "tests/link/json_table/main.ts",
    file: "exit",
    changelog,
    why: "a program new in this change that imports `JsonTable` from nish/json-typed, which the reference does not export; seen only under --no-sidecars, as both compilers refuse the program's sidecar build",
  },
  ...entries(MODULE, [
    ["examples/merge-patch.ts", "json-typed.ll"],
    ["docs/cookbook/json-constraints.ts", "json-typed.ll"],
    ["docs/cookbook/json-presence.ts", "json-typed.ll"],
    ["docs/cookbook/json-typed.ts", "std_json-typed.ll"],
    ["bench/http-app-carrier.ts", "json-typed.ll"],
    ["bench/http1-server.ts", "json-typed.ll"],
    ["bench/json-api/main.ts", "json-typed.ll"],
    ["bench/json-compare/main.ts", "json-typed.ll"],
    ["bench/json-feed.ts", "json-typed.ll"],
    ["bench/par-json-lines.ts", "json-typed.ll"],
    ["bench/std-json-coerce.ts", "json-typed.ll"],
    ["bench/std-json-constraints.ts", "json-typed.ll"],
    ["bench/std-json-typed.ts", "json-typed.ll"],
    ["bench/wasm-host-json/main.ts", "json-typed.ll"],
    ["tests/link/class_import_rename_uses/main.ts", "json-typed.ll"],
    ["tests/link/class_private_json/main.ts", "json-typed.ll"],
    ["tests/link/cls_field_init_json/main.ts", "json-typed.ll"],
    ["tests/link/json_check_no_panic/main.ts", "json-typed.ll"],
    ["tests/link/json_check_state/main.ts", "json-typed.ll"],
    ["tests/link/json_check_threads/main.ts", "json-typed.ll"],
    ["tests/link/json_coerce/main.ts", "json-typed.ll"],
    ["tests/link/json_coerce_differential/main.ts", "json-typed.ll"],
    ["tests/link/json_coerce_stops/main.ts", "json-typed.ll"],
    ["tests/link/json_constraint_number_no_panic/main.ts", "json-typed.ll"],
    ["tests/link/json_constraints/main.ts", "json-typed.ll"],
    ["tests/link/json_encode_keys/main.ts", "json-typed.ll"],
    ["tests/link/json_merge_patch/main.ts", "json-typed.ll"],
    ["tests/link/json_optional_default/main.ts", "json-typed.ll"],
    ["tests/link/json_presence/main.ts", "json-typed.ll"],
    ["tests/link/json_ref/main.ts", "json-typed.ll"],
    ["tests/link/json_rest/main.ts", "json-typed.ll"],
    ["tests/link/json_zero_cost/main.ts", "json-typed.ll"],
    ["tests/link/par_json_decode/main.ts", "json-typed.ll"],
    ["tests/link/par_json_lines/main.ts", "json-typed.ll"],
    ["tests/link/schema_decode/main.ts", "json-typed.ll"],
    ["tests/link/schema_presence/main.ts", "json-typed.ll"],
    ["tests/link/schema_refs/main.ts", "json-typed.ll"],
    ["tests/link/std_json_typed/main.ts", "json-typed.ll"],
    ["tests/link/std_json_typed_long/main.ts", "json-typed.ll"],
    ["tests/link/std_json_writer/main.ts", "json-typed.ll"],
    ["tests/link/thread_task_json_decode/main.ts", "json-typed.ll"],
  ]),
  ...entries(HEADER, [
    ["examples/merge-patch.ts", "merge-patch.h"],
    ["docs/cookbook/json-constraints.ts", "json-constraints.h"],
    ["docs/cookbook/json-presence.ts", "json-presence.h"],
    ["docs/cookbook/json-typed.ts", "json-typed.h"],
    ["bench/http-app-carrier.ts", "http-app-carrier.h"],
    ["bench/http1-server.ts", "http1-server.h"],
    ["bench/json-api/main.ts", "main.h"],
    ["bench/json-compare/main.ts", "main.h"],
    ["bench/json-feed.ts", "json-feed.h"],
    ["bench/par-json-lines.ts", "par-json-lines.h"],
    ["bench/std-json-coerce.ts", "std-json-coerce.h"],
    ["bench/std-json-constraints.ts", "std-json-constraints.h"],
    ["bench/std-json-typed.ts", "std-json-typed.h"],
    ["bench/wasm-host-json/main.ts", "main.h"],
    ["tests/link/class_import_rename_uses/main.ts", "main.h"],
    ["tests/link/class_private_json/main.ts", "main.h"],
    ["tests/link/cls_field_init_json/main.ts", "main.h"],
    ["tests/link/json_check_no_panic/main.ts", "main.h"],
    ["tests/link/json_check_state/main.ts", "main.h"],
    ["tests/link/json_check_threads/main.ts", "main.h"],
    ["tests/link/json_coerce/main.ts", "main.h"],
    ["tests/link/json_coerce_differential/main.ts", "main.h"],
    ["tests/link/json_coerce_stops/main.ts", "main.h"],
    ["tests/link/json_constraint_number_no_panic/main.ts", "main.h"],
    ["tests/link/json_constraints/main.ts", "main.h"],
    ["tests/link/json_encode_keys/main.ts", "main.h"],
    ["tests/link/json_merge_patch/main.ts", "main.h"],
    ["tests/link/json_optional_default/main.ts", "main.h"],
    ["tests/link/json_presence/main.ts", "main.h"],
    ["tests/link/json_ref/main.ts", "main.h"],
    ["tests/link/json_rest/main.ts", "main.h"],
    ["tests/link/json_zero_cost/main.ts", "main.h"],
    ["tests/link/par_json_decode/main.ts", "main.h"],
    ["tests/link/par_json_lines/main.ts", "main.h"],
    ["tests/link/schema_decode/main.ts", "main.h"],
    ["tests/link/schema_presence/main.ts", "main.h"],
    ["tests/link/schema_refs/main.ts", "main.h"],
    ["tests/link/std_json_typed/main.ts", "main.h"],
    ["tests/link/std_json_typed_long/main.ts", "main.h"],
    ["tests/link/std_json_writer/main.ts", "main.h"],
    ["tests/link/thread_task_json_decode/main.ts", "main.h"],
  ]),
  ...entries(DECLARES, [
    ["bench/json-compare/main.ts", "main.ll"],
    ["bench/std-json-coerce.ts", "std-json-coerce.ll"],
    ["tests/link/json_check_no_panic/main.ts", "main.ll"],
    ["tests/link/json_check_state/main.ts", "main.ll"],
    ["tests/link/json_coerce/main.ts", "main.ll"],
    ["tests/link/json_coerce_differential/main.ts", "main.ll"],
    ["tests/link/json_coerce_stops/main.ts", "main.ll"],
  ]),
  ...entries(CONSTANTS, [
    ["docs/cookbook/json-constraints.ts", "bytes.ll"],
    ["docs/cookbook/json-presence.ts", "bytes.ll"],
    ["tests/link/class_private_json/main.ts", "std_bytes.ll"],
    ["tests/link/json_zero_cost/main.ts", "bytes.ll"],
  ]),
  ...entries(
    MODULE,
    BARE.map((program) => [program, "json-typed.ll"])
  ),
  ...entries(DECLARES, [["tests/link/schema_coerce/main.ts", "main.ll"]]),
]
