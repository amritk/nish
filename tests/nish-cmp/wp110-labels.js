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

// Compiled with every compat feature allowed, by a bare `--compat` or a manifest
// with `"compat": true`, so the mark in each module lists the new one.
const marked = [
  "compat_for_of_string",
  "compat_for_of_string_fresh",
  "compat_for_of_string_invalid",
  "compat_nullish_narrowed",
  "compat_nullish_never_missing",
  "compat_optional_chain_element",
  "compat_optional_chain_fusion",
  "compat_optional_chain_loops",
  "compat_optional_chain_skipped_arguments",
  "compat_optional_chain_statement",
  "compat_optional_params",
  "compat_overloads",
  "compat_string_switch",
  "compat_string_switch_flow",
  "perf_compat_number_i32",
].map((name) => [`tests/cases/${name}.ts`, `${name}.ll`])
const markedModules = ["main.ll", "index.ll"].map((file) => [
  "tests/link/compat_manifest_program/main.ts",
  file,
])

export const declared = [
  ...refused.map((program) => ({ program, file: "exit", changelog, why })),
  ...[...marked, ...markedModules].map(([program, file]) => ({
    program,
    file,
    changelog,
    why: "every compat feature is allowed, and the `!nish.compat` mark lists `labels` after `date`, which the seed's mark does not",
  })),
  {
    program: "tests/link/compat_labels_feature/main.ts",
    file: "exit",
    changelog,
    why: "the program carries a label and its package.json allows `date` alone, so the candidate refuses it by name and the seed compiles it",
  },
]
