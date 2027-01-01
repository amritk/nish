// WP99 S7: a string argument of C's `...` may hold a NUL as a named one may,
// so the call keeps its check and `--deny-panics` names it.
declare function note(level: i32, ...args: CVarArg[]): i32

export const tell = (s: string): i32 => note(1, s)

export const main = (): i32 => tell("abc")
