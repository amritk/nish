// WP66 S6: C calls a function pointer with machine words, so a callback's
// parameters are scalars or `CPtr`, its result one or `void`, and the pointer
// is never null.
declare function cb_strings(f: (s: string) => void): void
declare function cb_maybe(f: ((i: i32) => void) | null): void

export const main = (): i32 => 0
