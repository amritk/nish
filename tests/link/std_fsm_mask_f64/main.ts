// `std_fsm_mask` under `--number-mode f64` (see `args`): the masks are the same
// `u64` words.
import { fsmMaskChecks } from "../std_fsm_mask/checks";

export const main = (): i32 => fsmMaskChecks();
