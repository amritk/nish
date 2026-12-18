// The arrow is lifted in this module; its two evaluations meet in main.ts.
export type Op = (x: i32) => i32;

export const make = (): Op => (x: i32): i32 => x + 1;
