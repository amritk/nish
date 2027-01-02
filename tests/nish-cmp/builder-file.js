/**
 * WP56 S3: `writeFileSync` and `appendFileSync` take a `Builder`, and `nish:fs`
 * gains `fileCreate`. The reference has neither, so it refuses every program
 * that uses one.
 */
const changelog = "writeFileSync of a builder"

/** Every program that reaches `nish:string`'s `Builder`, and the files of it that name the builder module's types. */
const builderPrograms = [
  ["tests/cases/dyn_builder_header.ts", ["dyn_builder_header.ll"]],
  ["tests/cases/mem_builder_api.ts", ["mem_builder_api.ll"]],
  ["tests/cases/mem_builder_await.ts", ["mem_builder_await.ll"]],
  ["tests/cases/mem_builder_pass_scope.ts", ["mem_builder_pass_scope.ll"]],
  ["tests/cases/mem_builder_recursion.ts", ["mem_builder_recursion.ll"]],
  ["tests/cases/mem_builder_region.ts", ["mem_builder_region.ll"]],
  ["tests/cases/mem_builder_scopes.ts", ["mem_builder_scopes.ll"]],
  ["tests/cases/mem_builder_template.ts", ["mem_builder_template.ll"]],
  ["docs/cookbook/mem-builder.ts", ["mem-builder.ll"]],
  ["bench/builder-loop.ts", ["builder-loop.ll"]],
  ["tests/cases/file_create_denied_builder.ts", ["file_create_denied_builder.ll"]],
  ["tests/link/builder_file_no_write/main.ts", ["greeting.ll", "main.ll"]],
  ["tests/link/builder_export_header/main.ts", ["greeting.ll", "main.ll"]],
  ["tests/link/builder_export_hidden/main.ts", ["main.ll", "report.ll"]],
]

export const declared = [
  ...["docs/cookbook/mem-builder-flush.ts", "tests/link/builder_file_text/main.ts"].map((program) => ({
    program,
    file: "exit",
    changelog,
    why: "a program new in this change: it writes a `Builder` to a file, where the reference takes a string only (NL2268)",
  })),
  ...[
    "tests/cases/file_create.ts",
    "tests/cases/file_create_borrowed.ts",
    "tests/link/file_create_factory/main.ts",
    "tests/link/file_create_range/main.ts",
    "tests/link/file_create_text/main.ts",
  ].map((program) => ({
    program,
    file: "exit",
    changelog,
    why: "a program new in this change: it imports `fileCreate` or `FileWriter`, which the reference does not have",
  })),
  ...builderPrograms.flatMap(([program, files]) =>
    files.map((file) => ({
      program,
      file,
      changelog,
      why: "the builder module also declares `FileWriter`, so a program that uses it gains that type's line and the one of `Result<void, i32>`, and no instruction moves",
    }))
  ),
  {
    program: "docs/cookbook/runtime-prelude.ts",
    file: "runtime-prelude.ll",
    changelog,
    why: "the prelude declares every runtime function, so it gains `nish_write_file_builder`, `nish_append_file_builder`, `nish_file_create`, `nish_file_write` and `nish_file_write_builder`",
  },
]
