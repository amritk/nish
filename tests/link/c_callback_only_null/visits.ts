// The call that lends no function, in a module of its own: `main.ts` imports
// it, and it keeps the no-panic default there as well.
declare function visit_all(n: i32, f: ((i: i32) => void) | null): i32

export const onlyNull = (): i32 => visit_all(3, null)
