// `std/async.ts` is the builtin module `nish:async`, imported by that one name (NL2955).
import { WaitOutcome } from "nish/async"

const isReady = (outcome: WaitOutcome): boolean => outcome === WaitOutcome.Ready

export const main = (): i32 => (isReady(WaitOutcome.Failed) ? 1 : 0)
