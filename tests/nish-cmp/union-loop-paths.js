// The cases the last release refuses and this compiler does not.
const changelog = "Follow wide types and paths in the loop pre-pass"
const why =
  "the reference keeps what it knew of `xs[0].k` across a loop that writes it, so it calls the comparison after the loop always false and refuses a program `tsc` accepts; the candidate drops it and compiles"

const switchWhy =
  "the reference counts a `default` that left by `continue` as an exit of its `switch`, so it reads `u` after it as either variant and refuses `u.a`, which `tsc` accepts; the candidate joins the real exits and compiles"

export const declared = [
  { program: "tests/cases/enum_loop_path_index.ts", file: "exit", changelog, why },
  // Compared only under --no-sidecars: a default run reports this program as
  // refused by both for its sidecars.
  { program: "tests/cases/enum_loop_switch_default.ts", file: "exit", changelog, why: switchWhy },
]
