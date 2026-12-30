// `std_json_schema_http` again, compiled with `--number-mode f64`: the module
// spells every width it uses, so a program in either mode gets the same answers.
import { run } from "../std_json_schema_http/run";

export const main = (): i32 => run();
