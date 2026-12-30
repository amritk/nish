// WP99 S7: C defines one function of a name, so a function one module declares
// variadic is refused where another gives it a fixed arity, either way round.
import { report } from "./report"

declare function note(level: i32, ...args: CVarArg[]): i32

export const main = (): i32 => note(1, 2) + report(3)
