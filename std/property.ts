/**
 * `std/property` — checks a property over many generated inputs, reduces a
 * failure to a small one, and prints what runs that one case again.
 *
 *     import { Suite } from "nish/testing";
 *     import { Tape, checkProperty } from "nish/property";
 *
 *     export const main = (): i32 => {
 *       const t = new Suite("arrays");
 *       checkProperty(t, "sorting keeps the length", 100, (tape: Tape): boolean => {
 *         const n = tape.int(0, 20);
 *         const xs: i32[] = [];
 *         for (let i: i32 = 0; i < n; i += 1) {
 *           xs.push(tape.int(-1000, 1000));
 *         }
 *         xs.sort((a: i32, b: i32): i32 => (a < b ? -1 : a > b ? 1 : 0));
 *         return toI32(xs.length) === n;
 *       });
 *       return t.done();
 *     };
 *
 * **A property draws its input from a tape.** The tape records each draw as a
 * `u32` where 0 is the simplest choice. A failure is reduced by deleting and
 * lowering recorded draws and running the property on what is left, so any
 * value a property builds gets smaller with no code for its type. The draws of
 * the reduced case, written `3.51.51.51`, are also what replays it. The idea
 * is Hypothesis's (David MacIver) and Blood's (blood-lang.org); no code of
 * either is here.
 *
 * **The result is a small failing case, not a proven smallest one.** Reducing
 * stops after 2,000 cases, and each keeps its copy of the tape until the
 * program ends.
 *
 * **Two limits a property has to know:**
 *
 *   - One that panics ends the program, so nothing reports it and nothing
 *     reduces it. `NISH_PROPERTY_TRACE=1` names the seed it died in.
 *   - A loop that ends only on a draw that is not zero, such as
 *     `while (tape.int(0, 9) === 0) {}`, never ends while a failure is
 *     reduced, because a draw past the end of a reduced tape is 0. Bound it.
 *
 * **Three environment variables change a run**, each read by every property:
 *
 *   - `NISH_PROPERTY_SEEDS=5000` replaces the number of cases, from 1 to
 *     100000.
 *   - `NISH_PROPERTY_REPLAY='<name>=3.51.51.51'` runs that one case of the
 *     property with that name, and skips the others. `<name>=seed.7` generates
 *     the case from seed 7, and reduces it when it fails.
 *   - `NISH_PROPERTY_TRACE=1` prints the property and the seed of each case on
 *     stderr before it runs.
 *
 * A malformed value fails the property rather than being read as something
 * else. Reading them gives a program the `env` capability, and there is no
 * environment to read on wasm32, where the module is refused.
 *
 * **A seed gives the same case everywhere**, compiled or under Node, because
 * the draws come from `std/random`'s `Rng`.
 */
import { Rng } from "nish/random"
import { Suite } from "nish/testing"

/** The largest `i32`, where a count stops rather than wraps. */
const PROPERTY_I32_MAX: i32 = 2147483647

/** 2^32, one more than the largest draw. */
const PROPERTY_TWO_32: f64 = 4294967296.0

/** The most cases `NISH_PROPERTY_SEEDS` may ask for, which bounds what a trace prints. */
const PROPERTY_SEEDS_MAX: f64 = 100000.0

/** How many cases reducing one failure may run, which bounds its time and the tapes it keeps. */
const PROPERTY_SHRINK_CASES: i32 = 2000

/** What starts a line of the trace, so a reader can take those lines out of a program's stderr. */
const PROPERTY_TRACE: string = "nish-property: "

/** Starts a replay that names a seed, where a list of draws starts with a digit. */
const PROPERTY_SEED: string = "seed."

/** The indent `Suite.fail` gives the first line of a detail, for the lines after it. */
const PROPERTY_INDENT: string = "\n      "

/** `a + b` for two counts, or the largest `i32` where the sum is past it. */
const propertyAdd = (a: i32, b: i32): i32 => {
  const sum: f64 = toF64(a) + toF64(b)
  return sum >= 0.0 && sum <= 2147483647.0 ? toI32(sum) : PROPERTY_I32_MAX
}

/**
 * Where a property gets its input. `checkProperty` makes one for each case and
 * hands it over; every value read from it is a draw the module can record,
 * lower and replay, so a property that reads its input from anywhere else
 * cannot be reduced or run again.
 */
export class Tape {
  /** The draws so far when generating, and the ones to give back when replaying. */
  private readonly draws: u32[]
  /** What each read answered, as the report prints it; filled when `explaining`. */
  private readonly shown: string[]
  private readonly rng: Rng
  /** The next draw to give back. */
  private at: i32 = 0
  private readonly replaying: boolean
  private readonly explaining: boolean

  /**
   * A tape that generates its draws from `seed`, or one that gives back those
   * it was made with. A program does not make one: `checkProperty` does. The
   * two arrays stay the caller's, which is how it reads the draws of a case
   * that failed.
   *
   * @param seed the seed the draws come from; not read when replaying.
   * @param draws where generated draws are added, or the draws to give back.
   * @param replaying whether to give back `draws` instead of generating.
   * @param shown where the text of each answered value is added.
   * @param explaining whether to fill `shown`.
   */
  constructor(seed: i32, draws: u32[], replaying: boolean, shown: string[], explaining: boolean) {
    this.rng = new Rng(seed)
    this.draws = draws
    this.shown = shown
    this.replaying = replaying
    this.explaining = explaining
  }

  /**
   * The next draw, a whole number below `span`.
   *
   * A replayed tape has been edited, so it may end early or hold a draw that
   * is too large for this read. Both answer 0, which makes every tape a valid
   * input: nothing has to know how a property lays out its reads.
   */
  private choice(span: f64): u32 {
    let drawn: u32 = 0
    if (this.replaying) {
      const at: i32 = this.at
      const all = this.draws
      if (at >= 0 && at < toI32(all.length)) {
        drawn = all[at]
      }
      this.at = propertyAdd(at, 1)
      return toF64(drawn) < span ? drawn : 0
    }
    const scaled: f64 = Math.floor(this.rng.nextF64() * span)
    if (scaled >= 0.0 && scaled < PROPERTY_TWO_32) {
      drawn = toU32(scaled)
    }
    this.draws.push(drawn)
    return drawn
  }

  /** `int` without the line in the report, for a value that is part of another. */
  private between(lo: i32, hi: i32): i32 {
    if (hi <= lo) {
      return lo
    }
    // In f64, where the span of the whole i32 range is exact.
    const value: f64 = toF64(lo) + toF64(this.choice(toF64(hi) - toF64(lo) + 1.0))
    return value >= -2147483648.0 && value <= 2147483647.0 ? toI32(value) : lo
  }

  /**
   * An integer from `lo` to `hi`, both included. A failure is reduced towards
   * `lo`, so put the simplest value there.
   *
   * @param lo the smallest answer, and the simplest.
   * @param hi the largest answer. At `lo` or below it the answer is `lo`, and
   *   nothing is drawn.
   * @returns an integer from `lo` to `hi`.
   */
  int(lo: i32, hi: i32): i32 {
    const value: i32 = this.between(lo, hi)
    if (this.explaining) {
      this.shown.push(`${value}`)
    }
    return value
  }

  /**
   * True or false with equal chance. A failure is reduced towards `false`.
   *
   * @returns either, from one draw.
   */
  bool(): boolean {
    const value: boolean = this.choice(2.0) > 0
    if (this.explaining) {
      this.shown.push(`${value}`)
    }
    return value
  }

  /**
   * A new array of up to `max` bytes, its length drawn first and then each
   * byte. A failure is reduced towards fewer bytes and towards zeros.
   *
   * @param max the most bytes to answer; 0 or below answers none.
   * @returns an array the caller owns, from 0 to `max` bytes long.
   */
  bytes(max: i32): u8[] {
    const length: i32 = this.between(0, max)
    const out: u8[] = []
    const texts: string[] = []
    for (let i: i32 = 0; i < length; i += 1) {
      const byte: u8 = toU8(this.choice(256.0))
      out.push(byte)
      if (this.explaining) {
        texts.push(`${byte}`)
      }
    }
    if (this.explaining) {
      this.shown.push(`[${texts.join(", ")}]`)
    }
    return out
  }
}

/** `draws` without those from `from` up to `to`. */
const propertyWithout = (draws: readonly u32[], from: i32, to: i32): u32[] => {
  const out: u32[] = []
  for (let i: i32 = 0; i < toI32(draws.length); i += 1) {
    if (i < from || i >= to) {
      out.push(draws[i])
    }
  }
  return out
}

/** `draws` with the one at `at` replaced by `value`. */
const propertyWith = (draws: readonly u32[], at: i32, value: u32): u32[] => {
  const out: u32[] = []
  for (let i: i32 = 0; i < toI32(draws.length); i += 1) {
    out.push(i === at ? value : draws[i])
  }
  return out
}

/** Whether `prop` fails on the case these draws are. */
const propertyFails = (draws: u32[], prop: (t: Tape) => boolean): boolean =>
  !prop(new Tape(0, draws, true, [], false))

/**
 * A smaller tape that `prop` still fails on, starting from one it fails on.
 *
 * Deleting comes first and in long runs, because one deletion of half a tape
 * saves lowering every draw in that half. Lowering then often makes more
 * draws unread, a length being the usual case, so the two repeat until neither
 * finds anything.
 */
const propertyShrink = (failing: u32[], prop: (t: Tape) => boolean): u32[] => {
  let best: u32[] = failing
  let tried: i32 = 0
  let moved = true
  while (moved && tried < PROPERTY_SHRINK_CASES) {
    moved = false
    const half: i32 = toI32(best.length) >> 1
    let run: i32 = half > 1 ? half : 1
    while (run > 0 && tried < PROPERTY_SHRINK_CASES) {
      let from: i32 = 0
      while (from < toI32(best.length) && tried < PROPERTY_SHRINK_CASES) {
        const to: i32 = propertyAdd(from, run)
        const shorter = propertyWithout(best, from, to)
        tried += 1
        if (propertyFails(shorter, prop)) {
          best = shorter
          moved = true
        } else {
          from = to
        }
      }
      run = run >> 1
    }
    for (let k: i32 = 0; k < toI32(best.length) && tried < PROPERTY_SHRINK_CASES; k += 1) {
      let lo: u32 = 0
      let hi: u32 = best[k]
      while (lo < hi && tried < PROPERTY_SHRINK_CASES) {
        // A shift, not a division: under Node a `u32` halved by `/ 2` keeps its fraction.
        const mid: u32 = lo + ((hi - lo) >>> 1)
        const lower = propertyWith(best, k, mid)
        tried += 1
        if (propertyFails(lower, prop)) {
          hi = mid
          best = lower
          moved = true
        } else {
          lo = mid + 1
        }
      }
    }
  }
  return best
}

/** The number `text` spells in decimal digits alone, or -1 when it is anything else. */
const propertyDecimal = (text: string): f64 => {
  const length: i32 = toI32(text.length)
  // Ten digits hold every u32, and a sum of ten digits is exact in f64.
  if (length < 1 || length > 10) {
    return -1.0
  }
  let value: f64 = 0.0
  for (let i: i32 = 0; i < length; i += 1) {
    const digit: i32 = toI32(text.charCodeAt(i)) - 48
    if (digit < 0 || digit > 9) {
      return -1.0
    }
    value = value * 10.0 + toF64(digit)
  }
  return value
}

/** Adds the draw `text` spells to `draws`, or answers false when it is not a `u32`. */
const propertyReadDraw = (text: string, draws: u32[]): boolean => {
  const value: f64 = propertyDecimal(text)
  if (value < 0.0 || value >= PROPERTY_TWO_32) {
    return false
  }
  draws.push(toU32(value))
  return true
}

/** Adds the draws `text` lists to `draws`, or answers false when one is not a `u32`. */
const propertyReadDraws = (text: string, draws: u32[]): boolean => {
  // The tape of a property that fails whatever it reads.
  if (text === "") {
    return true
  }
  let from: i32 = 0
  for (let i: i32 = 0; i < toI32(text.length); i += 1) {
    if (toI32(text.charCodeAt(i)) === 46) {
      // `from` is always inside the text; the test is what proves it.
      if (!(from >= 0 && from <= toI32(text.length) && propertyReadDraw(text.substring(from, i), draws))) {
        return false
      }
      from = propertyAdd(i, 1)
    }
  }
  return propertyReadDraw(text.substring(from), draws)
}

/** Where `text` holds its last `=`, or -1: a name may hold one, and a tape cannot. */
const propertySplit = (text: string): i32 => {
  let found: i32 = -1
  for (let i: i32 = 0; i < toI32(text.length); i += 1) {
    if (toI32(text.charCodeAt(i)) === 61) {
      found = i
    }
  }
  return found
}

/** The draws as a replay spells them, `3.51.51.51`. */
const propertyTape = (draws: readonly u32[]): string => {
  const texts: string[] = []
  for (const draw of draws) {
    texts.push(`${draw}`)
  }
  return texts.join(".")
}

/** `n draws`, or `1 draw`. */
const propertyCount = (n: i32): string => (n === 1 ? "1 draw" : `${n} draws`)

/**
 * Runs the case `draws` are once more to learn its values, and reports it.
 * `how` says how the case was found. A property that passes this time read
 * something the tape does not hold, and saying so saves its author from
 * chasing values that are not the cause.
 */
const propertyReport = (
  suite: Suite,
  name: string,
  how: string,
  draws: u32[],
  prop: (t: Tape) => boolean
): boolean => {
  const shown: string[] = []
  const passed: boolean = prop(new Tape(0, draws, true, shown, true))
  const values: string = toI32(shown.length) > 0 ? shown.join(", ") : "none"
  const lines: string[] = [how, `values ${values}`]
  if (passed) {
    lines.push("it passed when run again, so it depends on more than its tape")
  }
  lines.push(`replay ${name}=${propertyTape(draws)}`)
  return suite.fail(name, lines.join(PROPERTY_INDENT))
}

/** Runs the case of one seed, and reduces and reports it when it fails. */
const propertySeed = (
  suite: Suite,
  name: string,
  seed: i32,
  tracing: boolean,
  prop: (t: Tape) => boolean
): boolean => {
  if (tracing) {
    console.error(`${PROPERTY_TRACE}case ${seed}`)
  }
  const draws: u32[] = []
  if (prop(new Tape(seed, draws, false, [], false))) {
    return true
  }
  if (tracing) {
    console.error(`${PROPERTY_TRACE}shrinking ${seed}`)
  }
  const best = propertyShrink(draws, prop)
  const how = `seed ${seed}, ${propertyCount(toI32(draws.length))} shrunk to ${toI32(best.length)}`
  return propertyReport(suite, name, how, best, prop)
}

/** Runs the one case `token` spells: `seed.<n>`, or the draws of a reported failure. */
const propertyReplay = (
  suite: Suite,
  name: string,
  token: string,
  tracing: boolean,
  prop: (t: Tape) => boolean
): boolean => {
  console.error(`${PROPERTY_TRACE}replayed ${name}`)
  if (token.startsWith(PROPERTY_SEED)) {
    const seed: f64 = propertyDecimal(token.substring(toI32(PROPERTY_SEED.length)))
    if (seed < 0.0 || seed > 2147483647.0) {
      return suite.fail(name, `NISH_PROPERTY_REPLAY names a bad seed: ${token}`)
    }
    return propertySeed(suite, name, toI32(seed), tracing, prop) && suite.pass(name)
  }
  const draws: u32[] = []
  if (!propertyReadDraws(token, draws)) {
    return suite.fail(name, `NISH_PROPERTY_REPLAY has a draw that is not a u32: ${token}`)
  }
  if (!propertyFails(draws, prop)) {
    return suite.pass(name)
  }
  return propertyReport(suite, name, `${propertyCount(toI32(draws.length))} replayed`, draws, prop)
}

/** `checkProperty` less the first and last lines of its trace. */
const propertyRun = (
  suite: Suite,
  name: string,
  runs: i32,
  tracing: boolean,
  prop: (t: Tape) => boolean
): boolean => {
  let cases: i32 = runs
  const seeds: string | null = getenv("NISH_PROPERTY_SEEDS")
  if (seeds !== null) {
    const asked: f64 = propertyDecimal(seeds)
    if (asked < 1.0 || asked > PROPERTY_SEEDS_MAX) {
      return suite.fail(name, `NISH_PROPERTY_SEEDS is not a number from 1 to 100000: ${seeds}`)
    }
    cases = toI32(asked)
  }
  const replay: string | null = getenv("NISH_PROPERTY_REPLAY")
  if (replay !== null) {
    const split: i32 = propertySplit(replay)
    if (split < 0) {
      return suite.fail(name, `NISH_PROPERTY_REPLAY is not <name>=<draws>: ${replay}`)
    }
    if (replay.substring(0, split) !== name) {
      suite.skip(name, "NISH_PROPERTY_REPLAY names another property")
      return true
    }
    return propertyReplay(suite, name, replay.substring(propertyAdd(split, 1)), tracing, prop)
  }
  if (cases < 1) {
    return suite.fail(name, `asked for ${cases} cases, and a property that ran none has shown nothing`)
  }
  for (let seed: i32 = 0; seed < cases; seed += 1) {
    if (!propertySeed(suite, name, seed, tracing, prop)) {
      return false
    }
  }
  return suite.pass(name)
}

/**
 * Checks that `prop` answers `true` for generated inputs, and records one
 * pass or one failure in `suite`. The cases are seeds 0 to `runs - 1`, so a
 * program checks the same ones on every run. The first case that fails is
 * reduced and reported with its values and the line that replays it.
 *
 * A function rather than a method of `Suite`, so a program that has no
 * property does not compile this module.
 *
 * @param suite where the outcome is recorded.
 * @param name the check's name, which a replay finds the property by; give
 *   each property of a program its own.
 * @param runs how many cases to run; `NISH_PROPERTY_SEEDS` replaces it. Below 1
 *   is a failure.
 * @param prop answers whether the property holds for the input it draws. It
 *   runs many times, so it starts from its tape alone each time.
 * @returns false when the property failed, and true when it passed or when
 *   `NISH_PROPERTY_REPLAY` named another one and it was skipped.
 */
export const checkProperty = (suite: Suite, name: string, runs: i32, prop: (t: Tape) => boolean): boolean => {
  const trace: string | null = getenv("NISH_PROPERTY_TRACE")
  const tracing: boolean = trace !== null && trace === "1"
  if (tracing) {
    console.error(`${PROPERTY_TRACE}${name}`)
  }
  const held: boolean = propertyRun(suite, name, runs, tracing, prop)
  if (tracing) {
    console.error(`${PROPERTY_TRACE}done`)
  }
  return held
}
