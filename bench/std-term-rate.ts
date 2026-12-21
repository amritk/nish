// What `nish/term-rate`'s controller costs a frame: `n` rounds of the calls
// `runTerminal` (std/term-io.ts) makes each turn of its loop (`tick`,
// `mayDraw`, `decision`, `frameSent`, `ackReceived`, `stats`), on a link
// whose acks come back slower and whose frames grow every 4096 rounds, so the
// controller steps through its tiers rather than holding one. It prints a sum
// (mod 2^32) over the decisions and stats the controller gave.
import { RateController, RateDecision, RateOptions, TermStats } from "nish/term-rate"
import { wrappingAdd } from "nish:unsafe"

export const main = (): i32 => {
  const n: i32 = 400000 // bench:n
  const rate = new RateController(new RateOptions())
  let nowMs: f64 = 0.0
  let check: i32 = 0
  for (let i: i32 = 0; i < n; i++) {
    nowMs = nowMs + 16.0
    rate.tick(nowMs)
    if (rate.mayDraw(nowMs)) {
      const d: RateDecision = rate.decision()
      const phase: i32 = (i >> 12) & 7
      const bytes: i32 = 20000 + phase * 30000
      rate.frameSent(bytes, toF64(1000000 + phase * 500000), nowMs)
      rate.ackReceived(nowMs + 1.0 + toF64(phase) * 12.0)
      check = wrappingAdd(wrappingAdd(wrappingAdd(check, d.fps), d.resolutionDivisor), d.backendCap)
    }
    const s: TermStats = rate.stats()
    check = wrappingAdd(wrappingAdd(wrappingAdd(wrappingAdd(check, s.tier), s.backend), s.dropped), s.unacked)
  }
  console.log(`${check}`)
  return 0
}
