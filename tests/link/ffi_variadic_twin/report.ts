export declare function note(level: i32): i32
declare function mark(level: i32): i32

export const report = (level: i32): i32 => note(level) + mark(level)
