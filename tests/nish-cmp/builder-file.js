/**
 * WP56 S3: `writeFileSync` and `appendFileSync` take a `Builder`. The reference
 * has no `nish:string`, so it refuses every program that builds one.
 */
export const declared = [
  "docs/cookbook/mem-builder-flush.ts",
  "tests/link/builder_file_text/main.ts",
].map((program) => ({
  program,
  file: "exit",
  changelog: "writeFileSync of a builder",
  why: "a program new in this change: it imports `nish:string`, which the reference refuses as an unknown builtin module",
}))
