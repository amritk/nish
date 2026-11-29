// `"nish".noPanic` and a callee that ends in `misuse` from `nish:panic`: the
// import says the author rules the call out for any fixed program, so it is a
// `misuse` site the default rule allows. The call from this listed module is
// not refused (NL2458), where a call into an unproven index is
// (`no_panic_transitive`), and `--emit-panics` lists the site `allowed`.
// `misuse_denied` is the same program under `--deny-misuse`. The exit code is 20.
import { pick } from "pkg_pick";

export const main = (): i32 => pick(1);
