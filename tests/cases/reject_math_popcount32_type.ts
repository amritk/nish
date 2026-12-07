// Math.popcount32 counts the set bits of a 32-bit integer: an f64 is refused rather
// than converted, because ToUint32 on a double is the conversion Nish never does silently.
const f = (x: f64): i32 => Math.popcount32(x);
