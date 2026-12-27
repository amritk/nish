// `nish/async` is where the compiler keeps `WaitOutcome`, not a module a
// program imports: the message names the spelling to write (NL2946).
import { WaitOutcome } from "nish/async"

const isReady = (outcome: WaitOutcome): boolean => outcome === WaitOutcome.Ready

export const main = (): i32 => (isReady(WaitOutcome.Failed) ? 1 : 0)
