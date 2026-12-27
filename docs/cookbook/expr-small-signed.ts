declare function abs16(x: i16): i16

const add = (a: i8, b: i8): i8 => a + b

const below = (a: i8, b: i8): boolean => a < b

const widen = (a: i16): i32 => toI32(a)

const narrow = (a: i32): i8 => toI8(a)

const magnitude = (a: i16): i16 => abs16(a)
