// Only the numeric conversions fold: any other call has no constant value.
const twice = (x: i32): i32 => x * 2;
const N: i32 = twice(3);
