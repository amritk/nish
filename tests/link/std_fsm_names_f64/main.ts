// `std_fsm_names` under `--number-mode f64` (see `args`): a table's length
// and an ordinal are compared as `i32` there too.
import { fsmNamesChecks } from "../std_fsm_names/checks";

export const main = (): i32 => fsmNamesChecks();
