// The TZif reader (`nish/temporal-tzif`) over a file's bytes, as a libFuzzer
// target: `fuzzOne` takes one input and keeps nothing past it, and a refusal
// is `null`, so a panic here is a finding (docs/security/temporal-tz.md).
//
// The whole input is one TZif file, with no framing: a seed is a file as zic
// writes it. A file that parses is held to what the reader promises, at its
// first four transitions, its last, and the instant its last eight bytes
// spell, each kept within 2^42 seconds of the epoch, inside the range the
// reader clamps to: every offset is inside RFC 9636's (-25 h, 26 h);
// `nextTransition` and `previousTransition` answer an instant where the offset
// changes, with the offset constant between it and the probe; and each of
// `candidates`'s offsets `o` has `offsetAt(local - o) === o`, at instants
// that rise.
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
    const back: i64 = z.previousTransition(next - 1)
    if (back !== prev && !(back === next - 1 && prev === t && !z.changesAt(t) && !z.changesAt(back))) {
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
  let last: i64 = 0
  let first: boolean = true
  for (const o of z.candidates(local)) {
    inRange(o)
    if (z.offsetAt(local - o) !== o) {
      panic("tzif: a candidate offset the zone does not have at its instant")
    }
    if (!first && local - o <= last) {
      panic("tzif: candidates out of instant order")
    }
    last = local - o
    first = false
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
}
