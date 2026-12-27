// `std_fsm_duplicate` under `--number-mode f64` (see `args`): a repeated `from` and
// `event` is refused the same way.
import { fsmDuplicateChecks } from "../std_fsm_duplicate/checks";

export const main = (): i32 => fsmDuplicateChecks();
