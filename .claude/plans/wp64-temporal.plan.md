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
    goal: largestUnit, smallestUnit and rounding options work for until, since, round, total and with, spelled as Temporal's object literals, through a language change that lets an optional class field with a literal initializer (`f?: T = lit`) be left out of an object literal, and a narrow proved `x!` that reads such a field as `T` under `tsc --strict` with no suppression.
    verification: node tests/run.js temporal && npm run check && npm run lint
    status: pending
    issue: 1977
    todos:
      - id: s4-construct
        content: Let an optional class field with a literal initializer (`f?: T = lit`) be left out of an object literal, taking its default, as a new construct (the 2026-12-02 spelling; draft #2689 carries over) with its full checklist — see WP64 S4 — option bags for until, since, round, total and with
        status: pending
      - id: s4-bang
        content: Add a narrow proved `e!` as a new construct — accepted only where Nish's own type for `e` is already non-null (first scope, a read of a class's `?` field with an initializer), refused anywhere else with its own diagnostic — with its full checklist, and replace the 37 `@ts-expect-error` lines in std/temporal.ts with `!` reads — see WP64 S4 — option bags for until, since, round, total and with
        status: pending
      - id: s4-layout
        content: Add the option-bag interfaces and the units and rounding to until, since, round, total and with in std/temporal — see WP64 S4 — option bags for until, since, round, total and with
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
    goal: A build flag embeds the time zone database so IANA zones work under the wasm profile and in deterministic builds, which refuse IANA zones without it, and epochNanosecondsI64 gives an Instant's exact i64 nanoseconds.
    verification: node tests/run.js temporal && node tests/run.js wasi && npm run lint
    status: pending
    issue: 1979
    todos:
      - id: s6-embed
        content: Add the build flag that embeds slim TZif data for every zone or only the zones the program names, keep host files as the native default, and refuse IANA zones in a deterministic or wasm build without it — see WP64 S6 — the wasm profile and an embedded time zone database
        status: pending
      - id: s6-epochns
        content: Add epochNanosecondsI64 to Instant and ZonedDateTime, crossing to JavaScript hosts as a bigint — see WP64 S6 — the wasm profile and an embedded time zone database
        status: pending
---

# WP64 — Temporal, dates, times and time zones

## Context
S1 landed: the ISO core as `nish/temporal` (`PlainDate`, `PlainTime`, `PlainDateTime`, `Duration`, `Instant`), 214 cases in `tests/link/std_temporal` checked natively and against Node's `Temporal`; see [the design note](../../docs/wp64-temporal.md). Spec: [design note §6](../../docs/wp64-temporal.md#6-stages). S3 does not depend on S2 and can land first; it is three PRs, S3a, S3b and S3c, in that order. Non-ISO calendars, localized formatting and leap seconds are not planned.

## Run order and ownership
S2 and S3a share no file and are built at once. Every later stage edits `std/temporal.ts`, so they run one after another, each starting once the stage before it has merged: S3b waits on both S3a (it reads `TzifZone`) and S2 (it shares the guide page and `tests/nish-cmp.js`), then S3c, S4, S5, S6. Each stage's `Owns:` line names the files it may change; files the repo regenerates (`tests/self/goldens/checked/**`, `tests/differential/goldens/**`, `docs/reference/**` and its `scalar.config.json` routes, `docs/IR_COOKBOOK.md`, `tests/wordings/*.err`, `tests/link/*/expected.caps.json`, `tests/link/*/expected.panics`, `docs/reference/diagnostics/**`, `examples/break-web/help.ts`, `docs/site/break/**`) are regenerated by whichever stage moves them.

| Stage | Issue | Starts after | Merges after |
| --- | --- | --- | --- |
| s2-global | #1881 | — | — |
| s3-tzif | #2610 | — | — |
| s3-zoned | #1897 | s3-tzif, s2-global | s3-tzif, s2-global |
| s3-now | #2611 | s3-zoned | s3-zoned |
| s4-option-bags | #1977 | s3-now | s3-now |
| s5-yearmonth | #1978 | s4-option-bags | s4-option-bags |
| s6-wasm-tzdb | #1979 | s5-yearmonth | s5-yearmonth |

## Acceptance criteria
Derived from the stages' goals (the run started from this plan, not from free text). Each is settled by compiling and running a program, or running a command, on `main` after the merges.

1. A program written with the global spelling (`Temporal.PlainDate.from("2024-02-29")`, `new Temporal.PlainTime(13, 5)`, `Temporal.Duration.from("P1D")`, `Temporal.Now.instant()`) and a `let d: Temporal.PlainDate` annotation compiles with `nish` and prints the same lines natively as the same file prints under Node 26's `Temporal`.
2. A call on the `Temporal` global outside the declared subset is refused at compile time with a diagnostic that names the supported spelling, and `nish` exits non-zero.
3. `nish/temporal-tzif` loads a zic-built zone (fat and slim builds of one zone) and answers the same UT offset at every transition ±1 s and at dates to 2400; a truncated file, an unsorted transition table or a type index past `typecnt` is refused without a crash; `bash scripts/fuzz.sh --replay` passes with the `tzif` target.
4. `docs/security/temporal-tz.md` exists, is indexed in `docs/security/README.md`, and `node scripts/security-scope.mjs` passes with `std/temporal-tzif.ts` in scope.
5. With `TZDIR` pointing at the vendored zones, `zonedDateTimeFrom("2024-03-10T02:30:00[America/New_York]")` answers `2024-03-10T03:30:00-04:00[America/New_York]`, a 2024 New York day has `hoursInDay` 23 and 25 at the two transitions, and every `tests/link/std_temporal_zoned` case prints what Node's `Temporal` prints.
6. `nowTimeZoneId()` answers `America/New_York` under `TZ=America/New_York` and `Europe/Paris` under `TZ=:Europe/Paris`, and under `TZ=../../etc/passwd` or `TZ=/etc/passwd` answers the `/etc/localtime` fallback, never a path.
7. `nish` reports no capability for a program that uses only `PlainDate`, `env` and `fs.read` for one that loads a zone (the loader reads `$TZDIR`, per the #1897 decision), and `env` and `fs.read` for one that calls `nowTimeZoneId`.
8. A class field `f?: T = lit` (optional, with a literal initializer) may be left out of an object literal and takes its default; `a.until(b, { largestUnit: "year" })`, `round({ smallestUnit: "hour" })`, `total` and `with` compile and answer as Node's `Temporal` does. `std/temporal.ts` reads those fields as `options.f!` with no `@ts-expect-error`, and `e!` on any expression whose Nish type may be null is refused with its own diagnostic code.
9. `PlainYearMonth` and `PlainMonthDay` parse, print and (for `PlainYearMonth`) add as Node's `Temporal` does, and `toLocaleString()` answers what `toString()` does on every Temporal type.
10. A wasm32 build with the embed flag resolves an IANA zone and prints the same line as the native build; the same program in a wasm32 or `--deterministic` build without the flag is refused with a message naming the flag; `epochNanosecondsI64` of an in-range `Instant` equals Node's `epochNanoseconds`.

## WP64 S2 — the global Temporal bound to nish/temporal
The checker binds `Temporal.PlainDate.from(...)`, `new Temporal.PlainDate(...)`, `Temporal.Now.instant()` and the rest to `nish/temporal`, as it binds `Math.atan2`; a dotted type reference is accepted where only an enum member may be named with a dot today; `runtime/nish.d.ts` declares the subset; a call outside the subset gets a diagnostic naming the supported spelling; the differential corpus runs under Node's real `Temporal`. Ships the LANGUAGE.md rule, cookbook entry and guide page. Run `wasi` and `performance` since it touches `src/`.
Likely files: `src/` builtin binding, `runtime/nish.d.ts`, `docs/LANGUAGE.md`, `docs/guide/`.

**Owns:** `src/**`, `runtime/nish.d.ts`, `docs/LANGUAGE.md`, `docs/cookbook/**`, `docs/guide/using-nish/dates-and-times.md`, `tests/cases/temporal_global*`, `tests/link/temporal_global*/**`, `tests/differential/**`, `tests/nish-cmp.js`, `tests/run.js`, `docs/wp64-temporal.md`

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
- **Spec first**: RFC 9636 is implemented here, so its vector spec lands before the code (`contracts/README.md`): `contracts/rfc9636-tzif.json`, `specs/rfc9636-tzif.md` and `.xml`, and `test/spec/rfc9636-tzif.ts`, so `node scripts/rfc-specs.mjs` passes.

**Owns:** `std/temporal-tzif.ts`, `tests/link/std_temporal_tzif*/**`, `tests/fuzz/targets/tzif.ts`, `tests/fuzz/corpus/tzif/**`, `tests/fuzz/regressions/tzif/**`, `contracts/rfc9636*`, `specs/rfc9636*`, `test/spec/rfc9636*`, `scripts/rfc-unspecified.txt`, `docs/security/temporal-tz.md`, `docs/security/README.md`, `scripts/security-scope.mjs`, `THIRD_PARTY_NOTICES.md`, `bench/run.mjs`, `bench/temporal-tzif*.ts`, `bench/instructions.json`, `tests/std-panics.json`. A new `std/` module must be reached by a counted bench program (`tests/run.js` → "instruction-coverage"; `bench/instructions-exempt.txt` only shrinks) and joins the `tests/std-panics.json` sweep; the stage's checks are `tests/link` cases, since S2 owns `tests/run.js` while both run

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
- **Docs**: the `@param`/`@returns` doc comments `gen-reference.mjs --check` needs, and `docs/reference/` regenerated. A user of Nish sees `ZonedDateTime`, so the guide page gains its section here (`CLAUDE.md`: the user guide moves with the language); S3c adds the local-zone and `Now` parts.

**Owns:** `std/temporal.ts`, `tests/link/std_temporal_zoned/**`, `tests/link/std_temporal/**`, `bench/temporal.ts`, `bench/instructions.json`, `tests/run.js`, `tests/nish-cmp.js`, `THIRD_PARTY_NOTICES.md`, `docs/guide/using-nish/dates-and-times.md`, `docs/security/temporal-tz.md`, `scripts/undocumented.txt`, `bench/run.mjs`, `tests/std-panics.json`

## WP64 S3c — the local time zone, Temporal.Now and the docs
The decisions shared by S3a, S3b and S3c (module layout, zone paths, `$TZ` forms, the test oracle, wasm32) are in the plan's [Time zones (S3): approach](https://github.com/amritk/nish/blob/main/.claude/plans/wp64-temporal.plan.md#time-zones-s3-approach) section.

- **`nowTimeZoneId()`** (`Temporal.Now.timeZoneId`): `getenv("TZ")` by the rules in the approach section, then `/etc/localtime`, then `"UTC"`. It never panics; an id that does not load falls through.
- **`nowZonedDateTimeISO(id?)`**, **`nowPlainDateTimeISO`**, **`nowPlainDateISO`**, **`nowPlainTimeISO`**: `wallClockNanos` read once and placed in the zone. The zone is a default parameter (`id: string = ""`; Nish has default parameters, not optional ones, [LANGUAGE.md](../../docs/LANGUAGE.md#default-and-rest-parameters)), and the empty default means `nowTimeZoneId()`, so a call that leaves it out reads as Temporal's.
- **Capabilities**: `tests/link/caps_temporal_zone` (a program that calls `zonedDateTimeFrom`: `env` and `fs.read`, since the loader reads `$TZDIR`), `caps_temporal_now` (`nowTimeZoneId`: `env` and `fs.read`) and `caps_temporal_plain` (`PlainDate` only: none) pin `expected.caps.json`, so a later change cannot widen a plain-date program's grant.
- **Tests**: a `tests/run.js` check runs a `nowTimeZoneId` program with `TZ` unset, `TZ=America/New_York`, `TZ=:Europe/Paris`, `TZ=/etc/passwd`, `TZ=EST5EDT` and `TZ=../../etc/passwd` and holds each answer; the path forms must answer the `/etc/localtime` fallback, and the check fails if the path guard is removed.
- **Docs**: [`docs/guide/using-nish/dates-and-times.md`](../../docs/guide/using-nish/dates-and-times.md) gets a "Time zones" section (replacing the "no zone but UTC" bullet at line 168), the [`std/README.md`](../../std/README.md) `temporal.ts` row and a `temporal-tzif.ts` row, [`docs/wp64-temporal.md`](../../docs/wp64-temporal.md) §6 marks S3 built and §8 drops `ZonedDateTime` from "Missing", and the security record adds the `$TZ` and `/etc/localtime` rules with their checks.

**Owns:** `std/temporal.ts`, `tests/link/caps_temporal_*/**`, `tests/link/std_temporal*/**`, `tests/run.js`, `tests/nish-cmp.js`, `bench/instructions.json`, `docs/guide/using-nish/dates-and-times.md`, `std/README.md`, `docs/wp64-temporal.md`, `docs/security/temporal-tz.md`, `docs/security/README.md`, `scripts/undocumented.txt`, `bench/run.mjs`, `tests/std-panics.json`

## Out of scope for S3
Option bags on any S3 method (S4), the global `Temporal.ZonedDateTime` spelling (S2), an embedded tz database and IANA zones on wasm32 (S6), `ZonedDateTime.round` and `with` (S4), `epochNanoseconds` (OQ4), and localized zone names (ICU).

## WP64 S4 — option bags for until, since, round, total and with
`largestUnit`, `smallestUnit` and rounding.

### Decision (OQ1, #1977, 2026-11-21)
Optional-field literals: an interface field with an initializer may be left out of an object literal and takes its default, which gives Temporal's `{ largestUnit: "year" }` a layout. The spelling stays portable to Node's `Temporal` and serves every `std/` options type. It ships as a new construct with the full checklist (`docs/ARCHITECTURE.md` → "How to add a construct"): a `docs/LANGUAGE.md` rule, a golden `.ll`, an `llvm-as` pass, a native round trip, negatives, a cookbook entry and a guide page. OQ3 and OQ5 were not part of this answer: `Duration`'s fields and the `RangeError` panics with their `…OrNull` twins stay as S1 built them, and this stage does not change them. The construct may not be *used* in `src/` until a release ships it (the rolling freeze); `std/` uses it.

**Owns:** `src/**`, `runtime/nish.d.ts`, `docs/LANGUAGE.md`, `docs/cookbook/**`, `docs/guide/**`, `scalar.config.json`, `std/temporal.ts`, `tests/cases/**`, `tests/link/**`, `tests/differential/**`, `tests/run.js`, `tests/nish-cmp.js`, `bench/temporal.ts`, `bench/instructions.json`, `docs/wp64-temporal.md`, `scripts/undocumented.txt`, `bench/run.mjs`, `tests/std-panics.json`

### Decision (spelling, #1977, 2026-12-02)
The 2026-11-21 spelling, an initializer on an interface field, cannot be written in any file Biome or `tsc` checks (Biome: `parse: ';' expected`, unsuppressable; `tsc`: TS1246), and `std/temporal.ts` and the cookbook are both checked. The owner replaced the spelling and kept the meaning (decision comment 7336870764): **an optional class field with a literal initializer**, `class DifferenceOptions { largestUnit?: string = "auto" }`. An object literal of such a class may leave out a `?` field that has an initializer, and the field takes its default; `tsc` accepts the literal structurally and Biome parses the class.

- **Draft #2689 carries over** (branch `feature/wp64-temporal/s4-option-bags`): the layout, the default-storing codegen, NL2831 and the remaining refusals stay.
- **Changes:** the parser drops the interface-field initializer, and the field lookup moves to the class's `?` fields. The interface-default cases and negatives become class-field ones.
- **Narrows:** `reject_class_literal_default` applies only to a field with neither `?` nor an initializer.
- The construct still may not be *used* in `src/` until a release ships it; `std/temporal.ts` uses it for the option bags.

### Decision (reads, #1977, 2026-12-04)
Under `tsc --strict`, every read of an `f?: T = lit` field types as `T | undefined`, so draft #2689 wrote 37 `// @ts-expect-error` lines in `std/temporal.ts`. The owner decided (decision comment 7398079379) on a **narrow proved `x!`**, a new construct: Nish accepts `e!` only where its own type for `e` is already non-null, so the `!` is a no-op Nish proves rather than trusts, and refuses `!` anywhere else with its own diagnostic. First scope: reads of a class's `?` field that has an initializer. `std/temporal.ts` reads the option-bag fields as `options.roundingIncrement!` and keeps no `@ts-expect-error`.

- It ships with the full construct checklist: a `docs/LANGUAGE.md` rule, a golden `.ll` (the `!` emits nothing), a negative with a **new diagnostic code** and its `tests/link` case (`expected.err`), a cookbook entry and a guide page. S4 grows to hold it; no stage is added.
- Before relying on `!`, confirm that the emit-ts JavaScript fills in the default for a literal that leaves a field out, so the `!` is true under Node too; a check pins it.
- `??` was ruled out (Nish allows it only on a `T | null`, and it writes each default twice). Biome's `noNonNullAssertion` is already off in `biome.json`.
- `src/` may not use `!` until a release ships it (the rolling freeze); `std/` may.

## WP64 S5 — PlainYearMonth, PlainMonthDay and toLocaleString as toString
The two remaining plain types, and `toLocaleString` answering as `toString` since localization needs ICU data.

**Owns:** `std/temporal.ts`, `tests/link/std_temporal*/**`, `tests/run.js`, `tests/nish-cmp.js`, `bench/temporal.ts`, `bench/instructions.json`, `docs/guide/using-nish/dates-and-times.md`, `docs/wp64-temporal.md`, `scripts/undocumented.txt`, `bench/run.mjs`, `tests/std-panics.json`

## WP64 S6 — the wasm profile and an embedded time zone database
The wasm profile and an embedded database.

### Decision (OQ2 and OQ4, #1979, 2026-11-21)
- **OQ2, the tz database: embed on request**, as Go, Jiff and temporal_rs do. A build flag embeds slim TZif data for every zone (about 200 KB) or only for the zones the program names. Native builds read the host's files by default. A `--deterministic` or wasm build without the flag refuses IANA zones, with a message naming the flag.
- **OQ4, `epochNanoseconds`: an `i64` field, `epochNanosecondsI64`.** It is exact and cheap and covers ±292 years from 1970 (1678–2262); an `Instant` outside that range has no value there. It crosses to JavaScript hosts as a `bigint`. Nish has no `i128` type.

**Owns:** `src/**`, `runtime/nish.d.ts`, `docs/LANGUAGE.md`, `docs/guide/**`, `scalar.config.json`, `std/temporal.ts`, `std/temporal-tzif.ts`, `std/temporal-tzdata*`, `tests/link/**`, `tests/cases/**`, `tests/differential/**`, `tests/run.js`, `tests/nish-cmp.js`, `bench/instructions.json`, `docs/security/temporal-tz.md`, `docs/security/README.md`, `THIRD_PARTY_NOTICES.md`, `docs/wp64-temporal.md`, `scripts/undocumented.txt`, `bench/run.mjs`, `tests/std-panics.json`

