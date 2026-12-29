// WP99 S18: `rand` is the C library's, whose header the C++ one includes, so
// `--emit-hpp` refuses it where another module of the program exports it.
import { rand } from "./dice"

export const roll = (sides: i32): i32 => rand(sides)
export const main = (): i32 => 0
