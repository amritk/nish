// `std_fsm_large` under `--number-mode f64` (see `args`): the cap is the same number
// of cells.
import { fsmLargeChecks } from "../std_fsm_large/checks";

export const main = (): i32 => fsmLargeChecks();
