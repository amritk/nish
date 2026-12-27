// WP66 S6: C calls a function pointer with machine words, so a callback's
// parameters are scalars or `CPtr` and its result a scalar or `void` (no
// function this program defines may return a `CPtr`). WP99 S25: the parameter
// itself may be `| null`, so `cb_maybe` is not one of the refusals.
declare function cb_strings(f: (s: string) => void): void
declare function cb_maybe(f: ((i: i32) => void) | null): void
declare function cb_maybe_strings(f: ((s: string) => void) | null): void
declare function cb_pointer(f: () => CPtr): void

export const main = (): i32 => 0
