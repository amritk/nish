// WP103 S4: the lane entry points of runtime/runtime-async.c driven directly,
// for the orders of events a Nish program cannot fix. probe.c says which.
import { runProbe } from "./lib"

export const main = (): number => runProbe("async_lane_probe")
