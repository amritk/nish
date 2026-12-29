// An export of a wasm build answers `Result<string, E>`: a program with one gains
// it in its `.d.ts` and `.mjs`, where the release left it out with a reason. Both
// programs' exports also take a `string`, so neither change alone moves the loader.
const changelog = "A wasm export can answer `Result<string, E>`"

/** Programs with an exported function from a `string` to a `Result<string, i32>`, by module name. */
const crossing = ["mem_read_import_scope", "mem_read_scope"]

export const declared = crossing.flatMap((name) => [
  {
    program: `tests/cases/${name}.ts`,
    file: `${name}.d.ts`,
    changelog,
    why: "an export that takes a string and answers a Result<string, i32> is declared, where the reference lists it as a comment",
  },
  {
    program: `tests/cases/${name}.ts`,
    file: `${name}.mjs`,
    changelog,
    why: "the loader wraps that export, encoding its argument with `stringIn` and reading its live arm with `armsOut`",
  },
])
