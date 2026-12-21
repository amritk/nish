# runtime/sqlite/

The [SQLite](https://sqlite.org/) amalgamation, vendored so that a Nish program
that calls SQLite links it with no library installed on the system.

| | |
| --- | --- |
| Version | 3.54.1 (`SQLITE_SOURCE_ID` `2026-10-16 14:45:20 555e07ef…`) |
| From | <https://sqlite.org/2026/sqlite-amalgamation-3540100.zip> |
| SHA3-256 of the archive | `92281c86e2957f9b9305890f9ac04204caa7b677cc868dc326d942689df28e30` |
| SHA3-256 of `sqlite3.c` | `e2b869d3003b33c942b7dd7063604fbc53553e1b66609570df39b9b7b558ee81` |
| SHA3-256 of `sqlite3.h` | `15ef3f5dbc4a7a980f828fa0d1e473cee5a124e7bb77e9bc70fc0bfa3f9a2af8` |
| Taken | `sqlite3.c` and `sqlite3.h`, byte for byte; not `shell.c` or `sqlite3ext.h` |
| Vendored | 2026-10-24 |
| Licence | public domain ([sqlite.org/copyright.html](https://sqlite.org/copyright.html)); `LICENSE.md` is upstream's, from <https://sqlite.org/src/raw/LICENSE.md?ci=version-3.54.1> |

`sqlite3.c` and `sqlite3.h` are never edited. A change SQLite needs is a
compile-time option in `scripts/build.sh`, or code in a file of our own beside
them.

## How it is linked

`nish-sqlite.c` starts with `#include "sqlite3.c"`, so SQLite and the
`nish/sqlite` adapter are one unit: the cursors call SQLite's internal
functions, which are `static` in the amalgamation
([docs/sqlite-cursor.md](../../docs/sqlite-cursor.md#the-build-decision)).
`scripts/build.sh` compiles every `*.c` here except `sqlite3.c` for a link
whose IR declares an `sqlite3_*` or `nishsqlite_*` function, and for no other
link. The options are
in `build.sh`, under "SQLite's compile-time options". `NISH_SQLITE_CFLAGS` adds
to them (`docs/guide/using-nish/cli.md`). `nish --link` and `nish run` compile
these units once per recipe into an entry of the runtime cache of their own
(`src/compile.ts`, `cachedRuntime`). `src/driver/run-cache.ts` reads this directory
for the units and the files the cache key fingerprints (`sqliteUnits`,
`sqliteFingerprint`), so a file added here needs no list updated.
`tests/run.js` ("sqlite-link") checks the two hashes above against the files.

## The page cache

`nish-sqlite.c` installs SQLite's default page cache, pcache1, through
`SQLITE_CONFIG_PCACHE2` from a constructor, before anything can start SQLite:
the methods `SQLITE_CONFIG_GETPCACHE2` hands out, behind a handle of the
adapter's own. No SQLite struct is read or written; the page memory's
allocator, below, measures pcache1's page header with `sizeof`. pcache1 keeps the largest
page number it has held, so that the truncate after a commit visits only the
hash slots past the database's end; once that span is as wide as the hash
table, the truncate visits every slot. A B-tree split that hands its new pages
numbers out of order swaps two of them through the lock-byte page's number
(`balance_nonroot`), and that rekey leaves pcache1's largest number there:
every later commit's truncate would walk the whole hash table, which grows
with the cache. The handle keeps its own bound on the cache's page numbers,
raised by a fetch or rekey above it and brought back down when a page parked
above every other moves again, and passes a truncate on only when the bound
reaches its limit, that is, when there may be pages to drop. A second number,
`below`, bounds every page but the parked one (and equals the bound when none
is parked), so a fetch at or under it, which every cache hit is, costs one
compare and no call; the pager's reads all ask to create a missing page, so a
test of that flag would skip nothing. Pages that leave the cache only make the
bound looser. `tests/runtime/sqlite-pcache-test.c` (the
"sqlite-link" section) checks it against a record of every page the default
cache holds, over commits of random index keys and rollbacks.

## The page cache's memory

The same constructor wraps SQLite's default allocator through
`SQLITE_CONFIG_MALLOC`. Once a page cache of 2 MiB or more is asked for
(the handle's `xCachesize`, its page count times `xCreate`'s page size plus
extra), every `sqlite3_malloc` of exactly that cache's page allocation,
pcache1's `szAlloc`, is served from slabs: 2 MiB chunks of one range
reserved `PROT_NONE` and `MAP_NORESERVE` at the first such cache (16 GiB, or
an eighth of a finite `RLIMIT_AS`, which counts it in full), each chunk
made writable, advised `MADV_HUGEPAGE` and carved into slots of that size. A
64 MiB cache's pages then sit on some 33 transparent huge pages, one TLB
entry each, rather than on 16,384 pages of 4 KiB spread over glibc's heap.
Every other call, and every call while no cache that large exists (the
default `cache_size` is 2,000 KiB), is the default allocator's, unchanged.
A chunk whose slots are all free is given back with `MADV_DONTNEED`, except
the last of its size. With THP `never` the slabs are the same on 4 KiB pages,
and where the range cannot be reserved nothing changes.

A chunk is made as the cache fills, which in a server is while it serves, so
it is written in full (`MADV_POPULATE_WRITE`) before it is advised, never
after: under THP defrag `madvise`, Ubuntu's default, a page fault in an
advised range compacts memory synchronously, and on a 1 vCPU, 2 GB box
holding 300,000 connections, with 100 to 180 MB free, a server built with
Nish 0.70.0, whose ring tables and cache chunks were advised first and
faulted in as they filled, showed 51 to 63 `compact_stall`s in five minutes
against 0 on 0.69.0, nearly all failed, and its event loop stalled on each
(`docs/BENCHMARKS.md`, "Huge pages that never stall a server"). Committed first, a chunk is on
whatever pages the kernel has free with no compaction, 4 KiB ones under THP
`madvise`, and `khugepaged`, the kernel's own thread, collapses it into a
huge page later; a chunk whose commit fails is never advised. A chunk given
back is advised `MADV_NOHUGEPAGE` until it is made again, so its next commit
compacts nothing either. The environment variable `NISH_HUGE_PAGES=eager`
advises each chunk first, as 0.70.0 did, for a program that fills its cache
before it serves; `NISH_HUGE_PAGES=0` engages no slab, as before 0.70.0.
`tests/runtime/sqlite-huge-test.c` (the "sqlite-link" section) checks it.
`docs/security/sqlite.md` records the memory it keeps (SQL-8).

## Updating

1. Download the new `sqlite-amalgamation-<NNNNNNN>.zip` from
   <https://sqlite.org/download.html>. Check its SHA3-256 against the one on
   that page.
2. Copy `sqlite3.c` and `sqlite3.h` over the ones here, unchanged. Replace
   `LICENSE.md` with the one tagged for that version, if it differs.
3. Update the table above, the two file hashes included (`openssl dgst
   -sha3-256 sqlite3.c sqlite3.h`), the version in `THIRD_PARTY_NOTICES.md`, and the
   numbers in `tests/link/sqlite_link*/expected.out`.
4. Re-check every internal SQLite function the cursor adapter in
   `nish-sqlite.c` calls, the list in
   [`docs/sqlite-cursor.md`](../../docs/sqlite-cursor.md#what-the-adapter-calls):
   these are `SQLITE_PRIVATE`, not SQLite's API, and a release may change one
   without notice. Diff each one's declaration and body against the old
   `sqlite3.c`, including what it asserts about the mutex and the cursor's
   state, and the `KeyInfo` fields the adapter fills by hand against
   `sqlite3KeyInfoOfIndex`. Update the adapter and that list for any change.
5. Run `node tests/run.js link`, `node tests/run.js sqlite-link`,
   `WASI_SYSROOT=/usr node tests/run.js wasi` and the third-party-licence
   section.
