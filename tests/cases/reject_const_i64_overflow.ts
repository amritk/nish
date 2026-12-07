// Signed arithmetic that leaves its type is refused, as the run-time add panics.
const MAX: i64 = 9223372036854775807;
const PAST: i64 = MAX + 1;
