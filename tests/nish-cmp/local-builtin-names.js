// The programs that call a local function named like a builtin, or like an import a guard ends in.
const changelog = "a call to a local function before any builtin of its name"

export const declared = [
  ["bounds_guard_local_exit", "a guard that ends in a local function called `exit` falls through"],
  ["bounds_guard_local_panic", "a guard that ends in a local function called `panic` falls through"],
  [
    "bounds_local_unchecked",
    "a local function called `uncheckedGet` is called, not read as the unchecked load",
  ],
  [
    "contract_guard_shadowed_misuse",
    "a guard that ends in a local function called `misuse` holds no caller to its test",
  ],
].map(([name, what]) => ({
  program: `tests/cases/${name}.ts`,
  file: `${name}.ll`,
  changelog,
  why: `a program new in this change: ${what}, so the check the reference drops is kept`,
}))
