import { note, report } from "./report"

export const relay = (level: i32): i32 => note(level) + report(level)
