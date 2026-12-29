// WP103 S2: `WaitOutcome` is what a bounded wait answers, and a module compiled
// with `--emit-ts` can make no such wait, so the import alone is refused
// (NL4018) and nothing is written.
import { WaitOutcome } from "nish:async"

const isReady = (outcome: WaitOutcome): boolean => outcome === WaitOutcome.Ready

export const main = (): i32 => (isReady(WaitOutcome.Failed) ? 1 : 0)
