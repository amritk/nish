// `nish/fsm` calls the enumOrdinal and enumCount builtins, which the last
// release does not have.
const changelog = "nish/fsm, a table-driven state machine over three enums"
const why =
  "the program imports `nish/fsm`, whose `enumOrdinal` and `enumCount` calls the seed refuses as an unknown function, so only the candidate compiles it"

export const declared = [
  "bench/std-fsm-step.ts",
  // Compared only under --no-sidecars: a default run reports these as refused
  // by both for their sidecars.
  "tests/link/std_fsm/main.ts",
  "tests/link/std_fsm_f64/main.ts",
  "tests/link/std_fsm_diag/main.ts",
  "tests/link/std_fsm_diag_f64/main.ts",
  "tests/link/std_fsm_duplicate/main.ts",
  "tests/link/std_fsm_duplicate_f64/main.ts",
  "tests/link/std_fsm_empty/main.ts",
  "tests/link/std_fsm_empty_f64/main.ts",
  "tests/link/std_fsm_large/main.ts",
  "tests/link/std_fsm_large_f64/main.ts",
  "tests/link/std_fsm_mask/main.ts",
  "tests/link/std_fsm_mask_f64/main.ts",
  "tests/link/std_fsm_names/main.ts",
  "tests/link/std_fsm_names_f64/main.ts",
  "tests/link/std_fsm_no_transition/main.ts",
  "tests/link/std_fsm_no_transition_f64/main.ts",
  "tests/link/std_fsm_trace_capacity/main.ts",
  "tests/link/std_fsm_trace_capacity_f64/main.ts",
  "tests/link/std_fsm_trace_range/main.ts",
  "tests/link/std_fsm_trace_range_f64/main.ts",
  "tests/link/std_fsm_unreachable/main.ts",
  "tests/link/std_fsm_unreachable_f64/main.ts",
].map((program) => ({ program, file: "exit", changelog, why }))
