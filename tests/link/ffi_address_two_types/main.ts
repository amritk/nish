// WP99 S25: a pointer variable and an array are different C objects under one
// name: one is loaded and the other is an address.
import { level } from "./c"
declare const table: CPtr

declare function peek(p: CPtr): i32

export const main = (): i32 => peek(table) + level()
