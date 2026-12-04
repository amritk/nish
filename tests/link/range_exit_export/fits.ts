// The callee of range_exit_export: exported, and every return that answers
// true leaves `0 <= i < xs.length`. An exit fact never crosses a module, so
// only a caller here could take it, and none does.
export const inRange = (xs: i32[], i: i32): boolean => i >= 0 && i < xs.length
