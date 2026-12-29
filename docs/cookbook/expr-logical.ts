const inRange = (x: i32, lo: i32, hi: i32): boolean => x >= lo && x < hi

const zeroOrSmallQuotient = (x: i32): boolean => x === 0 || 100 / x < 50
