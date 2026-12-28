// WP110 S3: a label compiles only where the compat feature `labels` is allowed.
// The words leave out the subject's first one, whose case the changelog
// generator changes when nothing stands before it.
const changelog = "move behind the compat feature labels"
const why =
  "the program carries a label, so its flags name the compat feature `labels`, which the seed has not heard of"

const refused = [
  "docs/cookbook/stmt-labelled.ts",
  "tests/cases/cf_label_block.ts",
  "tests/cases/cf_label_dispose.ts",
  "tests/cases/cf_label_loops.ts",
  "tests/cases/cf_label_switch.ts",
  "tests/cases/cf_label_walks.ts",
  "tests/cases/perf_arena_unbounded_pass.ts",
  "tests/cases/perf_arena_unbounded_quiet.ts",
  "tests/link/cf_label_dispose_threads/main.ts",
]

export const declared = [
  ...refused.map((program) => ({ program, file: "exit", changelog, why })),
  {
    program: "tests/link/compat_labels_feature/main.ts",
    file: "exit",
    changelog,
    why: "the program carries a label and its package.json allows `date` alone, so the candidate refuses it by name and the seed compiles it",
  },
]
