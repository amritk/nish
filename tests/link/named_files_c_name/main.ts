// An export may not take a C library name, whether or not its file is named:
// the refusal is the same with `--link` (`expected.err`) and without
// (`expected.json`).
import { read } from "./util"

export const main = (): i32 => read(1)
