// WP99 S16: `src/interop/rust.ts` and `src/interop/cargo.ts` are programs new
// in this change. They import the modules their siblings in `src/interop/` do,
// so they move where those move.
const moved = (stem) => {
  const program = `src/interop/${stem}.ts`
  return [
    {
      program,
      file: `${stem}.h`,
      changelog: "the C header writes enums, handle classes and declare class structs",
      why: "the header writes each numeric enum an export or a laid-out class names, as it does for src/interop/header.ts",
    },
    {
      program,
      file: "json-format.ll",
      changelog: "Refuse a hostname label IDNA reserves and run every format test of the suite",
      why: "the program imports nish/json-format, where jfHostnameRange tests a reserved label and jfIsTemplateLiteral folds two ranges into one",
    },
    {
      program,
      file: "fault-eval.ll",
      changelog: "hex decoder from std/atoms/hex.ts",
      why: "std/atoms/hex.ts keeps its table in a module-level constant, which numbers the storage after it one higher",
    },
    {
      program,
      file: `${stem}.mjs`,
      changelog: "hex decoder from std/atoms/hex.ts",
      why: "std/atoms/hex.ts keeps its table in a module-level constant, which numbers the storage after it one higher",
    },
    {
      program,
      file: "regex.ll",
      changelog: "hex decoder from std/atoms/hex.ts",
      why: "the module declares and calls std/atoms/hex.ts's decoder in place of its own",
    },
    {
      program,
      file: "expressions.ll",
      changelog: "an assignment is a statement, not a value",
      why: "src/checker/expressions.ts calls `some` twice; with the sidecar flags the reference writes the two instances after the nish/math helpers inlined beside them and the candidate before, and the 233 functions are otherwise the same line for line",
    },
  ]
}

export const declared = ["rust", "cargo"].flatMap(moved)
