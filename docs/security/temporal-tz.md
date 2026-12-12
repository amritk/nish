# Security record: TZif zone files and zone ids

The record of `nish/temporal-tzif` (`std/temporal-tzif.ts`) and
`nish/temporal-tzif-load` (`std/temporal-tzif-load.ts`): `tzifParse` reads a
TZif file (RFC 9636, versions 1 to 4) and its POSIX TZ footer into a
`TzifZone`, and `tzifLoad` reads the file a zone id names under the zoneinfo
directory. The parser reads no file and no environment, so it builds for
wasm32, which fails when a host call moves back into it:
"link/std_temporal_tzif: nish/temporal-tzif, every export built as the entry, builds for wasm32 with no --allow-panics".
The loader, which does both, is its own module. A program that takes a zone
id from a request, a calendar invite or a config file chooses a file by attacker text, and one that reads zone
files it was handed parses attacker bytes. This record says what the reader
refuses, what bounds its work, and the test that pins each property.

**Anchors.** Every `file:line` below is at the change that adds the modules
(WP64 S3a, #2610); a bare `:line` is in `std/temporal-tzif.ts`. The
`std/temporal.ts` and `std/temporal-tzdata.ts` lines are at the change that
adds the embedded database (WP64 S6). The embedded database (WP64 S6) is cited by file and function: its
tables are written at compile time, so its lines after the marker are not the
file's.

**Result.** The reader fails closed: every refusal is `null`, never a partial
zone, and neither tzif module holds a panic site (no `tests/std-panics.json`
entry, open-world or under `--link`); `std/temporal.ts`, in scope for its
zone lookup, holds 21 counted sites (1 divide, 3 index, 15 overflow, 1 panic, 1 slice),
and neither tzdata module holds one. The file is at most 1 MiB; what a query
costs is read from the code and no check pins it (Open findings). A zone id
that `tzifLoad` reads names a file under the zoneinfo directory: the
`path […]` and `load …` lines of the link case flip when `tzifPathFor`'s
checks are removed (Properties verified). `$TZ` reaches the loader only
through the same checks, and a path, a POSIX rule with a rule part or an
offset in it falls through to the next source (`TZ=../zoneinfo/America/New_York`,
`TZ=../../up/America/New_York`, `TZ=+05:30`, `TZ=-05:00` and
`TZ=:Europe/Berlin` each fail without their guard; "std_temporal_now: with
TZ=/abs/America/New_York, …" fails only with both of its guards removed,
`temporalIsTimeZoneName`'s and `tzifPathFor`'s empty-component refusals,
since each alone refuses it). That the
folded lookup lists only directories under the zoneinfo directory, and that
the `/etc/localtime` link names a zone only past its last `/zoneinfo/`, are
read from the code (Open findings). Three findings fixed (TZ-1, TZ-3 and TZ-4, Low), one open (TZ-2, Low).

## Scope

| File | Functions |
| --- | --- |
| `std/temporal-tzif-load.ts` | `tzifLoad`, `tzifPathFor`, `tzifLoadIdByte`, `tzifLoadCharAt` |
| `std/temporal-tzif.ts` | `tzifParse`; `TzifZone`: `countUpTo`, `offsetAt`, `changesAt`, `nextTransition`, `previousTransition`, `candidates`; the header and block readers `tzifReadHeader`, `tzifVersion`, `tzifCountAt`, `tzifReadData`, `tzifByte`, `tzifBe32`, `tzifBeI32`, `tzifBeI64`, `tzifTime`; the footer grammar `tzifParseRule`, `tzifReadRuleDate`, `tzifReadOffset`, `tzifReadClock`, `tzifReadNumber`, `tzifReadName`, `tzifSkipName`, `tzifReadMinus`, `tzifAtClock`, `tzifPeek`, `tzifStep`; the rule's arithmetic `tzifRuleIsDst`, `tzifRuleOffset`, `tzifRuleChange`, `tzifRuleStart`, `tzifRuleEnd`, `tzifRuleInstant`, `tzifRuleDay`, `tzifDayOfInstant`, `tzifYearOfDay`, `tzifDayOfMonth`, `tzifDayCore`, `tzifMonthDays`, `tzifIsLeap`, `tzifClamp`, `tzifAdd`, `tzifSub`, `tzifAt`, `tzifCount`, `tzifCountUpTo`, `tzifIsAlpha`, `tzifIsDigit` |
| `std/temporal.ts` (WP64 S3b) | where a zone id reaches the loader: `temporalZoneFor`, `temporalZoneOf`, and the public routes that call them, `zonedDateTimeFrom`, `zonedDateTimeFromOrNull`, `zonedDateTimeOf`, `ZonedDateTime.withTimeZone`, `PlainDate.toZonedDateTime`, `PlainDateTime.toZonedDateTime` and `Instant.toZonedDateTimeISO` |
| `std/temporal-tzdata.ts` (WP64 S6) | the database a native build reads the host's zone files through: `tzdataFind`, `tzdataFolded`, `tzdataSameFolded`, `tzdataCharAt`, `tzdataMissNote`, `TzdataFound` |
| `std/temporal-tzdata-embedded.ts` (WP64 S6) | the database `--embed-tzdata` compiles in, whose tables the compiler writes from `std/temporal-tzdata.zones`: `tzdataFind`, `tzdataMissNote`, `TzdataFound`, `tzdataEmbeddedDecode`, `tzdataEmbeddedSextet`, `tzdataEmbeddedSameFolded`, `tzdataEmbeddedCharAt`, and the tables `tzdataEmbeddedNamed`, `tzdataEmbeddedNames`, `tzdataEmbeddedTargets`, `tzdataEmbeddedBlobs` |
| `std/temporal.ts` (WP64 S3c) | the local zone, which reads `$TZ` and the `/etc/localtime` link: `temporalLocalNamed`, `temporalLocalZone`, `temporalNowZone`, and the public routes that call them, `nowTimeZoneId`, `nowZonedDateTimeISO`, `nowPlainDateTimeISO`, `nowPlainDateISO` and `nowPlainTimeISO` |

Out of scope: `readFileBytesSync`, `readdirSync` and `realpathSync` (the C
runtime's file, directory and link reads, covered by [runtime.md](runtime.md)), and the rest of
`std/temporal.ts`, which reads no file and no environment. The
`ZonedDateTime` arithmetic is in scope only where it is a zone lookup
(`TzifZone.offsetAt`, `candidates` and the transitions, above): a value
holds its zone, so nothing after the parse reads a file.

## Threat model

The file's bytes and the zone id are the attacker's. The zoneinfo directory
(`$TZDIR`, or `/usr/share/zoneinfo`) is the program's: whoever sets the
environment chooses it, and the files in it are trusted to be zone files. A
parse must end in time linear in the file, never read outside it, never
panic, and answer either a zone every lookup of which keeps its promises or
`null`. A zone id must never name a file outside the zoneinfo directory.

`$TZ` is the attacker's where a program runs in an environment someone else
sets (a CGI script, a job a scheduler starts). `/etc/localtime` is the
host's. The local zone reads `$TZ` only as a zone id, `Name` or `:Name`,
through the same checks: a path, a POSIX rule with a rule part
(`EST5EDT,M3.2.0,M11.1.0`) or an offset, which C's `tzset` would take, must
fall through to the link and then to `UTC`, never name a file outside the
zoneinfo directory and never panic. A bare rule name such as `EST5EDT` is a
zone name, and loads where the directory holds that file, as a host's
`/usr/share/zoneinfo` does.

## Findings

| Id | Severity | Where | Description | Disposition |
| --- | --- | --- | --- | --- |
| TZ-1 | Low | `std/temporal-tzif.ts:302` (`tzifRuleIsDst`) | A footer rule whose daylight-time end spills past the next year's start (a version 3 rule time up to 167 hours) was read over three years around an instant, which dropped the previous year's end at a year boundary: `offsetAt` changed at an instant where `nextTransition` saw no rule event, so the two disagreed about where the offset changes. A wrong offset, not a read out of bounds. | **Fixed** in the change that added the `tzif` fuzz target, which found it: the rule is read over five years, from two before the instant's year to two after. Before: the fuzz target's contract check panicked on `tests/fuzz/regressions/tzif/footer-end-past-next-start.tzif`. After: the input is a regression the check "fuzz: tzif builds and replays its corpus and regressions without a crash" replays. |
| TZ-3 | Low | `std/temporal-tzif.ts:1015` (`tzifReadData`) | A file with no isstd indicators (`isstdcnt` 0) and an isut indicator of 1 was accepted: the check that a UT indicator's standard/wall indicator is also 1 (RFC 9636 §3.2) read the byte at `isstd + i`, which with no isstd indicators is the isut indicator itself. The indicators are not used for lookups, so the answer was a file accepted that the RFC refuses, not a wrong offset. | **Fixed** in the change that wrote this record, found while writing it: with no isstd indicators every standard/wall indicator is 0, so an isut indicator of 1 refuses the file. Before: `edited isut 1 with no isstd indicators: accepted`, failing the link check. After: `refused`. |
| TZ-4 | Low | `std/temporal-tzif.ts:690` (`TzifZone.nextTransition`) | A transition after Temporal's last instant (8,640,000,000,000 seconds) was tested with `changesAt`, which clamps its instant into the range, so it answered for the change at the range's end: `nextTransition` of that last instant returned the out-of-range transition, an instant past the range it promises to clamp to. A wrong answer, not a read out of bounds. | **Fixed** in the change that wrote this record, found in its review: the walk stops at the first transition past the range and answers the clamped instant. Before: `past the range: next after 8640000000000 = 8640000000100`, failing the link check. After: `= 8640000000000`. |
| TZ-5 | Low | `std/temporal-tzif.ts:302` (`tzifRuleIsDst`) | A year whose rule start and end are one instant (`AEST-10AEDT,M1.5.0,M1.4.0/3` in a January with four Sundays, where the last Sunday is the fourth) was dropped from the search, so daylight time ran on from the last year whose dates differ, and the answer hung on whether that year fell inside the five-year window: `offsetAt` changed at the window's edge, where `nextTransition` saw no rule event. The reference oracle in `specs/rfc9636-tzif.ref.py` dropped the year the same way. A wrong offset, not a read out of bounds. | **Fixed** in the change that added this row, found by CI's `fuzz-smoke` job: such a year ends daylight time at that instant (glibc's answer too), in the reader and the oracle. Before: the fuzz target panicked with "tzif: nextTransition answered an instant that is not the next change" on `tests/fuzz/regressions/tzif/rule-dates-meet-in-most-years.tzif`, and the spec row `EQUAL-YEAR-STD` answered 39600. After: "fuzz: tzif builds and replays its corpus and regressions without a crash" replays it, and the row answers 36000. |
| TZ-6 | Low | `std/temporal-tzif.ts:577` (`tzifRuleChange`) | Once TZ-5's fix made a year whose dates meet an end, a rule such as `AEST-10AEDT,M2.5.0,M2.4.0/3` changes the offset only in a February of five Sundays, 28 or 40 years apart, but the search for the next or last change gave up after sixteen events, sixteen years of this rule (whose dates meet to the instant, one event a year), and answered "none": `previousTransition` fell back to an earlier file transition and `nextTransition` to the instant itself, while `offsetAt` still changed in between. The reference oracle's `prev` also gave up after one four-year window in a file with no transitions. A wrong answer, not a read out of bounds. | **Fixed** in the change that added this row, found by CI's `fuzz-smoke` job on TZ-5's fix: the search walks 100 events: a year whose dates differ changes the offset, so a stretch with no change has one event a year, and any three years' leap days and weekdays come back within 40, and the oracle walks back while the rule holds. Before: the fuzz target panicked with "tzif: a change between an instant's previousTransition and the instant" on `tests/fuzz/regressions/tzif/rule-changes-decades-apart.tzif`, and the spec rows `RULE-DECADES-NEXT`, `RULE-DECADES-PREV` and `RULE-CENTURY-NEXT` answered their instant. After: "fuzz: tzif builds and replays its corpus and regressions without a crash" replays it, and the rows answer 2032's start, 2005's end and 2128's start. |
| TZ-2 | Low | `std/temporal-tzif-load.ts:82` (`tzifLoad`) | `tzifLoad` reads the whole file before `tzifParse` checks it against `TZIF_MAX_BYTES`, so an id that names a large file under the zoneinfo directory costs a read of all of it before the refusal. The directory is the program's (the threat model), so an attacker reaches only the files its owner put there. | **Open**, untested: no test builds a zoneinfo directory holding an oversized file. |

## Properties verified

Each property below is pinned by this check unless another check is named:
"link/std_temporal_tzif: exits with 0 and stdout matches expected.out". That
case parses zic's fat and slim builds of four test zones, TZif files holding
only a POSIX TZ footer, a version 1 file and 110 edited files, and holds every
answer to zdump's: the offset at each transition, one second before it and one
second after it from 1800 to 2041, the instant before the first transition, and
the footer rules' changes around 2100, 2200 and 2400 and on 28 February to
1 March 3600 (a multiple of 400 and not of 800, so the leap-year rule is pinned), with the fat and slim
builds giving the same answers (`tests/link/std_temporal_tzif/regen.mjs` writes
`expected.out` from zdump, not from the module). Each bound is named by its
`edited …` line in `expected.out`, which flips from `refused` to `accepted`
(or back) when its guard is removed.

| Property | Where | Check |
| --- | --- | --- |
| A file over `TZIF_MAX_BYTES` (1,048,576 bytes) is refused before its header is read. | `:1038` | `oversize: null`, a valid file one byte over the cap; `at the cap (TZIF_MAX_BYTES bytes): a zone` |
| The magic and the version byte are checked, and a version 2 or later file's second header must carry the same version. | `:880`, `:884`, `:1054` | `edited magic`, `edited magic's first byte`, `edited magic's second byte`, `edited magic's third byte`, `edited version byte`, `edited version 1 file with version byte '1'` (and `with version byte 0`, accepted), `edited second header's version`, `edited second header's magic` |
| Every count is checked against the bytes left before a byte of the block is read, so no read leaves the file. | `:906` | `edited truncated header`, `edited truncated data`, `edited v2 timecnt past the file` |
| A file has 1 to 256 local time types and at least one designation byte, in each block; the isstd and isut counts are 0 or the type count. | `:897`, `:900` | `edited v1 block with no types`, `edited v2 block with no types`, `edited v1 block with no designation bytes`, `edited 256 types`, `edited 257 types`, `edited one isstd indicator of 2 types`, `edited three isstd indicators of 2 types`, `edited one isut indicator of 2 types`, `edited three isut indicators of 2 types` |
| A version 1 file ends where its block ends. | `:1048` | `edited version 1 file with a trailing byte` |
| Transition times rise strictly from no earlier than -2^59. | `:966` | `edited v2 times out of order`, `edited v2 times 100 and 100` (and `100 and 101`, accepted), `edited v2 time at -2^59`, `edited v2 time before -2^59` |
| Every transition's type index names a type in the 64-bit block; in the version 1 block of a later file it is skipped, as RFC 9636 §4 says a reader should. | `:1020` | `edited v2 transition type past typecnt`, `edited v2 transition type 2 of 2` (and `1 of 2`, accepted), `edited v1 transition type past typecnt, which RFC 9636 §4 skips` |
| Every offset is inside [-89999, 93599], RFC 9636 §3.2's (-25 h, 26 h); `isdst` is 0 or 1; a designation index names a byte of the designations, which end in a NUL. | `:975`, `:985` | `edited v2 utoff 93599`, `edited v2 utoff -89999`, `edited v2 utoff 93600`, `edited v2 utoff -90000`, `edited v2 isdst 2`, `edited v2 abbreviation index past charcnt`, `edited v2 designation index 4 of 4 bytes` (and `3 of 4 bytes`, accepted), `edited v2 designation without its last NUL` |
| An isut indicator set needs its isstd indicator set, one with no isstd indicators included, and each is 0 or 1. | `:1008`, `:1013` | `edited isstd 1 0 and isut 1 0`, `edited isstd 2`, `edited isut 2`, `edited isut 1 over isstd 0`, `edited isut 1 with no isstd indicators` |
| Leap-second times rise strictly from 0 or later; the first correction is ±1 (any value in version 4), and each later one differs from the one before by one, except that version 4's last may repeat it as an expiry. | `:990` | `edited leap seconds +1 then +2`, `edited leap second at a negative time`, `edited first leap correction +2`, `edited version 4 first leap correction +10`, `edited leap correction +1 then +3`, `edited leap seconds out of order`, `edited version 4 expiry: the last correction repeated`, `edited version 3 last correction repeated`, `edited version 4 mid-table correction repeated`, `edited leap seconds at one instant` |
| The footer is a newline, at most 255 bytes with no newline or NUL, and a newline that ends the file. | `:1059`–`:1072` | `edited no footer`, `edited footer without its last newline`, `edited footer without its first newline`, `edited footer with a NUL`, `edited footer of 255 bytes`, `edited footer of 256 bytes` |
| The footer is a whole POSIX TZ string or the file is refused: names of 3 or more letters, offsets of at most 24:59:59, a rule wherever a daylight name is given, with nothing after its end. | `:540`, `:472`, `:388` | `edited footer that is not a TZ string`, `edited footer offset 24:59:59`, `edited footer offset 25`, `edited footer offset minute 60`, `edited footer offset second 60`, `edited footer offset minutes of one digit` (and `minutes 30`, accepted), `edited footer offset hours of three digits` (and `hours 05`, accepted), `edited footer offset sign with no hours`, `edited footer offset minutes of three digits`, `edited footer offset seconds of one digit`, `edited footer offset seconds of three digits` (and `seconds 03`, accepted), `edited footer no offset`, `edited footer two-letter name`, `edited footer quoted two-byte name`, `edited footer unclosed quoted name`, `edited footer daylight time with no rule`, `edited footer daylight offset given`, `edited footer daylight offset 25`, `edited footer rule with no end`, `edited footer rule with a byte after its end` |
| A rule date is `J` 1 to 365, 0 to 365, or `M` month 1 to 12, week 1 to 5, weekday 0 to 6; its time is 0 to 24 hours in version 2 and -167 to 167 in version 3 and later. | `:482`, `:426` | `edited footer Julian day 0`, `edited footer Julian day 366`, `edited footer zero-based day 365`, `edited footer zero-based day 366`, `edited footer month 0`, `edited footer month 13`, `edited footer month 13 week 5`, `edited footer week 0`, `edited footer week 6`, `edited footer weekday 7`, `edited footer month of three digits` (and `month 03`, accepted), `edited footer week of two digits`, `edited footer weekday of two digits`, `edited footer no weekday`, `edited footer Julian day of four digits` (and `Julian day 060`, accepted), `edited footer zero-based day of four digits` (and `zero-based day 059`, accepted), `edited footer version 2 rule hour 25`, `edited footer version 3 rule hour 25`, `edited footer version 3 rule hour 168` (and `hour 167`, accepted), `edited footer version 2 rule hour -1`, `edited footer version 3 rule hour -1` |
| A zone id names a file under the zoneinfo directory only: it is 1 to 255 bytes of `A-Z a-z 0-9 _ + - . /`, neither starts nor ends with `/`, and has no empty, `.` or `..` component. | `std/temporal-tzif-load.ts:49` | the 31 `path […]` lines (`path [.a]: ok` and `path [America/.a]: ok` among them, so a component that only starts with `.` is not taken for `.` or `..`), among them `path [../etc/passwd]: refused`, `path [America/../../etc/passwd]: refused` and `path [/etc/passwd]: refused`, `load ../etc/passwd: null` and `load ../zoneinfo/UTC: null`; the directory's own `UTC` loads (`load UTC: a zone, offset 0`) |
| No transition answers past Temporal's range: `nextTransition` stops at the first one after it. | `:690` | `past the range: next after 8640000000000 = 8640000000000, after 8639999999999 = 8640000000000` |
| A refused or missing zone id a `ZonedDateTime` string names is a `RangeError`, not a zone: a `..` component, an id no file has, an unclosed bracket, an offset with seconds and an empty id. (Which checks an id passes before `tzifLoad` is read from the code: Open findings.) | `std/temporal.ts:5777` (`temporalZoneFor`), `std/temporal-tzdata.ts:123` (`tzdataFind`) | "link/std_temporal_zoned: exits with 0 and stdout matches expected.out" and "link/std_temporal_zoned: with TZDIR at the vendored zoneinfo/, the program prints expected.out": `zdt\|2024-01-15T12:30:00[../etc/passwd] => RangeError`, `[Not/A_Zone]`, `[America/New_York` (unclosed), `[+05:30:10]` and `[]` each `=> RangeError` |
| An id the directory lacks in that case is matched one `/` component at a time against the entries of the directory already matched, and answers the directory's spelling. (That it lists only directories under the zoneinfo directory is read from the code: Open findings.) | `std/temporal-tzdata.ts:77` (`tzdataFolded`) | the same checks: `zdt\|2024-01-15T12:30:00[america/new_york] => …[America/New_York]` |
| `$TZ` names the local zone as `Name` or `:Name` once the zone-id checks accept it; the directory's spelling answers an id in another case. | `std/temporal.ts:6573` (`temporalLocalZone`) | "std_temporal_now: with TZ=America/New_York, nowTimeZoneId and nowZonedDateTimeISO() answer America/New_York", "… with TZ=:Europe/Berlin, … answer Europe/Berlin" (fails without the `:` strip) and "… with TZ=america/new_york, … answer America/New_York" |
| A `$TZ` that is empty, a path (`/etc/passwd`, `/abs/…`, `../zoneinfo/…`, `../../up/…`), a POSIX rule with a rule part (`EST5EDT,M3.2.0,M11.1.0`), an offset (`+05:30`, `-05:00`) or a name no file in the zoneinfo directory has (`Nowhere/Zone`, and `EST5EDT` where the directory lacks it) falls through to the `/etc/localtime` zone, and from there to `UTC`; none of these forms panics. A bare `EST5EDT` is a zone name, not a rule: it loads where the directory has that file. | `std/temporal.ts:6556` (`temporalLocalNamed`), `std/temporal-tzif-load.ts:49` | the eleven "std_temporal_now: with TZ…, … answer the /etc/localtime fallback" checks, each requiring exit 0. `TZ=/abs/America/New_York` and `TZ=../../up/America/New_York` run against a `TZDIR` nested two levels down, with a real zone file at `<TZDIR>//abs/America/New_York` and `<TZDIR>/../../up/America/New_York`: the `../../up` case and `TZ=../zoneinfo/America/New_York` fail when `tzifPathFor`'s empty, `.` and `..` refusal is removed, and the `/abs` case when that and `temporalIsTimeZoneName`'s empty-component refusal are both removed (each alone refuses it). `TZ=+05:30` and `TZ=-05:00` fail when `temporalLocalNamed`'s offset refusal is removed. `TZ=/etc/passwd` names no file under any `TZDIR` here; `tzifPathFor`'s refusal of it is pinned by `path [/etc/passwd]: refused` in `std_temporal_tzif` (row above) |
| With `$TZ` unset the local zone is the zone the `/etc/localtime` link names, or `UTC` where it names none. | `std/temporal.ts:6582` | "std_temporal_now: with TZ unset, … answer the /etc/localtime fallback" (the vendored zoneinfo) and "std_temporal_now: with TZ and TZDIR unset, nowTimeZoneId answers the /etc/localtime zone" (the host's) |
| The `Now` functions read the clock once, in the zone given or the local one. A linked program that calls only `nowTimeZoneId` is granted `env` and `fs.read` and not `clock`; one that parses a zoned string is granted `env` and `fs.read`; one that uses only `PlainDate` is granted none. | `std/temporal.ts:6629` (`nowZonedDateTimeISO`) | "std_temporal_now: nowZonedDateTimeISO, nowPlainDateTimeISO, nowPlainDateISO and nowPlainTimeISO answer the clock now in their zone"; "link/caps_temporal_now: --emit-capabilities matches expected.caps.json byte for byte", and the same check of `caps_temporal_zone` and `caps_temporal_plain` |
| A program that reaches `ZonedDateTime` does not build for wasm32 or `--deterministic` without `--embed-tzdata`, where no zoneinfo directory is read: the build is refused once with NL2855, naming the flag; one that names no zone still builds. | `src/compilation.ts` (the NL2855 refusal of `std/temporal-tzdata.ts`) | "link/std_temporal_zoned: a program that reaches ZonedDateTime is refused for wasm32, naming --embed-tzdata", "link/std_temporal_zoned: a nish/temporal program that names no zone builds for wasm32", the `tests/link` negatives `std_temporal_tzdata_wasm32_refused` and `std_temporal_tzdata_deterministic_refused` (their `expected.err`), and "std_temporal_tzdata: a wasm32 build that reaches the host's database at two sites is refused once, with NL2855" |
| With `--embed-tzdata` the zones come from the compiler's tzdata release, compiled into the program, and a wasm32 build resolves an IANA zone to the line a native run prints. | `std/temporal-tzdata-embedded.ts` | "link/std_temporal_zoned: with --embed-tzdata the same program builds for wasm32", "std_temporal_tzdata: the `--profile wasi --embed-tzdata` build (sysroot …) resolves IANA zones and prints the native run's lines" (and the same with `--embed-tzdata=named`, both skipped without a WASI sysroot), "std_temporal_tzdata: a `--deterministic --embed-tzdata=named` build compiles and prints the zones its source names" |
| Under `--embed-tzdata=named` only the zones the source quotes are embedded; a zone built at run time misses with a `RangeError` that names `--embed-tzdata`. | `src/tzdata-embed.ts` (`tzdataSpans`), `std/temporal-tzdata-embedded.ts` (`tzdataMissNote`) | "std_temporal_tzdata: under `--embed-tzdata=named` a zone the source never names misses, and the RangeError names `--embed-tzdata`" and "std_temporal_tzdata: under `--embed-tzdata` the same zone, built at run time, resolves" |
| The vendored zone files the zoned checks read are `zic`'s build of `zones.zi`, unchanged. | `tests/link/std_temporal_zoned/regen.mjs` | "link/std_temporal_zoned: regen.mjs --check rebuilds zoneinfo/ from zones.zi byte for byte" |
| Neither tzif module holds a panic site (`std/temporal.ts` holds counted ones: Result). | `std/temporal-tzif.ts`, `std/temporal-tzif-load.ts` | "std-panics: no std/ module gains its first panic site" and "std-panics: under --link, no std/ module gains its first panic site" |
| A parsed zone keeps its promises: every offset is in range, `nextTransition` and `previousTransition` answer the nearest instant where the offset changes, and `candidates` answers at most one more offset than the zone has transitions in `[local - 93600, local + 93600]`, each `o` with `offsetAt(local - o) === o`, at strictly rising instants `local - o`. | `:657`–`:744` | the `tzif` fuzz target's checks (below), replayed by "fuzz: tzif builds and replays its corpus and regressions without a crash"; on the fixtures, the link case's transition lines against zdump |

## Fuzzing

Fuzzed by `tests/fuzz/targets/tzif.ts`.

| Target | What it drives | Executions |
| --- | --- | ---: |
| `tzif` | `tzifParse` over the whole input as one file; on a zone, `offsetAt`, `changesAt`, `nextTransition`, `previousTransition` and `candidates` at the first four transitions, the instant before each, the last, an instant the input's last eight bytes spell, and, under a footer rule, 1, 3, 9 and 27 years past the last transition and the rule's first two changes after it with the second either side of each, each held to the promises above, and cross-checked: no change lies between an instant and its `nextTransition`, or between its `previousTransition` and it, and `candidates` answers no more than one plus the transitions in its 52-hour window | 9,881,438 |

The target ran for 120 seconds (`build/fuzz/bin/tzif -timeout=1
-rss_limit_mb=2048 -max_total_time=120 -seed=7 -print_final_stats=1` over a
scratch copy of its corpus and regressions, one libFuzzer process in the
session that wrote this record) from its 41-file seed corpus in
`tests/fuzz/corpus/tzif/` and its first regression, built by `bash scripts/fuzz.sh
--build tzif` with `-fsanitize=fuzzer,address,undefined`. The corpus has a
seed cut inside each field of the version 1 and version 2 headers, a count
past the file's end, a transition type index past `typecnt`, a 64 KiB footer,
a month 13 rule and a version 3 rule at hour 168; the 64 KiB seed raises
libFuzzer's default `-max_len` to 65,671 bytes. It went from `cov: 337 ft: 718`
at start to `cov: 423 ft: 1491` (332 inputs) at the end. An earlier run found
TZ-1, and a 300-second run after its fix, before the cross-checks were added,
made 27,864,817 executions with no crash; a 120-second run with them and
without the rule probes and the `candidates` bound made 11,328,025. This run
found **no** crash, sanitizer report, timeout or OOM.
The weekly `fuzz.yml` campaign picks the target up from
`tests/fuzz/targets/`; it has not run on it yet.

CI's `fuzz-smoke` job later found a crash in the target, not in the reader:
`tests/fuzz/regressions/tzif/last-transition-near-i64-max.tzif` is a version 2
file whose last transition is 9,223,372,036,838,850,816 seconds, 15,924,991
below i64's maximum. RFC 9636 §3.2 bounds a transition time only from below
(-2^59) and `tzifParse` accepts it, clamping every lookup into Temporal's
range. The target's `probeRule` added whole years to that last transition
unclamped and panicked with "attempt to add with overflow". It now clamps the
transition to within 2^42 seconds of the epoch first, where `probe` looks.
Before: "fuzz: tzif builds and replays its corpus and regressions without a
crash" failed on the input. After: the same check replays it clean, so the
reader's methods answer that zone without a panic. The reader's own sums were
checked for the same overflow: a footer offset is refused outside
[-89,999, 93,599] before `stdOff + 3600`, and every instant sum is first
narrowed by a test against literal bounds (`tzifClamp`, `tzifAdd` and
`tzifSub`, and the range tests in `tzifDayOfInstant` and `tzifRuleInstant`),
which the compiler proves keep it from overflowing. None needed a change.

The job then found a crash in the reader: TZ-5. A 60-second run after its fix (`-seed=7`, the same flags, over a scratch copy of the corpus and regressions) made 7,126,674 executions with no crash. That run's job then found TZ-6; a 60-second run after its fix, the same way, made 2,801,570 executions with no crash.

## Open findings

TZ-2 (Low): `tzifLoad` reads a whole file before the size cap refuses it.

**Untested: query cost.** Read from the code, not pinned by a check: a parse's
work is linear in the file; `offsetAt` is a binary search over the transitions
plus at most five years of the footer's rule; `nextTransition` and
`previousTransition` step past transitions that do not change the offset, and
each step is a binary search (`changesAt`), so a call over a run of k such
transitions in a zone of n costs O(k log n), at worst O(n log n) (n is about
116,500 in a file at the cap). No bench or check fails when that bound is
lost.

**Untested: header guards that are defense in depth.** In `tzifReadHeader`
(`:875`), the 44-byte header guard (`at + 44 > n`, `:877`), the negative-count guard
(`:894`) and the block-end guard (`end > n`, `:906`) each survive their
removal in the link case: a file they refuse is refused again by the reads
that follow (the version 1 end check, the second header, the footer). They
stay, so no read depends on those later checks.

**Untested: which ids reach the loader, and where the folded lookup reads
(WP64 S3b).** Read from the code (`std/temporal.ts:5777`, `temporalZoneFor`, and
`tzdataFind` in `std/temporal-tzdata.ts:123`):
an id other than `UTC` or an offset reaches `tzifLoad` only once
`temporalIsTimeZoneName` and `tzifPathFor` accept it, and an offset builds no
path. The `tzifPathFor(id) === null` refusal is defense in depth: `tzifLoad`
refuses the same ids, so `[../etc/passwd]` stays a `RangeError` without it.
What it guards is `tzdataFolded` (`std/temporal-tzdata.ts:77`), which lists
a directory per component; that the folded lookup lists only directories under
the zoneinfo directory also rests on `nish_readdir`
(`runtime/runtime-os.c:1083`) never listing `.` or `..`, so a `..` component
matches no entry even with the refusal removed. No check fails when either
guard is removed, so neither property is in the bounds table.

**Open: ids outside the IANA names (WP64 S3b).** Any id that is a file under
the zoneinfo directory loads, so `posix/America/New_York`,
`right/America/New_York`, `posixrules`, `localtime` and `Factory` answer a
zone wherever the host's directory has them, where Node's `Temporal` throws a
`RangeError`. A `right/` zone counts leap seconds in its transitions, so its
wall times differ from the IANA zone's by up to 27 seconds. Since S6 a
build with `--embed-tzdata` looks ids up only among the database's zones and
links (`tzdataFind` in `std/temporal-tzdata-embedded.ts`), which hold no
`posix/` or `right/` zone, `posixrules` or `localtime`, so there those are a
`RangeError`; `Factory` is one of its zones and still answers; a native build without the flag
still reads the host's directory. Both are read from the code: no check pins
either answer. Since S3c, `$TZ` reaches them too: `TZ=localtime`,
`TZ=posix/America/New_York` and `TZ=right/UTC` pass the zone-id checks and
answer that zone as the local one, as C's `tzset` would load it. That
is read from the code: no check sets `$TZ` to any of them.

**Untested: zone loading cost (WP64 S3b).** Nothing caches a zone: every
string or call that names an IANA id opens, reads and parses its TZif file
again, and an id not spelled as the directory spells it also lists one
directory per component. A program that parses attacker-chosen zoned
strings pays a file read per string; `bench/temporal.ts`'s
`parse-zoned-named` measures it, and no check fails when it grows.

**Untested: the `/etc/localtime` link's `/zoneinfo/` rule (WP64 S3c).**
Read from the code (`std/temporal.ts:6582`): the local zone takes the link's
target only past its last `/zoneinfo/`, and that name passes the zone-id
checks before `tzifLoad` reads it, so a link outside a zoneinfo tree names
no zone. No check controls the link: the system run reads the host's, and
no check fails when the `/zoneinfo/` search is removed.

**Untested: `nowTimeZoneId` never panics on any `$TZ` (WP64 S3c).** The eleven
fall-through checks run each form with exit 0, but the prover still counts
the sites the local zone reaches in `temporalZoneFor`: the offset branch's
(`std/temporal.ts:5789` to `:5790`), which `temporalLocalNamed` never enters.
They stay in the 15 overflow sites `tests/std-panics.json` allows the module
(since S6 the folded lookup builds each component a byte at a time and has
no site), and no check covers a `$TZ` outside those forms.

**Untested: which `/etc/localtime` zone the fall-through checks reach (WP64
S3c).** The vendored zoneinfo has no `Etc/UTC`, so on a host whose
`/etc/localtime` links to `Etc/UTC` (this container, and a UTC runner) the
eleven fall-through checks answer `UTC` whether the link was read or not:
there they pin that `$TZ` fell through, not that the link half ran. Only the
`TZ` and `TZDIR` unset check reads the host's link against the host's
directory.

**Untested: an empty `$TZDIR`.** `tzifPathFor` takes an empty `TZDIR` as
unset (`std/temporal-tzif-load.ts:73`); the link case runs with `TZDIR`
unset, and no check sets it empty.

**Fuzz probe limit.** The `tzif` target probes the first four transitions
and the last, not those between; a fault only a middle transition reaches is
left to the link case's zdump comparison of every transition.

**No spec vector at the type-count and size caps.** `typecnt` 257 and a file
over 1 MiB have no vector in `contracts/rfc9636-tzif.json` (`TZIF_MAX_BYTES`
is out of its scope); the link case pins both (`edited 257 types`,
`oversize: null`).
