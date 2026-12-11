// One `jsonField` call, built with `--link` and `--deny-panics` (#2525). A
// `--link` build is closed-world, so `nish/bytes`'s exported `skipJsonText`,
// which nothing here calls, takes entry facts like any private function; it
// was left unreached, and with it `skipJsonTextWalk` and `bytesUtf8End`, so
// `bytesUtf8End`'s `b[i]` was walked knowing nothing and refused, where the
// open-world build of the same program enters `skipJsonText` knowing nothing
// and proves it. `src/analysis/ranges.ts` now enters such an export as the open build
// does (`enterUnreachedRoots`). `tests/run.js`'s "closed-world" check compares
// the two builds' --emit-panics reports site by site.
import { jsonField } from "nish/json"
import { done } from "./done"

const code = jsonField("{\"code\":\"NL2458\",\"line\":3}", "code")
console.log(code === null ? "none" : code)
console.log(done())
