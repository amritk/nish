// Math.ctz64 counts the bits of a 64-bit integer: an i32 is refused rather than
// widened, because a sign- or zero-extension would change the count.
const f = (x: i32): i32 => Math.ctz64(x);
