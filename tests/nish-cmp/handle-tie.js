// A handle opened from a lent handle is tied to it (WP99 S22). The reference has no such rule, so it compiles these programs and the candidate refuses them.
const changelog = "Refuse a handle that outlives the handle it was opened from"
const why =
  "a program new in this change that closes a handle after the one it was opened from: the reference compiles it, and the candidate refuses it with NL2939"

const programs = ["field", "pointer", "return", "struct", "transitive", "using"].map((route) => ({
  program: `tests/link/reject_handle_tie_${route}/main.ts`,
  file: "exit",
  changelog,
  why,
}))

// The new pass, compiled as a root: it holds `analyzeFunctions`, which an earlier unreleased change moved. The same change moved the `isAmong` of the pass itself.
const sources = ["abi.ll", "attributes.ll", "compilation.ll", "ties.h"].map((file) => ({
  program: "src/features/handles/ties.ts",
  file,
  changelog: "keep a returned sort or wrap result for its caller",
  why: "the program holds `analyzeFunctions`, whose `units` is no longer `readonly` (nor `const` in the header), as `settleBuilderScopes` hands it to `map`'s template",
}))

const pass = {
  program: "src/features/handles/ties.ts",
  file: "ties.ll",
  changelog: "keep a returned sort or wrap result for its caller",
  why: "`isAmong`'s `groups` is no longer `readonly`, as it hands it to `some`'s template",
}

export const declared = [...programs, ...sources, pass]
