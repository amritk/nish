// `std_fsm` under `--number-mode f64` (see `args`): the module spells every width it uses,
// so the same moves come back where an untyped number is a double.
import { fsmWalkChecks } from "../std_fsm/checks";

export const main = (): i32 => fsmWalkChecks();
