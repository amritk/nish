// `std_fsm_unreachable` under `--number-mode f64` (see `args`): the walk from the
// initial state misses the same ones.
import { fsmUnreachableChecks } from "../std_fsm_unreachable/checks";

export const main = (): i32 => fsmUnreachableChecks();
