// The TZif reader (`nish/temporal-tzif`) over a file's bytes, as a libFuzzer
// target: `fuzzOne` takes one input and keeps nothing past it, and a refusal
// is `null`, so a panic here is a finding (docs/security/temporal-tz.md).
//
// The whole input is one TZif file, with no framing: a seed is a file as zic
// writes it. A file that parses is held to what the reader promises, at its
// first four transitions, its last, the instant its last eight bytes spell,
// and instants its footer rule decides (whole years past the last transition,
// and the rule's first two changes there with a second either side), each
// kept within 2^42 seconds of the epoch, inside the range the reader clamps
// to: every offset is inside RFC 9636's (-25 h, 26 h); `nextTransition` and
// `previousTransition` answer an instant where the offset changes, with the
// offset constant between it and the probe; and `candidates` answers at most
// one more offset than the zone has transitions within 26 h of the wall time,
// each `o` with `offsetAt(local - o) === o`, at instants that rise strictly.
import { TzifZone, tzifParse } from "nish/temporal-tzif"

/** Panics unless `o` is inside the offsets RFC 9636 §3.2 allows. */
const inRange = (o: i64): void => {
  if (o < -89999 || o > 93599) {
    panic("tzif: an offset outside (-25 h, 26 h)")
  }
}

/** Holds the zone's answers at `t` to what each method promises. */
const probe = (z: TzifZone, t: i64): void => {
  // The methods clamp to Temporal's range; a probe stays well inside it.
  if (t < -4398046511104 || t > 4398046511104) {
    return
  }
  const here: i64 = z.offsetAt(t)
  inRange(here)
  const next: i64 = z.nextTransition(t)
  if (next < t) {
    panic("tzif: nextTransition answered an instant before its argument")
  }
  if (next > t && (!z.changesAt(next) || z.offsetAt(next - 1) !== here)) {
    panic("tzif: nextTransition answered an instant that is not the next change")
  }
  const prev: i64 = z.previousTransition(t)
  if (prev > t) {
    panic("tzif: previousTransition answered an instant after its argument")
  }
  if (prev < t && (!z.changesAt(prev) || z.offsetAt(prev) !== here)) {
    panic("tzif: previousTransition answered an instant that is not the last change")
  }
  // Each answers from the other's: a change skipped between `t` and either
  // answer is found by the other walk, which starts on its far side.
  if (next > t) {
    // `previousTransition(x)` answers `x` itself both for a change at `x` and
    // for "no change at or before `x`", so the two walks differ in value and
    // agree in meaning only when both say "none": `prev` is `t`, `back` is
    // `next - 1`, and the offset changes at neither. Then no change lies at or
    // before `next - 1`, which is what `prev` said of `t`. An answer that is a
    // real change has `changesAt` true, and the two must then be equal.
    const back: i64 = z.previousTransition(next - 1)
    const bothNone: boolean = back === next - 1 && prev === t && !z.changesAt(t) && !z.changesAt(back)
    if (back !== prev && !bothNone) {
      panic("tzif: a change between an instant and its nextTransition")
    }
  }
  if (prev < t) {
    const fwd: i64 = z.nextTransition(prev)
    if (next > t ? fwd !== next : fwd !== prev) {
      panic("tzif: a change between an instant's previousTransition and the instant")
    }
  }
  const local: i64 = t + here
  const found: i64[] = z.candidates(local)
  if (toI64(found.length) > windowTransitions(z, local - 93600, local + 93600) + 1) {
    panic("tzif: more candidates than one plus the transitions in [local - 93600, local + 93600]")
  }
  let last: i64 = 0
  let first: boolean = true
  for (const o of found) {
    inRange(o)
    if (z.offsetAt(local - o) !== o) {
      panic("tzif: a candidate offset the zone does not have at its instant")
    }
    if (!first && local - o <= last) {
      panic("tzif: candidate instants local - o that do not rise strictly")
    }
    last = local - o
    first = false
  }
}

/**
 * How many transitions the zone has in `[lo, hi]`: the file's own, counted
 * from `times` whether or not the offset changes at them, and the footer
 * rule's changes after the last of them, walked with `nextTransition`.
 */
const windowTransitions = (z: TzifZone, lo: i64, hi: i64): i64 => {
  let count: i64 = toI64(z.countUpTo(hi) - z.countUpTo(lo - 1))
  const n: i32 = toI32(z.times.length)
  let at: i64 = n > 0 && z.times[n - 1] > lo ? z.times[n - 1] : lo
  let next: i64 = z.nextTransition(at)
  while (next > at && next <= hi) {
    count += 1
    at = next
    next = z.nextTransition(at)
  }
  return count
}

/**
 * Probes the instants the footer rule decides: whole years after `last`, the
 * last transition (or the epoch in a file with none), and the rule's first two
 * changes after it, with the second either side of each. A file's transition
 * may lie anywhere from -2^59 to i64's maximum, so `last` is first clamped to
 * within 2^42 seconds of the epoch, where the years after it cannot overflow
 * and `probe` still looks.
 */
const probeRule = (z: TzifZone, lastTime: i64): void => {
  const last: i64 = lastTime < -4398046511104 ? -4398046511104 : lastTime > 4398046511104 ? 4398046511104 : lastTime
  for (let k: i64 = 1; k <= 50; k *= 3) {
    probe(z, last + k * 31556952)
  }
  let at: i64 = last
  for (let i: i32 = 0; i < 2; i += 1) {
    const next: i64 = z.nextTransition(at)
    if (next <= at) {
      return
    }
    probe(z, next - 1)
    probe(z, next)
    probe(z, next + 1)
    at = next
  }
}

/** The input's last eight bytes as an instant within 2^42 seconds of the epoch, or 0. */
const tailInstant = (data: u8[]): i64 => {
  const n: i32 = toI32(data.length)
  let t: i64 = 0
  for (let i: i32 = n - 8; i >= 0 && i < n; i += 1) {
    t = (t << 8) | toI64(data[i])
  }
  return t % 4398046511104
}

export const fuzzOne = (data: u8[]): void => {
  const z: TzifZone | null = tzifParse(data)
  if (z === null) {
    return
  }
  inRange(z.initial)
  const n: i32 = toI32(z.times.length)
  for (let i: i32 = 0; i < n && i < 4; i += 1) {
    probe(z, z.times[i])
    probe(z, z.times[i] - 1)
  }
  if (n > 0) {
    probe(z, z.times[n - 1])
  }
  probe(z, tailInstant(data))
  if (z.rule !== null) {
    probeRule(z, n > 0 ? z.times[n - 1] : 0)
  }
}
