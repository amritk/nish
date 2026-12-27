// `std_fsm_diag` under `--number-mode f64` (see `args`): a state, an event
// and a place in a trace are `i32` there too, and the text is the same.
import { fsmDiagChecks } from "../std_fsm_diag/checks";

export const main = (): i32 => fsmDiagChecks();
