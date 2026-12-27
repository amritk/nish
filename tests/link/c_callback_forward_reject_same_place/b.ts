import { each } from "./lib"

export const b = (): i32 => each(1, (i: i32): i32 => i) + each(2, (i: i32): i32 => i)
