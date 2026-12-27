import { each } from "./lib"

const cube = (i: i32): i32 => 0 - i

export const sumOfOther = (n: i32): i32 => each(n, cube)
