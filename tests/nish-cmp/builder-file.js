/**
 * WP56 S3: `writeFileSync` and `appendFileSync` take a `Builder`, and `nish:fs`
 * gains `fileCreate`. The reference has neither, so it refuses every program
 * that uses one.
 */
const changelog = "writeFileSync of a builder"

export const declared = [
  ...["docs/cookbook/mem-builder-flush.ts", "tests/link/builder_file_text/main.ts"].map((program) => ({
    program,
    file: "exit",
    changelog,
    why: "a program new in this change: it writes a `Builder` to a file, where the reference takes a string only (NL2268)",
  })),
  {
    program: "docs/cookbook/runtime-prelude.ts",
    file: "runtime-prelude.ll",
    changelog,
    why: "the prelude declares every runtime function, so it gains `nish_write_file_builder`, `nish_append_file_builder`, `nish_file_create`, `nish_file_write` and `nish_file_write_builder`",
  },
]
