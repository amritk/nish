import { log, note } from "./host"

export const both = (level: i32): i32 => note(level, 1) + log(level, "two")
