// `std_fsm_trace_range` under `--number-mode f64` (see `args`): a place is an
// `i32` there too.
import { fsmTraceRangeChecks } from "../std_fsm_trace_range/checks";

export const main = (): i32 => fsmTraceRangeChecks();
