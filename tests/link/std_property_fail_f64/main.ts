// `std_property_fail` under `--number-mode f64` (see `args`): the module spells every
// width it uses, so each seed draws the same case where an untyped number is a
// double.
import { propertyFailChecks } from "../std_property_fail/checks.ts"

export const main = (): i32 => propertyFailChecks()
