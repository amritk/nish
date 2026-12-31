// The case of a store the loop pass could not place: the last release refuses it
// and this compiler does not.
const changelog = "Follow wide types and paths in the loop pre-pass"
const why =
  "the reference keeps what it knew of `xs[0].k` across a loop that writes it, so it calls the comparison after the loop always false and refuses a program `tsc` accepts; the candidate drops it and compiles"

export const declared = [{ program: "tests/cases/enum_loop_path_index.ts", file: "exit", changelog, why }]
