// Not named on the command line. A closed build, or one without a host, spells
// the symbol `read`, which would take the C library's place.
export const read = (n: i32): i32 => n
