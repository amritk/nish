// `pollWaitBatchUs` is `pollWaitBatch` with its window in microseconds: the
// same wait, so `nounwind` alone, the same `ready` header, `nocapture` but
// not `readonly`, and the three counts plain `i32`s, into its own runtime
// entry.
import { pollWaitBatchUs } from "nish:net"

export const batch = (loop: i32, ready: i32[]): i32 => pollWaitBatchUs(loop, ready, -1, 32, 200)
