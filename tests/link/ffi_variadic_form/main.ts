// WP99 S7: the shapes of a variadic declaration that say nothing C can take.
declare function nothing(...args: CVarArg[]): i32
declare function whole(level: i32, ...args: i32[]): i32
declare function one(level: i32, ...args: CVarArg): i32
declare function lists(level: i32, ...args: CVarArg[][]): i32
declare function twice(args: i32, ...args: CVarArg[]): i32
declare function kind(format: CFormat<"strftime">, ...args: CVarArg[]): i32
declare function bare(format: CFormat, ...args: CVarArg[]): i32
declare function typed(format: CFormat<string>, ...args: CVarArg[]): i32
declare function lent(level: i32, ...args: CVarArg<i32>[]): i32
declare function pair(format: CFormat<"printf", "scanf">, ...args: CVarArg[]): i32
declare function two(a: CFormat<"printf">, b: CFormat<"printf">, ...args: CVarArg[]): i32

export const main = (): i32 => 0
