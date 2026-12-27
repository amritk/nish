// `std_fsm_no_transition` under `--number-mode f64` (see `args`): the same five pairs
// have no move.
import { fsmNoTransitionChecks } from "../std_fsm_no_transition/checks";

export const main = (): i32 => fsmNoTransitionChecks();
