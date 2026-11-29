// `misuse_allowed` under `--deny-misuse`: the flag counts a `misuse` site as
// an unproven one again, so the call from this listed module into `pick`,
// which ends in one, is refused (NL2458).
import { pick } from "pkg_pick";

export const main = (): i32 => pick(1);
