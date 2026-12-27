// `std_fsm_trace_capacity` under `--number-mode f64` (see `args`): the capacity is
// an `i32` there too.
import { fsmTraceCapacityChecks } from "../std_fsm_trace_capacity/checks";

export const main = (): i32 => fsmTraceCapacityChecks();
