// The cases the last release refuses and this compiler does not: a store the loop
// pass could not place, and a variant a `switch` left by its `default`.
const changelog = "Follow wide types and paths in the loop pre-pass"
const placed =
  "the reference keeps what it knew of `xs[0].k` across a loop that writes it, so it calls the comparison after the loop always false and refuses a program `tsc` accepts; the candidate drops it and compiles"
const exits =
  "the reference holds a union whole after a `switch` whose `default` continued for one variant, so it refuses a field of the variant left, which `tsc` reads; the candidate joins the exits alone and compiles"

export const declared = [
  { program: "tests/cases/enum_loop_path_index.ts", file: "exit", changelog, why: placed },
  { program: "tests/cases/enum_loop_switch_default.ts", file: "exit", changelog, why: exits },
]
