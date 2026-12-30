// WP99 S7: C defines one function of a name, so a function one module declares
// variadic is refused where another gives it a fixed arity, either way round.
// Each fixed declaration is told once, where it is written: `relay.ts` only
// imports one.
import { relay } from "./relay"

declare function note(level: i32, ...args: CVarArg[]): i32
declare function mark(level: i32, ...args: CVarArg[]): i32

export const main = (): i32 => note(1, 2) + mark(1, 2) + relay(3)
