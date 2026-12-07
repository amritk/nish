# Dates and times

The global `Temporal` gives Nish dates, times of day, exact instants and
durations, under the names and the rules of JavaScript's
[`Temporal`](https://tc39.es/proposal-temporal/docs/). You write
`Temporal.PlainDate.from("2024-02-29")` with no import. Nish implements it in the library module `nish/temporal`, which you can
also import by name
([`export` and `import`](../../reference/language/declarations.md#export-and-import)).
Its reference is [`nish/temporal`](../../reference/temporal.md), and the
global's rules are in the
[language reference](../../reference/language/builtins.md#temporal).

The language has no `Date` object: `Date.now()` is the only member it keeps
([the clock](../../reference/language/builtins.md#the-host-the-wall-clock-entropy-file-times-and-signals)).
For anything beyond a timestamp in milliseconds, use `Temporal`.

A call that can fail returns a `Result` where JavaScript's `Temporal` throws a
`RangeError`: `from`, `of`, and the methods that add, subtract, measure, round
or replace fields. Its `Err` is the text the `RangeError` would carry, and a
function that returns a `Result` passes it up with
[`orReturn()`](../language/errors.md#passing-a-failure-up). So a program that
uses those calls runs natively only. One that uses only the calls that cannot
fail, such as `Temporal.Now.instant()`, `Temporal.PlainDate.compare` and
`toString`, prints the
same lines under Node, whose `Temporal` is the real one.

## Five types

| Type | Holds | Writes as |
| --- | --- | --- |
| `Temporal.PlainDate` | a calendar date, no time, no zone | `2024-01-15` |
| `Temporal.PlainTime` | a time of day | `09:05:00.25` |
| `Temporal.PlainDateTime` | both, still with no zone | `2024-01-15T09:05:00` |
| `Temporal.Instant` | an exact point in time, to the nanosecond | `2024-01-15T09:05:00Z` |
| `Temporal.Duration` | years down to nanoseconds, each field signed | `P1Y2M3DT4H` |

Each name is also a type: `let due: Temporal.PlainDate` is the class
`nish/temporal` exports as `PlainDate`, and a module that imports `PlainDate`
gets the same type.

Every value is immutable: `add` answers a new date rather than changing the one
it was called on. The calendar is ISO 8601, the proleptic Gregorian one that
`toString` writes.

Most examples on this page build with
[`--allow-panics`](cli.md#asking-what-a-program-can-do): `nish/temporal`'s
arithmetic keeps overflow sites no proof removes yet, so a call that reaches
one is refused by default.

<!-- allow-panics: calls `std/temporal.ts` code that keeps panic sites no proof removes yet -->
<!-- nish:ok --allow-panics -->
```ts
const run = (): Result<void, string> => {
  const due: Temporal.PlainDate = Temporal.PlainDate.from("2024-01-31").orReturn();
  const next: Temporal.PlainDate = due.add(Temporal.Duration.from("P1M").orReturn()).orReturn();
  console.log(next.toString()); // 2024-02-29
  console.log(`${next.dayOfWeek} ${next.weekOfYear} ${next.inLeapYear}`); // 4 9 true
  console.log(due.until(next).orReturn().toString()); // P29D
  return Ok();
};

export const main = (): number => {
  const done = run();
  if (done.isErr()) {
    console.error(done.error);
    return 1;
  }
  return 0;
};
```

Adding a month to 31 January gives the last day of February rather than an
error: a day past the end of the new month moves back to its last day. That is
Temporal's `overflow: "constrain"`, the default.

## Reading and writing strings

Each type's `from` reads it: `Temporal.PlainDate.from`,
`Temporal.PlainTime.from`, `Temporal.PlainDateTime.from`,
`Temporal.Duration.from` and `Temporal.Instant.from`. Each type's `of` builds
one from its fields, as JavaScript's `new Temporal.PlainDate(2024, 2, 29)`
does, and checks them: `Temporal.PlainDate.of(2024, 2, 29)`. Through the
global, `of` takes every field the constructor has; imported from
`nish/temporal`, the time fields, such as `plainTimeOf`'s seconds, default to
zero. The imported functions are
`plainDateFrom`, `plainDateOf`, `plainTimeFrom`, `durationOf` and so on,
because a Nish class has no `static` members.

The strings are ISO 8601 with RFC 3339's offsets and RFC 9557's annotations,
exactly as Temporal reads them:

- **Dates** are `2024-01-15`, `20240115`, or a year past four digits with a
  sign, as in `+012345-01-15`.
- **Date-times** use `T`, `t` or a space before the time.
- **Fractions** of a second take up to nine digits after `.` or `,`.
- **An `Instant`** needs `Z` or an offset: `2024-01-15T09:05+01:00`.
- **A `Duration`** is `P1Y2M3W4DT5H6M7.5S`, and its last time field may have a
  fraction, as in `PT1.5H`.

A string that Temporal refuses is an `Err` whose text is the `RangeError`
Temporal would throw, as in
`RangeError: PlainDate: cannot parse "2024-13-45"`. When the reason does not
matter, import the `...OrNull` twin, which answers `null`
instead. Reading a string reaches no panic site, so this example builds
without the flag:

<!-- nish:ok -->
```ts
import { PlainDate, plainDateFromOrNull } from "nish/temporal";

export const main = (): number => {
  const inputs: string[] = ["2024-02-29", "2023-02-29", "2024-01-15T12:00Z"];
  for (const text of inputs) {
    const d: PlainDate | null = plainDateFromOrNull(text);
    console.log(d === null ? `${text}: not a date` : `${text}: ${d.toString()}`);
  }
  return 0;
};
```

The last input is refused because a `Z` names an exact time in UTC, and a
`PlainDate` has no zone to read one into.

When the reason matters, read the `Err`. `plainDateFrom` reads a string,
`plainDateOf` checks the fields, and a date's `add` refuses a sum that leaves
Temporal's range, which runs from -271821-04-19 to +275760-09-13:

<!-- allow-panics: calls `std/temporal.ts` code that keeps panic sites no proof removes yet -->
<!-- nish:ok --allow-panics -->
```ts
import { Duration, PlainDate, durationOf, plainDateFrom, plainDateOf } from "nish/temporal";

const show = (r: Result<PlainDate, string>): void => {
  console.log(r.ok ? r.value.toString() : r.error);
};

const run = (): Result<void, string> => {
  show(plainDateFrom("2024-13-45")); // RangeError: PlainDate: cannot parse "2024-13-45"
  show(plainDateOf(2023, 2, 29)); // RangeError: PlainDate: day 29 is outside 1 to 28
  const last: PlainDate = plainDateOf(275760, 9, 13).orReturn();
  const day: Duration = durationOf(0, 0, 0, 1).orReturn();
  show(last.add(day)); // RangeError: PlainDate: the date is outside Temporal's range
  return Ok();
};

export const main = (): number => {
  const done = run();
  if (done.isErr()) {
    console.error(done.error);
    return 1;
  }
  return 0;
};
```

## Arithmetic and differences

Here is what `add` and `subtract` do to each type:

- **`PlainDate`** moves by the years and months first, constraining the day,
  then by the weeks and days. Time fields count only as whole days.
- **`PlainTime`** wraps past midnight and ignores days.
- **`PlainDateTime`** moves the time first, carrying whole days into the date.
- **`Instant`** takes hours and smaller units only, because a day is not
  always 24 hours once a zone is involved.

`until` and `since` answer a `Duration` in the units Temporal's default
gives: days for a date or a date-time, hours for a time, and seconds for an
instant.

<!-- allow-panics: calls `std/temporal.ts` code that keeps panic sites no proof removes yet -->
<!-- nish:ok --allow-panics -->
```ts
const run = (): Result<void, string> => {
  const start = Temporal.PlainDateTime.from("2024-01-15T09:00").orReturn();
  const end = start.add(Temporal.Duration.from("PT39H30M").orReturn()).orReturn();
  console.log(end.toString()); // 2024-01-17T00:30:00
  console.log(start.until(end).orReturn().toString()); // P1DT15H30M

  const sent = Temporal.Instant.from("2024-01-15T09:05:00Z").orReturn();
  const seen = Temporal.Instant.from("2024-01-15T10:06:01.5+01:00").orReturn();
  console.log(sent.until(seen).orReturn().toString()); // PT61.5S
  return Ok();
};

export const main = (): number => {
  const done = run();
  if (done.isErr()) {
    console.error(done.error);
    return 1;
  }
  return 0;
};
```

Each type also has `equals` and a `compare` (`Temporal.PlainDate.compare`, and
so on) that answers -1, 0 or 1, which is the comparator an array's `sort` takes.
Durations add with `add`, which balances the result up to the larger of the
two's largest unit (`P1D` plus `PT25H` is `P2DT1H`). A duration with years,
months or weeks cannot be added or compared that way, because how long a
month is depends on which one, so `Temporal.Duration.compare` answers a
`Result` whose `Err` says so.

## A month, or a day of the year

Two more types hold part of a date. `PlainYearMonth` is a month of a year,
`2024-01`, for a billing period or a card's expiry. `PlainMonthDay` is a day
with no year, `12-25`, for a birthday or a holiday. Import both from
`nish/temporal`; the global `Temporal` does not have them yet.

<!-- allow-panics: calls `std/temporal.ts` code that keeps panic sites no proof removes yet -->
<!-- nish:ok --allow-panics -->
```ts
import { PlainMonthDay, PlainYearMonth, durationOf, plainMonthDayFrom, plainYearMonthFrom } from "nish/temporal";

const run = (): Result<void, string> => {
  const start: PlainYearMonth = plainYearMonthFrom("2024-01").orReturn();
  const due: PlainYearMonth = start.add(durationOf(1, 2).orReturn()).orReturn(); // a year and two months
  console.log(due.toString()); // 2025-03
  console.log(`${due.daysInMonth} ${start.inLeapYear}`); // 31 true
  console.log(start.until(due).orReturn().toString()); // P1Y2M
  console.log(due.toPlainDate(31).orReturn().toString()); // 2025-03-31

  const leapDay: PlainMonthDay = plainMonthDayFrom("02-29").orReturn();
  console.log(leapDay.toPlainDate(2023).orReturn().toString()); // 2023-02-28
  return Ok();
};

export const main = (): number => {
  const done = run();
  if (done.isErr()) {
    console.error(done.error);
    return 1;
  }
  return 0;
};
```

A `PlainYearMonth` adds and subtracts years and months only: a duration with
weeks, days or time is an `Err`. `until` and `since` answer
years and months, `plainYearMonthCompare` orders two, and `toPlainDate` takes
the day. A `PlainMonthDay` has `monthCode` and `day`, and takes any day of a
leap year, so `02-29` is one; its `toPlainDate` takes the year and moves a day
that year lacks back to the month's last. Both read a whole date too, and keep
only their part: `plainYearMonthFrom("2024-01-15")` is `2024-01`.

## Options

`until`, `since`, `round`, `Duration`'s `total` and `with` take an options
object, as in Temporal. Write only the fields you change; each one you leave
out keeps Temporal's default:

- **`until` and `since`** take `largestUnit`, `smallestUnit`,
  `roundingIncrement` and `roundingMode` (Temporal's nine modes, `trunc` by
  default).
- **`round`** takes `smallestUnit`, which it needs, and `roundingIncrement`
  and `roundingMode` (`halfExpand` by default). A `Duration` also takes
  `largestUnit`, and needs one of the two units.
- **`total`** takes the `unit` to count in.
- **`with`** takes the fields to replace, such as `{ day: 1 }`, then
  `{ overflow: "reject" }` to answer an `Err` for a day past the month's end
  instead of constraining it.

A unit, mode or increment Temporal refuses is an `Err` with its `RangeError`
text. A
`Duration` with years, months or weeks needs `relativeTo` to round or total,
which this module does not have yet, so its `round` and `total` work in days
and smaller.

<!-- allow-panics: calls `std/temporal.ts` code that keeps panic sites no proof removes yet -->
<!-- nish:ok --allow-panics -->
```ts
const run = (): Result<void, string> => {
  const start = Temporal.PlainDate.from("2024-01-15").orReturn();
  const end = Temporal.PlainDate.from("2024-03-20").orReturn();
  console.log(start.until(end).orReturn().toString()); // P65D
  console.log(start.until(end, { largestUnit: "month" }).orReturn().toString()); // P2M5D
  const months = start.until(end, { smallestUnit: "month", roundingMode: "halfExpand" }).orReturn();
  console.log(months.toString()); // P2M

  const t = Temporal.PlainTime.from("13:47:31").orReturn();
  console.log(t.round({ smallestUnit: "minute" }).orReturn().toString()); // 13:48:00
  console.log(Temporal.Duration.from("PT1H30M").orReturn().total({ unit: "minute" }).orReturn()); // 90

  const last = Temporal.PlainDate.from("2024-01-31").orReturn();
  console.log(last.with({ month: 2 }).orReturn().toString()); // 2024-02-29
  return Ok();
};

export const main = (): number => {
  const done = run();
  if (done.isErr()) {
    console.error(done.error);
    return 1;
  }
  return 0;
};
```

## Time zones

A `ZonedDateTime` is an exact instant read in a time zone: the date and time a
clock there shows, its offset, and the zone's id. Import it from
`nish/temporal`; the global `Temporal.ZonedDateTime` is not there yet.
`zonedDateTimeFrom` reads a string with the zone in brackets, and
`PlainDate.toZonedDateTime`, `PlainDateTime.toZonedDateTime` and
`Instant.toZonedDateTimeISO` place a value in a zone:

<!-- allow-panics: calls `std/temporal.ts` code that keeps panic sites no proof removes yet -->
<!-- nish:ok --allow-panics -->
```ts
import { ZonedDateTime, durationOf, zonedDateTimeFrom } from "nish/temporal";

const run = (): Result<void, string> => {
  // 02:30 does not exist that night in New York: the clocks skip to 03:00.
  const z: ZonedDateTime = zonedDateTimeFrom("2024-03-10T02:30:00[America/New_York]").orReturn();
  console.log(z.toString()); // 2024-03-10T03:30:00-04:00[America/New_York]
  console.log(`${z.hoursInDay}`); // 23
  const next: ZonedDateTime = z.add(durationOf(0, 0, 0, 1).orReturn()).orReturn(); // one day
  console.log(next.toString()); // 2024-03-11T03:30:00-04:00[America/New_York]
  console.log(z.withTimeZone("UTC").orReturn().toString()); // 2024-03-10T07:30:00+00:00[UTC]
  return Ok();
};

export const main = (): number => {
  const done = run();
  if (done.isErr()) {
    console.error(done.error);
    return 1;
  }
  return 0;
};
```

A zone is `UTC`, a fixed offset such as `+05:30`, or an IANA id such as
`Europe/Paris`. A local time a zone skips or repeats is resolved as Temporal's
default, `disambiguation: "compatible"`, does: a skipped time moves forward by
the gap, and a repeated one takes the earlier instant. Days and larger units
move the clock time, so a day can be 23 or 25 hours; hours and smaller units
move the instant. `until` and `since` answer hours and smaller, and work
between two zones.

An IANA zone is read from its TZif file in the directory `TZDIR` names, or
`/usr/share/zoneinfo` when it is unset, each time a string or a call names it.
A program that does so needs the `env` and `fs.read`
[capabilities](cli.md#asking-what-a-program-can-do), and a zone the directory
lacks is an `Err`, or `null` from `zonedDateTimeFromOrNull`. The value
keeps its zone, so arithmetic on it reads no file.

A `wasm32` build has no zone files to read, and a `--deterministic` build may
not read them, since they differ between hosts. Both refuse a program that
reaches the host's zone database, with an error that names the flag that
fixes it: `--embed-tzdata` compiles every IANA zone into the program, and
`--embed-tzdata=named` only the zones its source names in a string or a `[...]`
annotation, folded as the library folds a zone id. The embedded zones are the
tzdata release the compiler ships, not the host's, and a program built with
the flag reads no file and needs no capability to resolve a zone. Under
`named`, a zone built at run time, such as `"Asia/" + city`, is not embedded,
and resolving it is an `Err` that names `--embed-tzdata`. A native build
may use the flag too:

```sh
nish app.ts --target wasm32 -o build/app.ir/ --embed-tzdata=named
```

## The current time

`Temporal.Now.instant()` is the wall clock, to the nanosecond the system
reports. It needs the `clock` capability, as `Date.now()` does.
`Temporal.Instant.fromEpochMilliseconds(Date.now())` gives the same instant to
the millisecond, as a `Result` that refuses a fraction or a value outside
Temporal's range.

`nish/temporal` also has the rest of `Temporal.Now` as free functions:
`nowZonedDateTimeISO`, `nowPlainDateTimeISO`, `nowPlainDateISO` and
`nowPlainTimeISO` read the clock once and answer it in the zone they are
given, and `nowTimeZoneId` answers the system's own zone. With no argument,
or with `""`, the Now functions use that local zone. They answer a `Result`,
because a zone they are given may not be one: `"Nowhere/Zone"` is an `Err`,
as it is in a `ZonedDateTime` string:

<!-- allow-panics: calls `std/temporal.ts` code that keeps panic sites no proof removes yet -->
<!-- nish:ok --allow-panics -->
```ts
import { nowPlainDateISO, nowTimeZoneId, nowZonedDateTimeISO } from "nish/temporal";

const run = (): Result<void, string> => {
  console.log(nowTimeZoneId()); // America/New_York, say
  console.log(nowZonedDateTimeISO().orReturn().toString()); // the time here, with its offset and zone
  console.log(nowPlainDateISO("Asia/Tokyo").orReturn().toString()); // today's date in Tokyo
  return Ok();
};

export const main = (): number => {
  const done = run();
  if (done.isErr()) {
    console.error(done.error);
    return 1;
  }
  return 0;
};
```

The local zone is the zone `TZ` names, as `America/New_York` or
`:America/New_York`. When `TZ` is unset, or is not a zone name that loads, it
is the zone the `/etc/localtime` link points at, read from its path after
`/zoneinfo/`; when that does not load either, it is `UTC`. A path, an offset
such as `+05:30` or a POSIX rule with its rule part, such as
`EST5EDT,M3.2.0,M11.1.0`, in `TZ` is skipped, so finding the local zone never
fails. A bare `EST5EDT` is a zone name, and is used where the system has that
zone file. Reading it needs the `env` and
`fs.read` capabilities, and the Now functions also need `clock`.

## What the compiler refuses

The global is the part of `Temporal` that `nish/temporal` implements. A call
outside it does not compile, and the error names the spelling that does:

- **A property bag where a value goes, or an options argument to `from`**,
  as in `Temporal.PlainDate.from({ year: 2024, month: 2, day: 29 })` or
  `d.add({ days: 1 })`. Write the fields or the string form,
  `Temporal.PlainDate.of(2024, 2, 29)` or `Temporal.Duration.from("P1D")`.
- **A string where Temporal would parse one**, as in `d.add("P1D")`. Write
  `d.add(Temporal.Duration.from("P1D").orReturn())`.
- **A member the global does not have**, such as `Temporal.ZonedDateTime`
  (import `ZonedDateTime` from `nish/temporal`) or
  `Temporal.Now.plainDateISO()` (import `nowPlainDateISO` from `nish/temporal`).
- **`new Temporal.X(...)`**, because a constructor cannot answer an `Err`.
  The error names `Temporal.X.of(...)`, which checks the same fields and
  returns a `Result`. `new Temporal.Instant` takes a `bigint` in JavaScript,
  so its error also names `Temporal.Instant.fromEpochMilliseconds`.

<!-- nish:err NL2830 -->
```ts
const run = (): Result<void, string> => {
  const d = Temporal.PlainDate.from("2024-02-29").orReturn();
  console.log(d.add("P1D").orReturn().toString()); // refused: pass a `Temporal.Duration`
  return Ok();
};

export const main = (): number => (run().isErr() ? 1 : 0);
```


## What it does not do yet

These parts of `Temporal` are not in this module yet:

- **Time zones on the global.** `ZonedDateTime` is imported from
  `nish/temporal` only. An `Instant`
  writes itself in UTC, and a bracketed zone in an `Instant` string is read
  and then ignored, as Temporal does. `Temporal.Now.zonedDateTimeISO` and
  the other zoned `Temporal.Now` members are missing from the global: import
  `nowZonedDateTimeISO` and its siblings from `nish/temporal`.
- **Some options.** `ZonedDateTime` has no `with` and takes no
  `disambiguation`, and a `Duration`'s `round` and `total` take no
  `relativeTo`, so they cannot work in years, months or weeks.
- **Zone aliases in `until` and `since`.** Two `ZonedDateTime`s compare
  their zones by name, so `US/Eastern` and `America/New_York`, which
  Temporal treats as one zone, count as two: a `largestUnit` of a day or
  more is an `Err`, as it is for different zones.
- **The least `i32` as a `with` field.** That value marks a field left out,
  so it reads as absent: `with({ year: -2147483648, month: 1 })` keeps the
  year, and `with({ year: -2147483648 })` alone is an `Err` with Temporal's
  `TypeError` text (name at least one field to change). Temporal raises a `RangeError` for
  that year, and constrains `{ hour: -2147483648 }` on a `PlainTime` to
  `00:00`.
- **Other calendars.** Only `iso8601` is read: a `[u-ca=japanese]` annotation
  is refused by `plainDateFrom` and `plainDateTimeFrom`. `instantFrom` and
  `plainTimeFrom` ignore it, as Temporal does, because neither type holds a
  calendar.
- **`PlainYearMonth` and `PlainMonthDay` on the global.** Import them from
  `nish/temporal`.
- **Formatting for a locale.** `toLocaleString()` answers what `toString()`
  does on every type, which ECMA-262 allows an engine without locale data.
  Node's formats for the locale, so its line differs.
- **`epochNanoseconds`,** which is a `bigint` in JavaScript and holds any
  `Instant`. An `Instant` and a `ZonedDateTime` have `epochMilliseconds`, and
  the method `epochNanosecondsI64()`, the nanoseconds since 1970 as an `i64`
  (a `bigint` to a JavaScript host), in a `Result`. It is exact from
  1677-09-21T00:12:43.145224192Z to 2262-04-11T23:47:16.854775807Z, the range
  an `i64` holds, and an `Err` outside it rather than wrapping.
- **Constructors.** Each type's `of` takes the fields Temporal's constructor
  does, and returns a `Result`; `new` is refused. `instantOf(seconds,
  nanoseconds)` is `nish/temporal`'s own, since Temporal's constructor takes
  a `bigint`.
- **The least `i64` as `microseconds` or `nanoseconds`.** `durationOf`
  refuses it with an `Err`, because its negation does not fit in an `i64`, so
  `negated()` and `abs()` could not answer it. Temporal takes it, as a
  JavaScript number.
