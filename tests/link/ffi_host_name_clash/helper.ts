// Imports nothing from the host: the clash is across two modules.
declare function tone(n: i32): i32

export const tuned = (n: i32): i32 => tone(n)
