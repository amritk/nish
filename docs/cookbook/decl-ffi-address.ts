declare const table: CAddress
declare function sum(values: CPtr, count: u64): i32

export const main = (): i32 => sum(table, toU64(3))
