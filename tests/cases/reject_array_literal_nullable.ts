// The array half of `i32[] | null` types the elements (#4505), and a fraction
// does not fit one.
const count = (xs: i32[] | null): i32 => (xs === null ? 0 : toI32(xs.length));

export const main = (): i32 => count([1, 0.5]);
