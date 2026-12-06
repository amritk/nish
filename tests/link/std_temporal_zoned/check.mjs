// The Node half of tests/link/std_temporal_zoned: `judge` answers every case
// of vectors.ts with the JavaScript engine's own `Temporal`, whose zones come
// from its ICU tzdata rather than from a zoneinfo directory, and compares each
// with its line of expected.out. tests/run.js calls it, and skips it when the
// Node it runs under has no `Temporal` (Node 26 ships one; CI's does).
import fs from "node:fs"

/** The cases of vectors.ts, read from its source: every string in its array. */
const cases = () => {
  const text = fs.readFileSync(new URL("vectors.ts", import.meta.url), "utf8")
  const body = text.slice(text.indexOf("=> ["))
  return [...body.matchAll(/^ {2}"([^"]*)",$/gm)].map((m) => m[1])
}

/** The fields of a moment, in the order main.ts writes them. */
const fields = (z) =>
  `${z.year} ${z.month} ${z.day} ${z.hour} ${z.minute} ${z.second} ${z.millisecond} ${z.microsecond} ${z.nanosecond} ${z.dayOfWeek} ${z.dayOfYear} ${z.weekOfYear} ${z.offset} ${z.offsetNanoseconds} ${z.epochMilliseconds} ${z.hoursInDay} ${z.timeZoneId}`

/**
 * The options a case spells as `key=value,key=value`, as the object `Temporal`
 * takes: a whole-number value is a number, any other a string.
 */
const options = (text) =>
  Object.fromEntries(
    text
      .split(",")
      .filter((item) => item.length > 0)
      .map((item) => {
        const [key, value] = item.split("=")
        return [key, /^-?[0-9]+$/.test(value) ? Number(value) : value]
      })
  )

/** The difference options a case spells, or none when it spells none. */
const difference = (text) => (text.length === 0 ? undefined : options(text))

/** What the case answers under `Temporal`, written as main.ts writes it. */
const answer = (T, op, a, b, c) => {
  const zoned = (s) => T.ZonedDateTime.from(s)
  const duration = (s) => T.Duration.from(s)
  const transition = (z) => (z === null ? "null" : z.toString())
  switch (op) {
    case "zdt":
      try {
        return zoned(a).toString()
      } catch (e) {
        if (e instanceof RangeError) {
          return "RangeError"
        }
        throw e
      }
    case "zdt.locale":
      // Node's toLocaleString formats for a locale; this module's answers
      // what toString does, so the engine's toString is the answer.
      return zoned(a).toString()
    case "zdt.fields":
      return fields(zoned(a))
    case "zdt.hoursInDay":
      return `${zoned(a).hoursInDay}`
    case "zdt.startOfDay":
      return zoned(a).startOfDay().toString()
    case "zdt.next":
      return transition(zoned(a).getTimeZoneTransition("next"))
    case "zdt.previous":
      return transition(zoned(a).getTimeZoneTransition("previous"))
    case "zdt.add":
      return zoned(a).add(duration(b)).toString()
    case "zdt.subtract":
      return zoned(a).subtract(duration(b)).toString()
    case "zdt.until":
      return zoned(a).until(zoned(b), difference(c)).toString()
    case "zdt.since":
      return zoned(a).since(zoned(b), difference(c)).toString()
    case "zdt.compare":
      return `${T.ZonedDateTime.compare(zoned(a), zoned(b))}`
    case "zdt.equals":
      return `${zoned(a).equals(zoned(b))}`
    case "zdt.withTimeZone":
      return zoned(a).withTimeZone(b).toString()
    case "zdt.toInstant":
      return zoned(a).toInstant().toString()
    case "zdt.epochNanoseconds":
      return `${zoned(a).epochNanoseconds}`
    case "zdt.toPlainDateTime":
      return zoned(a).toPlainDateTime().toString()
    case "instant.zoned":
      return T.Instant.from(a).toZonedDateTimeISO(b).toString()
    case "date.zoned":
      return T.PlainDate.from(a).toZonedDateTime(b).toString()
    case "datetime.zoned":
      return T.PlainDateTime.from(a).toZonedDateTime(b).toString()
    case "zdt.round":
      return zoned(a).round(options(b)).toString()
    default:
      return `unknown operation ${op}`
  }
}

/**
 * The cases where the engine's `Temporal` is known to answer otherwise than
 * this module, each with the engine's answer and why. A case here is held to
 * that answer instead of expected.out's, so when the engine changes the check
 * fails and names it, and the entry is reconsidered rather than left behind.
 * Empty: no case is known to differ.
 */
const ENGINE_DIFFERENCES = new Map()

/**
 * The cases whose `Temporal` answer differs from expected.out, as
 * `case: Temporal says X, expected.out says Y`; empty when every one agrees,
 * the known differences above by the engine's recorded answer. `T` is the
 * engine's `Temporal`.
 */
export const judge = (T) => {
  const want = fs
    .readFileSync(new URL("expected.out", import.meta.url), "utf8")
    .split("\n")
    .filter((l) => l.length > 0)
  const all = cases()
  const problems = []
  if (want.length !== all.length) {
    problems.push(`vectors.ts has ${all.length} cases and expected.out ${want.length} lines`)
  }
  for (const c of ENGINE_DIFFERENCES.keys()) {
    if (!all.includes(c)) {
      problems.push(`${c}: ENGINE_DIFFERENCES names a case vectors.ts no longer has`)
    }
  }
  all.forEach((c, i) => {
    const [op, a = "", b = "", opts = ""] = c.split("|")
    let got
    try {
      got = answer(T, op, a, b, opts)
    } catch (e) {
      got = `threw ${e}`
    }
    const known = ENGINE_DIFFERENCES.get(c)
    if (known !== undefined) {
      if (got !== known.engine) {
        problems.push(
          `${c}: Temporal says ${got}, not the ${known.engine} ENGINE_DIFFERENCES records (${known.why}); reconsider the entry`
        )
      }
      return
    }
    const line = `${c} => ${got}`
    if (want[i] !== line) {
      problems.push(`${c}: Temporal says ${got}, expected.out says ${(want[i] ?? "").slice(c.length + 4)}`)
    }
  })
  return { count: all.length, problems }
}
