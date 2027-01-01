/**
 * WP22 D: a host module's exported arrow is read as its exported `function` is,
 * so the reference finds no function in a host module written in arrows.
 */
export const declared = [
  {
    program: "tests/cases/host_import_call.ts",
    file: "exit",
    changelog: "arrows in host modules",
    why: "the host module this program imports is written in arrows, which the reference does not read as host functions, so only the candidate compiles it",
  },
  {
    program: "docs/cookbook/storage-window.ts",
    file: "exit",
    changelog: "arrows in host modules",
    why: "the host module this program imports is written in arrows, which the reference does not read as host functions, so only the candidate compiles it",
  },
]
