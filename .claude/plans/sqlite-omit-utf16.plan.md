---
name: SQLITE_OMIT_UTF16 as a documented, tested opt-in
overview: SQLITE_OMIT_UTF16 saves work on every TEXT result (sqlite3VdbeChangeEncoding in setResultStrOrError, sqlite3_value_text in strftime), but a Nish program can reach a UTF-16 entry point — scripts/build.sh links SQLite for any module that declares an sqlite3_* function, and the guide documents that route — and with the option a UTF-16 database file answers SQLITE_CORRUPT. So it stays out of the defaults and becomes a documented opt-in through NISH_SQLITE_CFLAGS, with a check that pins both the default and the opt-in, and a measured before/after on bench/sqlite.
priority: 0
stages:
  - id: omit-utf16
    title: Document and test SQLITE_OMIT_UTF16 as an opt-in, and measure it
    goal: The default SQLite build is unchanged and keeps every UTF-16 API, pinned by a check; NISH_SQLITE_CFLAGS=-DSQLITE_OMIT_UTF16 is the documented opt-in, checked to build and run nish/sqlite with identical output; the build.sh comment, the CLI guide and the security record say why it is not a default and what it saves, with a measured before/after on bench/sqlite's SQL modes
    verification: node tests/run.js sqlite && node tests/run.js budget && node tests/run.js c-symbols && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/security-scope.mjs && node examples/break-web/build.mjs --check && node bench/run.mjs --instructions --check
    todos:
      - id: ou-reach
        content: Record the reachability audit — every public std/ and runtime/nish.d.ts SQLite entry point, nish-sqlite.c, and the declare-an-sqlite3_-function route — in the PR body, with the count of APIs checked — see Opt-in, not default
        status: done
      - id: ou-docs
        content: Beside the defines list in scripts/build.sh, in docs/guide/using-nish/cli.md and in docs/security/sqlite.md, say why SQLITE_OMIT_UTF16 is not a default and how to opt in; regenerate examples/break-web/help.ts and docs/site/break/ if build.sh's change reaches them — see Opt-in, not default
        status: done
      - id: ou-test
        content: Add tests/run.js checks that (a) a default build of a program declaring sqlite3_column_text16 links and runs, failing if OMIT_UTF16 enters the defaults, and (b) a nish/sqlite program built with NISH_SQLITE_CFLAGS=-DSQLITE_OMIT_UTF16 links, reports sqlite_compileoption_used('OMIT_UTF16')=1 and prints the same output as the default build — see Opt-in, not default
        status: done
      - id: ou-measure
        content: Measure bench/sqlite's SQL modes (main.ts and twin.c) with and without the opt-in, interleaved, at least 5 runs each, plus the cachegrind gate; report the contest route only as a second data point if available — see Measurement
        status: done
      - id: ou-cursor
        content: Make nish-sqlite.c's cursor encoding check (main_is_utf8) read the file's BTREE_TEXT_ENCODING header with sqlite3BtreeGetMeta instead of PRAGMA main.encoding, which the opt-in compiles out, so cursors work under the opt-in; pin it with a byte-for-byte cursor walk in both builds and the default build's refusal of a UTF-16 file — see The cursor's encoding check
        status: done
---

# SQLITE_OMIT_UTF16 as a documented, tested opt-in

## Opt-in, not default

Owns: `scripts/build.sh` (comment only), `tests/run.js`,
`docs/guide/using-nish/cli.md`, `docs/security/sqlite.md`,
`bench/sqlite/run.mjs` (a knob to pass extra SQLite defines to both sides, if
the measurement needs one), `examples/break-web/help.ts`, `docs/site/break/**`,
`.claude/plans/sqlite-omit-utf16.plan.md`, `runtime/sqlite/nish-sqlite.c`
(the cursor's encoding check only, with `tests/runtime-budgets.js` and
`docs/wp7-runtime.md` if its `.text` grows).

**The audit.** `std/sqlite.ts` declares only `nishsqlite_*` adapters plus
`sqlite3_errstr` and `sqlite3_libversion_number`; `runtime/sqlite/nish-sqlite.c`
names no `sqlite3_*16` function and no `SQLITE_UTF16*` constant;
`runtime/nish.d.ts` has no SQLite entry. But `src/driver/run-cache.ts` (`callsSqlite`)
and `scripts/build.sh` link SQLite for any module that declares an `sqlite3_`
function, and `docs/guide/using-nish/cli.md` ("SQLite is linked when your
program calls it") documents "any other `sqlite3_*`" as a user route, with
`tests/link/sqlite_memory` using it. So `sqlite3_prepare16_v2`,
`sqlite3_column_text16` and the rest are reachable from a Nish program, and
omitting them would turn a linking program into a link error.

**The second cost.** With the option, `sqlite3InitOne` treats every database
as UTF-8 (`#ifndef SQLITE_OMIT_UTF16` around the encoding read in
`sqlite3.c`): a UTF-16 database file written by another tool opens, and a
query on it answers `SQLITE_CORRUPT`, its schema being UTF-16 text. Results
would no longer match the default's, so
it cannot be a default, nor an automatic per-program default for programs
that declare no `*16` function.

**The opt-in.** `NISH_SQLITE_CFLAGS=-DSQLITE_OMIT_UTF16` already passes it
through; no new API. The docs name it, what it saves (the measured figure),
what it costs (the two points above), and when to use it (a program that
creates its own databases and declares no UTF-16 function). The comment above
`sqlite_defs` in `scripts/build.sh` says why it is not in the list. The
default compile line does not change, so no default-build program, bench or
budget moves.

**The cursor's encoding check.** `nish-sqlite.c`'s `main_is_utf8` reads the
file's `BTREE_TEXT_ENCODING` header with `sqlite3BtreeGetMeta` (0, a new file,
counts as UTF-8) instead of `PRAGMA main.encoding`, which the opt-in compiles
out and whose answer it pins to UTF-8. So cursors work under the opt-in. The
check pins the cursor's refusal of a UTF-16 file in the default build only;
under the opt-in SQLite's prepare refuses that file first (`SQLITE_CORRUPT`),
so the cursor's refusal is not reached there.

**Contest rules.** Nothing touches the amalgamation, SQLite's private structs,
or keeps state across transactions; the change is a compile option SQLite
documents.

## Measurement

`bench/sqlite`: main.ts and twin.c, every SQL mode (text-returning modes are
where it shows), default vs opt-in, interleaved, at least 5 runs each, with
the noise band, and instructions where the bench prints them. Run
`node bench/run.mjs --instructions --check` to show the default build's
counts did not move (json-writer, jwt-verify, http-server-ring,
ring-inplace, runtime-copies are default builds the gate covers; the change
does not alter their compile line, so they are unchanged by construction —
the gate run is the evidence). That run is CI's: the `test (ubuntu-latest, shard N/9)` rows on
the PR's final head, where the shard holding the `instructions` section
prints "PASS  instructions: no benchmark executes more instructions than
bench/instructions.json allows"; a local run in a cloud container is not the
evidence. No row of `bench/instructions.json` links SQLite, so the change to
`nish-sqlite.c` moves none either. `route.sh` is not in this repo; it is reported
only if the owner supplies it.

## Acceptance criteria

1. With no `NISH_SQLITE_CFLAGS`, `scripts/build.sh` compiles SQLite with
   exactly the same defines as before, and a program that declares and calls
   `sqlite3_column_text16` links and runs.
2. `NISH_SQLITE_CFLAGS=-DSQLITE_OMIT_UTF16` builds a `nish/sqlite` program
   with no warning, its SQLite reports `OMIT_UTF16`, and its output is
   byte-identical to the default build's.
3. The guide, the security record and the `scripts/build.sh` comment state
   why the option is not a default (the reachable UTF-16 APIs and the UTF-16
   database file case) and how to opt in.
4. The PR records bench/sqlite's SQL modes measured default vs opt-in, with a
   noise band, and a passing `node bench/run.mjs --instructions --check`.
5. Every check named in criteria 1–2 fails when its guard is removed (OMIT_UTF16
   added to the defaults; the opt-in broken).
