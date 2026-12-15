const trailingZeros = (x: u32): i32 => Math.ctz32(x)

const setBits = (x: u32): i32 => Math.popcount32(x)

const highestBit = (word: u64): i32 => 63 - Math.clz64(word)

const lowestBit = (word: u64): i32 => Math.ctz64(word)

const setBits64 = (word: u64): i32 => Math.popcount64(word)
