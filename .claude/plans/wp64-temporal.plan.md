---
name: WP64 — Temporal, dates, times and time zones
overview: The ISO core ships as nish/temporal and is checked against Node's own Temporal. Left are the global Temporal, ZonedDateTime with IANA zones, option bags, PlainYearMonth and PlainMonthDay, and the wasm profile with an embedded time zone database.
spec: docs/wp64-temporal.md
priority: -30
labels: [ready]
issue: 1870
stages:
  - id: s2-global
    title: WP64 S2 — the global Temporal bound to nish/temporal
    goal: Temporal.X.from, new Temporal.X and Temporal.Now resolve to nish/temporal, a dotted type name Temporal.PlainDate is accepted, and the differential corpus runs under Node's Temporal.
    verification: node tests/run.js temporal && node tests/run.js wasi && node tests/run.js performance && npm run check && npm run lint
    status: pending
    issue: 1881
    todos:
      - id: s2-checker
        content: Bind the Temporal global to nish/temporal as Math.atan2 is bound and accept a dotted type reference in src/ — see WP64 S2 — the global Temporal bound to nish/temporal
        status: pending
      - id: s2-dts
        content: Declare the subset in runtime/nish.d.ts and diagnose calls outside it (an option bag, an object argument) naming the supported spelling — see WP64 S2 — the global Temporal bound to nish/temporal
        status: pending
      - id: s2-docs
        content: Add differential programs under Node's Temporal, the LANGUAGE.md rule, the cookbook entry and the guide page — see WP64 S2 — the global Temporal bound to nish/temporal
        status: pending
  - id: s3-tzif
    title: WP64 S3a — the TZif and POSIX TZ zone reader with its security record
    goal: A new std/temporal-tzif.ts turns TZif v1 to v4 bytes and their POSIX TZ footer into a zone that answers the offset at an instant and the candidate instants of a wall time, fail-closed on malformed input, fuzzed and recorded.
    verification: node tests/run.js temporal && bash scripts/fuzz.sh --replay && node scripts/security-scope.mjs && npm run check && npm run lint && npm run lint:dead
    issue: 2610
    todos:
      - id: s3a-reader
        content: Add the TZif v1 to v4 parser with its caps on size and counts to std/temporal-tzif.ts — see WP64 S3a — the TZif and POSIX TZ zone reader with its security record
        status: pending
      - id: s3a-posix
        content: Add the POSIX TZ rule parser and evaluator (Jn, n, Mm.w.d, v3 hours, southern wrap) to std/temporal-tzif.ts — see WP64 S3a — the TZif and POSIX TZ zone reader with its security record
        status: pending
      - id: s3a-lookup
        content: Add offsetAt and the wall-time candidates query, the zone path resolver that refuses dot components, and the wasm32 check — see WP64 S3a — the TZif and POSIX TZ zone reader with its security record
        status: pending
      - id: s3a-fixtures
        content: Add tests/link/std_temporal_tzif with fat and slim zic fixtures and the vectors that hold them equal — see WP64 S3a — the TZif and POSIX TZ zone reader with its security record
        status: pending
      - id: s3a-security
        content: Write docs/security/temporal-tz.md, its index and Fuzzed rows, the tzif fuzz target and its malformed corpus — see WP64 S3a — the TZif and POSIX TZ zone reader with its security record
        status: pending
  - id: s3-zoned
    title: WP64 S3b — ZonedDateTime over UTC, offset and IANA zones
    goal: ZonedDateTime exists in nish/temporal with Temporal's default disambiguation and offset handling, and every case of a new vector table answers as Node's Temporal does.
    verification: node tests/run.js temporal && node tests/run.js wasi && npm run check && npm run lint && npm run lint:dead && node scripts/gen-reference.mjs --check
    status: pending
    issue: 1897
    todos:
      - id: s3b-type
        content: Add the ZonedDateTime class, zonedDateTimeFrom and its OrNull twin, compare, fields, offset and toString to std/temporal.ts — see WP64 S3b — ZonedDateTime over UTC, offset and IANA zones
        status: pending
      - id: s3b-resolve
        content: Implement the disambiguation and offset resolution internally with all four modes and expose only Temporal's defaults — see WP64 S3b — ZonedDateTime over UTC, offset and IANA zones
        status: pending
      - id: s3b-arith
        content: Add add, subtract, until, since, withTimeZone, startOfDay, hoursInDay and getTimeZoneTransition to ZonedDateTime — see WP64 S3b — ZonedDateTime over UTC, offset and IANA zones
        status: pending
      - id: s3b-convert
        content: Add Instant.toZonedDateTimeISO, PlainDate and PlainDateTime toZonedDateTime, and the toInstant and toPlain conversions — see WP64 S3b — ZonedDateTime over UTC, offset and IANA zones
        status: pending
      - id: s3b-tests
        content: Add tests/link/std_temporal_zoned with vendored zoneinfo, its check.mjs against Node's Temporal, and the bench workloads — see WP64 S3b — ZonedDateTime over UTC, offset and IANA zones
        status: pending
  - id: s3-now
    title: WP64 S3c — the local time zone, Temporal.Now and the docs
    goal: nowTimeZoneId reads TZ or the /etc/localtime link fail-closed with UTC as the fallback, the Now ISO functions answer in that zone, and the capabilities, guide and design note say so.
    verification: node tests/run.js temporal && node tests/run.js caps && npm run check && npm run lint && node docs/check-links.mjs && node scripts/gen-reference.mjs --check
    issue: 2611
    todos:
      - id: s3c-local
        content: Add nowTimeZoneId with its TZ and /etc/localtime rules to std/temporal.ts — see WP64 S3c — the local time zone, Temporal.Now and the docs
        status: pending
      - id: s3c-now
        content: Add nowZonedDateTimeISO, nowPlainDateTimeISO, nowPlainDateISO and nowPlainTimeISO — see WP64 S3c — the local time zone, Temporal.Now and the docs
        status: pending
      - id: s3c-caps
        content: Pin the env and fs.read capabilities of a zone-reading program and none for a PlainDate-only one in tests/link expected.caps.json — see WP64 S3c — the local time zone, Temporal.Now and the docs
        status: pending
      - id: s3c-docs
        content: Update the dates-and-times guide page, the std/README row, docs/wp64-temporal.md sections 6 and 8, and the security record — see WP64 S3c — the local time zone, Temporal.Now and the docs
        status: pending
  - id: s4-option-bags
    title: WP64 S4 — option bags for until, since, round, total and with
    goal: largestUnit, smallestUnit and rounding options work for until, since, round, total and with, in a spelling the owner chose for option-bag layout.
    verification: node tests/run.js temporal && npm run check && npm run lint
    status: pending
    labels: [needs-decision]
    issue: 1977
    todos:
      - id: s4-layout
        content: Implement the chosen option-bag layout and the units and rounding in std/temporal — see WP64 S4 — option bags for until, since, round, total and with
        status: pending
      - id: s4-tests
        content: Add differential cases under Node's Temporal for each option and the docs — see WP64 S4 — option bags for until, since, round, total and with
        status: pending
  - id: s5-yearmonth
    title: WP64 S5 — PlainYearMonth, PlainMonthDay and toLocaleString as toString
    goal: PlainYearMonth and PlainMonthDay exist with Temporal's parsing and arithmetic, and toLocaleString answers as toString.
    verification: node tests/run.js temporal && npm run lint
    status: pending
    issue: 1978
    todos:
      - id: s5-types
        content: Add PlainYearMonth and PlainMonthDay and toLocaleString as toString in std/temporal — see WP64 S5 — PlainYearMonth, PlainMonthDay and toLocaleString as toString
        status: pending
  - id: s6-wasm-tzdb
    title: WP64 S6 — the wasm profile and an embedded time zone database
    goal: Temporal works under the wasm profile with an embedded time zone database, with deterministic builds either embedding or refusing IANA zones.
    verification: node tests/run.js temporal && node tests/run.js wasi && npm run lint
    status: pending
    labels: [needs-decision]
    issue: 1979
    todos:
      - id: s6-embed
        content: Embed the time zone database for the wasm profile and decide the default for native builds in std/temporal — see WP64 S6 — the wasm profile and an embedded time zone database
        status: pending
---

# WP64 — Temporal, dates, times and time zones

## Context
S1 landed: the ISO core as `nish/temporal` (`PlainDate`, `PlainTime`, `PlainDateTime`, `Duration`, `Instant`), 214 cases in `tests/link/std_temporal` checked natively and against Node's `Temporal`; see [the design note](../../docs/wp64-temporal.md). Spec: [design note §6](../../docs/wp64-temporal.md#6-stages). S3 does not depend on S2 and can land first; it is three PRs, S3a, S3b and S3c, in that order. Non-ISO calendars, localized formatting and leap seconds are not planned.

## WP64 S2 — the global Temporal bound to nish/temporal
The checker binds `Temporal.PlainDate.from(...)`, `new Temporal.PlainDate(...)`, `Temporal.Now.instant()` and the rest to `nish/temporal`, as it binds `Math.atan2`; a dotted type reference is accepted where only an enum member may be named with a dot today; `runtime/nish.d.ts` declares the subset; a call outside the subset gets a diagnostic naming the supported spelling; the differential corpus runs under Node's real `Temporal`. Ships the LANGUAGE.md rule, cookbook entry and guide page. Run `wasi` and `performance` since it touches `src/`.
Likely files: `src/` builtin binding, `runtime/nish.d.ts`, `docs/LANGUAGE.md`, `docs/guide/`.

## Time zones (S3): approach
S3 was one stage; it is now three PRs, landed in order, because the zone reader is attacker-facing and is reviewed on its own, `ZonedDateTime` is the bulk of the API, and the local-zone lookup is what adds `env` to a program. What the research settled:

| Question | Answer, and why |
| --- | --- |
| Where the zone code lives | A new [`std/temporal-tzif.ts`](../../std/temporal-tzif.ts) for the bytes-to-zone half; [`std/temporal.ts`](../../std/temporal.ts) (3,567 lines) gains only `ZonedDateTime` and the `Now` functions. The parser is fuzzed alone, as `tests/fuzz/targets/*.ts` drive one module each. |
| A cache of parsed zones | None: module state cannot hold a pointer ([LANGUAGE.md](../../docs/LANGUAGE.md), top-level `let` is refused). Each `ZonedDateTime` holds its parsed zone, and every value derived from it (`add`, `with…`, `startOfDay`) shares it, so a file is read once per `…From(id)` and never per operation. |
| Which zone ids are files | Only an id that `temporalIsTimeZoneName` ([`std/temporal.ts:1453`](../../std/temporal.ts)) accepts *and* that has no `.` or `..` component; that grammar admits both today, so the path check is its own guard, fail-closed. The file is `$TZDIR` (or `/usr/share/zoneinfo`) `+ "/" + id`. `UTC` and offset ids (`+05:30`) never touch the file system. |
| Id case | Temporal answers the case-normalized IANA id (`america/new_york` → `America/New_York`). An exact-case miss is retried by matching each path component case-insensitively against `readdirSync`. Links keep the id the caller gave, as Temporal now does. |
| `$TZ` forms | `Name` and `:Name` are looked up as ids. An absolute path, a POSIX rule string (`EST5EDT,M3.2.0,M11.1.0`) or anything else falls through to `/etc/localtime`, then `UTC`. Refusing paths keeps `$TZ` from naming an arbitrary file. |
| `/etc/localtime` | `realpathSync`, then the part after the last `/zoneinfo/`; a target outside a `zoneinfo/` directory is not used (falls back to `UTC`). |
| Disambiguation and `offset` | Implemented in full (`compatible`, `earlier`, `later`, `reject`; `use`, `ignore`, `prefer`, `reject`) as `DisambiguatePossibleEpochNanoseconds` and `InterpretISODateTimeOffset` do, but exposed only with Temporal's defaults until S4 settles option bags (OQ1): `compatible` everywhere, `offset: "reject"` in `from`. |
| wasm32 | Has no `readFileBytesSync` ([LANGUAGE.md](../../docs/LANGUAGE.md), "readFileBytesSync"). `UTC` and offset zones work there; an IANA id is a `RangeError` until S6 embeds the database. S3a confirms a wasm32 build of `tests/link/std_temporal` (which names no zone) still compiles with the import in place; if an unreachable `readFileBytesSync` is refused on wasm32, the file read moves behind its own module that only the IANA path imports. |
| The test oracle | Node 26's `Temporal` reads ICU's bundled tz data, not `/usr/share/zoneinfo`, and the two can disagree for a recent rule change. So each zoned test case reads only vendored TZif files, built by `zic` from a pinned tzdata release (public domain; a `THIRD_PARTY_NOTICES.md` row), and its vectors use transitions before 2026 and rules unchanged since 2007 (US, EU) or fixed (`Asia/Kolkata`, `Australia/Lord_Howe`'s half hour). |

## WP64 S3a — the TZif and POSIX TZ zone reader with its security record
The decisions shared by S3a, S3b and S3c (module layout, zone paths, `$TZ` forms, the test oracle, wasm32) are in the plan's [Time zones (S3): approach](https://github.com/amritk/nish/blob/main/.claude/plans/wp64-temporal.plan.md#time-zones-s3-approach) section.

The bytes-to-zone half, with no `ZonedDateTime` yet; it lands first and alone.

- **Parser** ([RFC 9636](https://www.rfc-editor.org/rfc/rfc9636)): the v1 header and block, then for v2+ the 64-bit block and the footer. Refuses: a wrong magic, a version byte other than NUL, `2`, `3` or `4`, `typecnt` 0 or above 256, a transition type index ≥ `typecnt`, an abbreviation index ≥ `charcnt`, transitions not strictly ascending, a UT offset outside ±25 hours (−2^31 is reserved), a file above 1 MiB (real files are under 4 KB), and a v4 file whose leap-second table is not the truncation form RFC 9636 §3.2 allows. Leap seconds are read and ignored, as Temporal ignores them. Every count is checked against the bytes left before any read, in `i64`.
- **POSIX TZ rule** (the footer, RFC 9636 §3.3): `std offset [dst [offset] [,start[/time],end[/time]]]`, quoted `<+0330>` names, `Jn`, `n` and `Mm.w.d` dates, v3's hours from −167 to 167, the inverted sign (`EST5` is UTC−5), a year where DST wraps (southern hemisphere) and a rule with DST all year. An empty footer means "no rule past the last transition".
- **Queries** a `TzifZone` answers: `offsetAt(epochSeconds): i32` (binary search over the transitions, then the rule), `candidates(localSeconds)` (zero, one or two offsets, for a gap or an overlap), and `transition(epochSeconds, next: boolean)` for `getTimeZoneTransition`. Inputs are clamped to Temporal's ±10^8-day range before any arithmetic, so no site wraps (`CLAUDE.md`: a wrap is spelled, never cast).
- **Zone path**: `tzifPathFor(id): string | null`, `null` for `.` or `..` components, an empty component, or an id over 255 bytes. `tzifLoad(id): TzifZone | null` reads it with `readFileBytesSync`.
- **Fixtures**: `tests/link/std_temporal_tzif/zoneinfo/` holds each fixture zone twice, `zic -b fat` and `zic -b slim` from the pinned tzdata source, plus a v1-only file and a v3 file whose footer uses hour 25. A checked-in `regen.sh` rebuilds them. The vectors probe each zone at every transition ±1 s and at dates to 2400; fat and slim must answer the same offset at every probe, so the footer rule is held to the transition table it replaced.
- **Security**: `docs/security/temporal-tz.md` (scope: `std/temporal-tzif.ts`; threat: a hostile `$TZ`, `$TZDIR` or file under it), its index row and its row in the README's "Fuzzed" table, and `std/temporal-tzif.ts` added to `scripts/security-scope.mjs`'s surface so the scope is enforced. Each refusal above cites the `tests/link` case or `tests/run.js` check that fails when its guard is removed (`CLAUDE.md`: a bound a record lists names its check).
- **Fuzz**: `tests/fuzz/targets/tzif.ts` (`fuzzOne` parses, then queries `offsetAt` and `candidates` at the file's own transitions and checks they agree), a seed corpus of the fixtures, and malformed seeds (truncated at each header field, counts past the end, unsorted transitions, an index past `typecnt`, a footer of 64 KB, `M13.5.0`, hour 168).

## WP64 S3b — ZonedDateTime over UTC, offset and IANA zones
The decisions shared by S3a, S3b and S3c (module layout, zone paths, `$TZ` forms, the test oracle, wasm32) are in the plan's [Time zones (S3): approach](https://github.com/amritk/nish/blob/main/.claude/plans/wp64-temporal.plan.md#time-zones-s3-approach) section.

`ZonedDateTime` in `nish/temporal`, with the Temporal surface that needs no option bag. Free functions follow S1's naming.

| Temporal | Nish (`nish/temporal`) |
| --- | --- |
| `Temporal.ZonedDateTime.from(s)` | `zonedDateTimeFrom`, `zonedDateTimeFromOrNull`, `tryZonedDateTimeFrom` |
| `Temporal.ZonedDateTime.compare` | `zonedDateTimeCompare` |
| fields | `year` … `nanosecond`, `timeZoneId`, `offset`, `offsetNanoseconds` (`i64`), `epochMilliseconds`, `hoursInDay`, and S1's date fields as `readonly` fields |
| methods | `toString`, `toJSON`, `equals`, `add`, `subtract`, `until`, `since`, `withTimeZone(id)`, `startOfDay()`, `getTimeZoneTransition("next" \| "previous")`, `toInstant`, `toPlainDate`, `toPlainTime`, `toPlainDateTime` |
| elsewhere | `Instant.toZonedDateTimeISO(id)`, `PlainDate.toZonedDateTime(id)` (start of day), `PlainDateTime.toZonedDateTime(id)` |

- **Representation**: the instant's `i64` seconds and `i32` nanosecond, the zone (a `TzifZone`, or a fixed offset for `UTC` and offset ids), the id string, and the wall fields computed once in the constructor, as S1 computes `PlainDate`'s.
- **Strings**: `toString` writes `2024-03-10T03:00:00-04:00[America/New_York]`; `from` requires the bracketed zone, checks a numeric offset against it (`offset: "reject"`), and accepts `Z` only with the zone annotation, as Temporal does.
- **Arithmetic**: date units on wall time, then resolved with `compatible`; time units on exact time (RFC 5545). `until`/`since` default to `largestUnit: "hour"`; a different zone in `until` is a `RangeError`, as Temporal's is.
- **Errors**: a `RangeError:` panic, with the `…OrNull` and `try…` twins for parsing, as S1 does (OQ5).
- **Tests**: `tests/link/std_temporal_zoned` mirrors `tests/link/std_temporal` (`vectors.ts`, `main.ts`, `check.mjs`, `expected.out`): every case answered natively and by Node's `Temporal`. Its native run reads only vendored TZif files (approach section, "The test oracle"), in `zoneinfo/`, so `tests/run.js` gains a check that runs the built case with `TZDIR` set to it (the link loop sets no environment). Cases: both US and EU gaps and overlaps, Lord Howe's 30-minute DST, Kolkata, a southern zone across new year, a date past 2037 (footer), `hoursInDay` of 23 and 25, `startOfDay` in a zone whose midnight is skipped (`America/Sao_Paulo` 2018), `getTimeZoneTransition` both ways and past the last transition, and the parse refusals. A wasm32 build of a `UTC`-only program is held to the same lines.
- **Bench**: `bench/temporal.ts` gains `zonedDateTimeFrom`, `ZonedDateTime.add` across a transition and `offsetAt`; S1's workloads keep their medians (design note §7).
- **Docs**: the `@param`/`@returns` doc comments `gen-reference.mjs --check` needs, and `docs/reference/` regenerated.

## WP64 S3c — the local time zone, Temporal.Now and the docs
The decisions shared by S3a, S3b and S3c (module layout, zone paths, `$TZ` forms, the test oracle, wasm32) are in the plan's [Time zones (S3): approach](https://github.com/amritk/nish/blob/main/.claude/plans/wp64-temporal.plan.md#time-zones-s3-approach) section.

- **`nowTimeZoneId()`** (`Temporal.Now.timeZoneId`): `getenv("TZ")` by the rules in the approach section, then `/etc/localtime`, then `"UTC"`. It never panics; an id that does not load falls through.
- **`nowZonedDateTimeISO(id?)`**, **`nowPlainDateTimeISO`**, **`nowPlainDateISO`**, **`nowPlainTimeISO`**: `wallClockNanos` read once and placed in the zone. The zone is a default parameter (`id: string = ""`; Nish has default parameters, not optional ones, [LANGUAGE.md](../../docs/LANGUAGE.md#default-and-rest-parameters)), and the empty default means `nowTimeZoneId()`, so a call that leaves it out reads as Temporal's.
- **Capabilities**: `tests/link/caps_temporal_zone` (a program that calls `zonedDateTimeFrom`: `fs.read`), `caps_temporal_now` (`nowTimeZoneId`: `env` and `fs.read`) and `caps_temporal_plain` (`PlainDate` only: none) pin `expected.caps.json`, so a later change cannot widen a plain-date program's grant.
- **Tests**: a `tests/run.js` check runs a `nowTimeZoneId` program with `TZ` unset, `TZ=America/New_York`, `TZ=:Europe/Paris`, `TZ=/etc/passwd`, `TZ=EST5EDT` and `TZ=../../etc/passwd` and holds each answer; the path forms must answer the `/etc/localtime` fallback, and the check fails if the path guard is removed.
- **Docs**: [`docs/guide/using-nish/dates-and-times.md`](../../docs/guide/using-nish/dates-and-times.md) gets a "Time zones" section (replacing the "no zone but UTC" bullet at line 168), the [`std/README.md`](../../std/README.md) `temporal.ts` row and a `temporal-tzif.ts` row, [`docs/wp64-temporal.md`](../../docs/wp64-temporal.md) §6 marks S3 built and §8 drops `ZonedDateTime` from "Missing", and the security record adds the `$TZ` and `/etc/localtime` rules with their checks.

## Out of scope for S3
Option bags on any S3 method (S4), the global `Temporal.ZonedDateTime` spelling (S2), an embedded tz database and IANA zones on wasm32 (S6), `ZonedDateTime.round` and `with` (S4), `epochNanoseconds` (OQ4), and localized zone names (ICU).

## WP64 S4 — option bags for until, since, round, total and with
`largestUnit`, `smallestUnit` and rounding. Depends on OQ1 ([§9](../../docs/wp64-temporal.md#9-open-questions)).

### Decision needed
How option bags get a layout (OQ1). Options: let an interface field with an initializer be left out of an object literal, giving Temporal's `{ largestUnit: "year" }` a layout (a language change with its own LANGUAGE.md rule that would serve every `std/` options type); or a Nish-only spelling such as `untilIn(other, "year")`, which is not portable. The note does not recommend one. OQ3 (`Duration`'s field width, `i64` is exact and simple) and OQ5 (`RangeError` stays a panic, with `...OrNull` for parsing) are also open.

## WP64 S5 — PlainYearMonth, PlainMonthDay and toLocaleString as toString
The two remaining plain types, and `toLocaleString` answering as `toString` since localization needs ICU data.

## WP64 S6 — the wasm profile and an embedded time zone database
The wasm profile and an embedded database.

### Decision needed
OQ2: embed the tz database by default? Go and Jiff embed only on request and temporal_rs makes it a feature; a `--deterministic` build cannot read host files and stay deterministic, so it must embed or refuse IANA zones. Also OQ4: `epochNanoseconds` without `bigint` (an `i64` field is cheap but not the `bigint` Node answers; a string is portable but awkward).
