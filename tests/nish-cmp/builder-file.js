/**
 * WP56 S3: `writeFileSync` and `appendFileSync` take a `Builder`. In the
 * reference both take a string only, so it refuses every program that passes one.
 */
export const declared = ["docs/cookbook/mem-builder-flush.ts", "tests/link/builder_file_text/main.ts"].map(
  (program) => ({
    program,
    file: "exit",
    changelog: "writeFileSync of a builder",
    why: "a program new in this change: it writes a `Builder` to a file, where the reference takes a string only (NL2268)",
  })
)
