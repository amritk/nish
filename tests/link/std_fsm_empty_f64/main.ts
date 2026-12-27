// `std_fsm_empty` under `--number-mode f64` (see `args`): an empty list is refused
// the same way.
import { fsmEmptyChecks } from "../std_fsm_empty/checks";

export const main = (): i32 => fsmEmptyChecks();
