// WP62 S6 adds two modules to `nish schema` that read JSON, and so link the
// std modules the pending YAML change moved.
const modules = ["constraints.ll", "emit.ll", "json-number.ll", "json-pointer.ll", "json-value.ll"]

export const declared = [
  ["src/compile.ts", "reverse.ll"],
  ["src/tools/schema/cli.ts", "reverse.ll"],
  ...modules.map((file) => ["src/tools/schema/read-module.ts", file]),
  ...modules.map((file) => ["src/tools/schema/reverse.ts", file]),
  ["src/tools/schema/reverse.ts", "reverse.ll"],
].map(([program, file]) => ({
  program,
  file,
  changelog: "load YAML non-finite numbers and resolved keys on request",
  why: "the program links nish/json-value, nish/json-number and nish/json-pointer, whose `JsonDocument` gained `isFinite` and the non-finite numbers since the reference, so those modules and what each caller declares of them move",
}))
