/**
 * WP103 S4: an `awaitAll` whose every call answers a `Result` gives each call a
 * lane record, and `orReturn()` in the arguments of a later call is NL2959.
 */
const LANE_CANCEL = "An awaitAll of Results cancels its other calls on the first Err"

export const declared = []
