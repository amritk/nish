# Where `Cursor.record`'s instructions go

[`Cursor.record`](sqlite-cursor.md) copies the row a cursor is on, SQLite's
record exactly as the database stores it, into a buffer the caller owns. A
reader that decodes the record format itself (the twelve-dollar server
contest's `Rec` is one) then reads only the fields it needs. The copy also
includes bytes that reader never reads, and the buffer has to grow to the
longest record. The `with-record` stage added `Cursor.withRecord(fn)`,
which lends SQLite's local payload to `fn` as a readonly `u8[]` and falls back
to a copy for a record that spills onto overflow pages
([docs/sqlite-cursor.md](sqlite-cursor.md#the-surface)).

This note measures what such an in-place read could save, for three row
shapes, before that stage is built, and its "Verdict" gives the advice.
Every figure up to that section is from the base commit, 4a982fe8, plus the
bench code of the pull request that adds this note (its squash commit on
`main`). The last section measures the built `Cursor.withRecord` from the
adopt stage's bench code and corrects the verdict's figures.

## The walk

`bench/sqlite` has a record walk, the `notes-*` workloads
([bench/README.md](../bench/README.md), "The record walk"). Each call does
the following:

1. seeks a random id on a `notes` table and reads 20 rows with `record`;
2. grows its buffer when a record is longer than the buffer;
3. walks each record's header in Nish (`NoteRecord` in
   `bench/sqlite/main.ts`);
4. folds the id, `user_id`, the score, `title`, `created_at`, and `body`'s
   length, first 16 bytes and last 16.

The Nish side holds one read transaction (`beginRead`) across the timed loop.
`twin.c` reads the same rows with SQLite's C API (`sqlite3_column_*`, with no
copy), inside one untimed `BEGIN` and `COMMIT`, so neither side takes the
file's lock a call. `RowRecord.read` in `std/sqlite.ts` reads a row with the
same `Cursor.record` call and the same grow-and-retry, so the breakdown below
is also where its read goes.

The three databases differ only in `body`'s length, on SQLite's
default 4,096-byte page:

| Shape | `body` | Where a record lives |
| --- | --- | --- |
| small | 40 to 400 bytes | on its page |
| kb | 2,000 to 3,500 bytes | on its page, which holds at most 4,061 bytes of one |
| overflow | 6,000 to 24,000 bytes | spills onto overflow pages, every row |

The profile confirms the placement of every row. In the kb run, SQLite's
`accessPayload`, the overflow read, is called 0 times. In the overflow run,
it is called for every row (4,000 of 4,000). `twin notes-seed` also refuses
a shape whose longest record would fit on its page while its shortest spills.

## Where the instructions go

`node bench/sqlite/profile.mjs` produced these counts.

It builds `main.ts` the same way `run.mjs` builds it (`--link`), with `-g`
added to keep the line tables. It then runs the build under callgrind:

- the small shape at 2,000 calls (40,000 rows);
- the kb shape at 500 calls (10,000 rows);
- the overflow shape at 200 calls (4,000 rows).

The counts are instructions retired (Ir). Load on the machine does not change
them, and no cache was simulated. Each figure is the step's count divided by
the rows read. A step owns every instruction whose source line it names,
including inlined lines.

There are a few more `record` calls than rows (40,007 for 40,000 rows, 10,005
for 10,000, 4,004 for 4,000). Each extra call is a retry after the buffer
grew. The buffer starts at 256 bytes and grows to the longest record, so the
growth costs a handful of calls per run.

| Step | small | kb | overflow | small, `--threads` |
| --- | ---: | ---: | ---: | ---: |
| record | 11.0 | 11.0 | 11.0 | 11.0 |
| lookup | 24.0 | 24.0 | 24.0 | 27.0 |
| lock | | | | 4.0 |
| has_row | 2.0 | 2.0 | 2.0 | 2.0 |
| moved | 4.0 | 4.0 | 4.0 | 4.0 |
| size | 66.4 | 63.9 | 77.7 | 67.4 |
| checks | 3.0 | 3.0 | 3.0 | 3.0 |
| fetch | 14.0 | 14.0 | 14.0 | 14.0 |
| memcpy | 55.0 | 302.6 | | 55.0 |
| overflow | | | 760.8 | |
| unplaced | 8.0 | 8.0 | 7.0 | 8.0 |
| **`Cursor.record`** | **187.4** | **432.6** | **903.5** | **195.4** |
| the whole run | 1,917.0 | 2,738.1 | 3,163.6 | 1,946.0 |

Ir a row. A blank cell is a step the run never took. The last row is the run's
total over its rows: the walk with its decode and the seek, plus opening the
database and the process's start, which a run of this length spreads thin.

- **record**: `std/sqlite.ts`'s `record` (lines 1013 to 1019), which makes
  the call, tests `n < 0` and builds the `Result`.
- **lookup**: the adapter's entry and its handle lookup (`cursor_of`, then
  `slot_of`'s bounds and generation tests).
- **lock**: `sqlite3_mutex_enter` and `sqlite3_mutex_leave`. A `--link` build
  compiles SQLite with `THREADSAFE=0`, which compiles them away.
- **has_row**, **checks**: the adapter's own tests.
- **moved**: `sqlite3BtreeCursorHasMoved`.
- **size**: `sqlite3BtreePayloadSize`, with the `getCellInfo` it calls.
- **fetch**: `sqlite3BtreePayloadFetch`, and the test that the whole record
  is local.
- **memcpy**: the copy of a local record and its `sz > 0` test.
- **overflow**: `sqlite3BtreePayload` (SQLite's `accessPayload`), the read
  of a record that spills.
- **unplaced**: inlined instructions that the line table gives no line.

The `--threads` build compiles SQLite with `THREADSAFE=2`, and its
connection has no mutex, so the lock is two null tests, 4 Ir a row. The
handle lookup costs 3 Ir more there. Neither step depends on the row's shape.

## An in-place read's saving

An in-place read still pays for every step except the copy. It needs the
lookup to find the cursor, `CursorHasMoved` to refuse a stale row, the
payload size, and `PayloadFetch` to get the pointer it lends. What it drops
is the memcpy step and the buffer's growth.

| Shape | memcpy step, Ir a row | Of `Cursor.record` | Of the whole run |
| --- | ---: | ---: | ---: |
| small | 55.0 | 29.3% | 2.9% |
| kb | 302.6 | 70.0% | 11.1% |
| overflow | 0 | 0% | 0% |

The small shape's 55.0 Ir is mostly the call into `memcpy` and its setup, not
the bytes. A `withRecord(fn)` call adds its own cost for the closure call, and
that cost could take back much of this saving. The kb shape's 302.6 Ir is the
bytes: about 2,800 of them a row, copied by `memcpy`'s vector loop. The
overflow shape has no local copy to drop. Its 760.8 Ir go to `accessPayload`,
which copies each page's piece into the buffer (`copyPayload`, about 243 Ir a
row) and reads the overflow pages through the page cache. A record that spans
pages has no contiguous bytes to lend, so `with-record` copies it as `record`
does today.

### The saving by record length

The two on-page shapes give the memcpy step at two record lengths. The
records are the body plus about 60 bytes of header, `user_id`, score, `title`
and `created_at`. Over each table the mean record is 280.2 bytes for small
and 2,812.3 bytes for kb. A line through the two points is

    memcpy step ≈ 27.6 Ir + 0.0978 Ir a byte

that is, about 98 Ir for each 1,000 bytes copied on top of a fixed part. The
27.6 Ir is where a line through two points meets zero length, not a measured
cost of calling `memcpy`. It is two points, not a fit, measured between 280
and 2,812 bytes; past 2,812 bytes it is an extrapolation. The rest of
`Cursor.record` stays at 130.0 to 132.4 Ir a row on a page, whatever the
length. So the share an in-place read can drop grows with the record:

| Record | Saving, Ir a row | Of `Cursor.record` |
| ---: | ---: | ---: |
| 280 bytes (small's mean) | 55.0, measured | 29.3% |
| 1,000 bytes | about 125 | about 49% |
| 2,812 bytes (kb's mean) | 302.6, measured | 70.0% |
| 4,061 bytes | about 425 | about 76% |

The 1,000-byte row comes from the line between the measured points; the
4,061-byte row extrapolates it past the longest measured mean. Their shares take the
rest of the read as 131 Ir, the mean of the two measured shapes.

## The timed walk

`node bench/sqlite/run.mjs` timed the walk at the base commit, 12 rounds, on
SQLite 3.54.1, with both sides in one read transaction. The figures are ns a
call of 20 rows. The noise band is the build against its byte-identical copy.

| Workload | Nish median (min) | C median (min) | Nish − C, median | Noise band, min / median |
| --- | ---: | ---: | ---: | ---: |
| notes-small | 4,586 (3,668) | 5,012 (4,465) | −8.5% | 1.5% / 1.8% |
| notes-kb | 17,943 (14,798) | 19,316 (14,445) | −7.1% | 5.2% / 7.3% |
| notes-overflow | 48,277 (35,984) | 65,798 (45,206) | −26.6% | 1.7% / 4.0% |

On small rows Nish's walk is 8.5% faster than `twin.c`'s at the median,
outside the 1.8% band. `twin.c` steps a prepared statement and reads six
columns a row through `sqlite3_column_*`, and this note does not break down
where its time goes. On kb rows the −7.1% is inside the 7.3% band at the
median, and at the minimum C is faster by 353 ns: the two sides cannot be told
apart there. On overflow rows Nish is 26.6% faster, outside the 4.0% band. A
time saving smaller than a shape's band cannot be shown on this machine, so
the instruction counts above are the measure the verdict rests on.

The other workloads of the same run, at the base commit:

| Workload | Nish median | C median | Nish − C, median | Noise band, median |
| --- | ---: | ---: | ---: | ---: |
| lookup | 5,163 | 5,228 | −1.3% | 1.5% |
| feed | 15,659 | 14,552 | +7.6% | 2.4% |
| insert | 15,008 | 15,085 | −0.5% | 5.0% |
| insert-txn | 4,453 | 4,594 | −3.1% | 1.2% |

The feed's cursor variants, Nish only: `feed-cursor-walk` 10,065,
`feed-cursor-count` 8,122, `feed-cursor-row` 10,577 and `feed-cursor`
11,959 ns a call at the median, each with a band of at most 0.9%.

## The other benches at the base commit

The plan records these so that the `with-record` stage has a base to compare
against. Each ran once at the base commit with this PR's bench code, on the
same machine (Intel Xeon at 2.30 GHz, 4 threads), one at a time, with
nothing else running. Medians are typical figures and maxima are quoted as
maxima.

**`bench/json-writer`**, 16 rounds of 2,000,000 writes, ns an op:

| Case | Median | Min | Noise band, median |
| --- | ---: | ---: | ---: |
| minified | 38.5 | 36.5 | 0.5% |
| pretty | 49.5 | 47.6 | 0.1% |
| f64 | 300.2 | 228.1 | 0.8% |

**`bench/jwt-verify`**, ns an op, Nish's median (max), with each case's band:

| Case | Nish | v3 | Band |
| --- | ---: | ---: | ---: |
| verify 148 B | 794.1 (912.4) | 879.1 | ±2.5% |
| verify 507 B | 2,259.6 (2,784.0) | 2,526.4 | ±1.2% |
| midstate 104 B | 223.5 (252.1) | 230.4 | ±0.4% |
| midstate 463 B | 453.2 (541.5) | 448.9 | ±1.1% |
| decode-server 148 B | 245.6 (270.6) | 234.4 | ±1.2% |
| decode-std 148 B | 412.7 (477.4) | 436.8 | ±0.4% |
| decode-old 148 B | 457.6 (710.5) | 482.4 | ±2.0% |
| decode-server 507 B | 852.0 (969.0) | 807.2 | ±2.6% |
| decode-std 507 B | 1,375.4 (1,616.3) | 1,426.4 | ±0.2% |
| decode-old 507 B | 1,506.5 (1,881.3) | 1,495.4 | ±1.8% |

**`bench/runtime-copies`**, 666,827 iterations a run: `chars` at a median of
235.6 ns (229.3 to 276.4), band ±3.0%.

**`bench/ring-inplace --quick`**, 5 rounds of 3,000 messages, the consumer's
p50 in ns as the bench prints it, the figure with its range over the rounds,
and its band:

| Record | copied | in place | consumer |
| ---: | ---: | ---: | ---: |
| 1 KB | 910 (830 to 960), ±3.6% | 1,030 (860 to 1,070), ±1.0% | 1,040 (960 to 1,070), ±1.9% |
| 4 KB | 2,975 (2,760 to 4,660), ±2.8% | 2,720 (2,500 to 2,780), ±1.5% | 2,860 (2,430 to 2,990), ±4.0% |
| 10 KB | 3,865 (3,410 to 5,420), ±3.6% | 3,395 (3,100 to 4,760), ±2.8% | 3,515 (3,050 to 4,800), ±9.3% |

**`bench/http-server-ring/run.sh --quick`**, one run of each design, 1,024
connections, 4 s windows, a 102-byte response, server time in µs a request:

| Rate | ring | ring-copy | epoll | epoll-copy | ring vs epoll |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 10,000/s | 8.25 | 9.50 | 9.25 | 7.25 | −10.8% |
| 100,000/s | 7.75 | 7.90 | 7.57 | 7.30 | +2.4% |

A quick run is one run of each design, and its bands are wide: ring against
its copy is 15.2% at 10,000/s and 1.9% at 100,000/s, and epoll against its
copy is −21.6% and −3.6%. Its p99 bands run to 459%. These are a base to
rerun against, not a comparison between the designs.

### The instructions gate

`node bench/run.mjs --instructions --check` exits 1 in this container at
4a982fe8. It reports 29 of the 68 rows above `bench/instructions.json` by
more than the +0.100% tolerance. Among them are std-threads at +7.354%,
strbuild at +5.925%, Storage at +4.146% and std-text at +2.918%. Five rows
read below their baselines, and the other 34 pass. This container has
valgrind 3.22.0 and glibc 2.39. 46 of the file's entries are stamped
`valgrind-3.26.0`, which means CI's runner counted them, with glibc 2.43.
28 of the 29 rises are among those 46. The 29th is strbuild, which
`bench/README.md` ("Which environment a count is from") already names as
moving with the environment. So the failure is in the environment, not the
code: CI's own run at 4a982fe8 passes. That run is the `instructions`
check of `test (ubuntu-latest, shard 8/9)`, under valgrind 3.26.0. All 68
of its rows pass:

- 29 match their baseline exactly.
- The largest rise is map-wordcount's +0.056%.
- std-http1 reads 0.636% below its baseline.

Its strbuild, std-threads, std-text and Storage counts equal their
baselines. This stage adds no row to the file and moves no counted program,
so the PR's own shards answer for the gate.

## Verdict

The readers `with-record` is for are ordinary SQLite readers whose rows stay
on their page but are not small: a row with a JSON document, a text body or a
blob of one to four KB, under the 4,061-byte local maximum of a 4,096-byte
page. For them the copy is most of the read. On kb rows, 2,812 bytes on
average, it is 302.6 of `Cursor.record`'s 432.6 Ir a row (70.0%), and 11.1% of
the profiled run's instructions divided by its rows. By the line above it is
about 125 Ir a row at 1,000 bytes, and, extrapolated, about 425 Ir at the
local maximum, roughly 98 Ir for each further
1,000 bytes, while the rest of the read stays at about 131 Ir.

What an in-place read cannot touch is about the same for every shape, 130 to
143 Ir a row: the lookup, `CursorHasMoved`, the payload size, the fetch and the
`Result`. The size step alone is 64 to 78 Ir.

Small-row readers stand to gain little and could lose. On small rows, 280
bytes on average, the copy is 55.0 Ir: 29.3% of `Cursor.record`, and 2.9% of the profiled
run's instructions divided by its rows. That run's total includes the
decode, the seek, opening the database and the process's start, so the 2.9% is not a share of the
timed walk's call, and this note claims no time saving on small rows from
it: the timed walk is not measured with and without the copy. A
`withRecord(fn)` call pays for its closure call, which this note does not
measure. Where that costs more than the copy it saves, about 55 Ir at small's
mean length by the measured point, a small-row reader gets slower by
switching. The contest's figure,
a record fetch at about 2.4K instructions a feed against 0.8K for a C reader,
is mostly not the copy: on small rows the copy is 55 of 187 Ir.

Rows that spill save nothing. Their 760.8 Ir go to `accessPayload`, and a
record that spans pages has no contiguous bytes to lend, so `with-record`
copies it as `record` does.

**Verdict: worth it for ordinary readers of on-page rows of one KB or more;
go on to the `with-record` stage, and keep `record` for small rows.** Its gate
is notes-kb's instruction count, which should fall by most of the memcpy
step's 302.6 Ir a row. notes-small should not rise: if the closure costs more
than the 55.0 Ir it saves there, the stage records that and keeps `record` as
the reader for small rows. notes-overflow should not move. The one-KB line
is argued from instruction counts alone: the `with-record` stage measures
the closure's cost first, and the threshold stands only if the saving at one
KB, about 125 Ir, still exceeds it.

## The closure's cost, measured by the adopt stage

The `with-record` stage first measured `Cursor.withRecord(fn)` against
`Cursor.record` at commit 0271e451, from a copy of `bench/sqlite/main.ts`
outside the repository, and read a fixed cost of 50.6 Ir a row from it. No
commit `main` can reach reproduces those figures, so the adopt stage
measured them again from the bench in the repository. The figures below
replace them. They come from this PR's bench code (its squash commit on
`main`), built with the PR's compiler, `std/` and runtime, which are
`main`'s at 14be0bfe: the PR changes only `bench/` and documentation. The
copy path's "before" is `main` at 7752edf1, the commit before `withRecord`
landed, with its own bench code. The machine is not the one above: a 4-core
Intel Xeon @ 2.10GHz VM, Linux 6.18.44, Ubuntu clang 18.1.3, SQLite
3.54.1, valgrind 3.22.0.

`bench/sqlite`'s `notesview` mode is the `notes` walk with one change, how
a row's bytes are reached. `NoteRecord.read` copies with
`cur.record(this.buf)`, and `readView` reads the record in place:

```ts
readView(cur: Cursor, f: Fold): boolean {
  const id: i64 = cur.rowid()
  const rec: NoteRecord = this
  const r = cur.withRecord((view: readonly u8[]): boolean => rec.decode(view, toI32(view.length), id, f))
  return r.isOk() && r.value
}
```

Both hand the bytes to the same `decode`, the header walk taking
`readonly u8[]`. The rowid is read before the call, since every handle call
inside it answers `MISUSE`. `node bench/sqlite/run.mjs` times
`notes-small-view`, `notes-kb-view` and `notes-overflow-view` beside the
copying workloads and checks that each prints its copying twin's checksum.

### Instructions

```
valgrind --tool=callgrind build/bench/sqlite/nish notes     build/bench/sqlite/notes-<shape>.db <calls>
valgrind --tool=callgrind build/bench/sqlite/nish notesview build/bench/sqlite/notes-<shape>.db <calls>
```

with small at 2,000 calls (40,000 rows), kb at 500 (10,000) and overflow at
200 (4,000), on the binary `run.mjs` builds (`--link`, no `-g`), and the same
`notes` runs on 7752edf1's. Each shape's three runs printed the same
checksum (small 3797774699, kb 901629304, overflow 707151430). Whole-run
instructions divided by rows:

| Shape | `record`, 7752edf1 | `record`, this PR | `withRecord`, this PR | `withRecord` − `record` |
| --- | ---: | ---: | ---: | ---: |
| small | 1,915.7 | 1,909.6 | 1,910.2 | +0.6 (+0.03%) |
| kb | 2,726.7 | 2,720.5 | 2,473.6 | −246.9 (−9.1%) |
| overflow | 3,154.0 | 3,147.9 | 3,200.3 | +52.4 (+1.7%) |

**The copy path is no slower.** `record` reads 6.1 to 6.2 Ir a row fewer at
this PR than at 7752edf1 on every shape. The saving is outside
`Cursor.record`: `node bench/sqlite/profile.mjs` at this PR counts its steps
as the table [above](#where-the-instructions-go) does at 4a982fe8, 187.4 Ir a
row on small and 432.6 on kb, with memcpy at 55.0 and 302.7, and 905.0 on
overflow against 903.5 (its overflow step 762.2 against 760.8).

**The fixed cost is 55.7 Ir a row.** It is inferred, not counted: the copy a
shape saves less the gain it shows, with the copy from the same commit's
profile. Small's 55.0 Ir copy plus its 0.6 Ir loss is 55.6, and kb's 302.7
less its 246.9 gain is 55.8. The two shapes agree to 0.2 Ir, so the lend,
the closure call and the give-back cost the same whatever the record's
length. 0271e451's copy read 50.6, about 5 Ir less.

### Time

`node bench/sqlite/run.mjs --no-rust --only notes-small,notes-kb,notes-overflow,notes-small-view,notes-kb-view,notes-overflow-view`,
12 rounds, ns a call of 20 rows. The band is the build against its
byte-identical copy; "− record" is the view's median less its copying twin's,
in the same rounds.

| Workload | Median (min) | IQR | Band, min / median | − record, median |
| --- | ---: | ---: | ---: | ---: |
| notes-small | 3,662 (3,545) | 421 | 1.1% / 4.1% | |
| notes-small-view | 3,684 (3,522) | 429 | 0.8% / 1.3% | +22 (+0.6%) |
| notes-kb | 16,257 (13,308) | 2,960 | 0.8% / 6.2% | |
| notes-kb-view | 16,380 (14,190) | 2,987 | 3.1% / 9.2% | +122 (+0.8%) |
| notes-overflow | 39,574 (34,402) | 7,691 | 0.6% / 0.3% | |
| notes-overflow-view | 38,006 (33,376) | 5,756 | 2.8% / 0.1% | −1,568 (−4.0%) |

No difference here is outside both the band and the IQRs. kb's 9.1% fewer
instructions do not show in time: its views' median band is 9.2%. Overflow's
−4.0% is outside its 0.1% median band but less than either IQR, and its
instructions rose, so this run does not separate it from noise. The copy
path against 7752edf1, run separately with the same command less the views,
reads 3,754 (3,600), 15,671 (13,732) and 41,234 (35,024) ns at the median
(min) on small, kb and overflow: −2.5%, +3.7% and −4.0% at this PR, each
inside the larger of the two runs' median bands (2.4% and 4.1%, 5.3% and
6.2%) or, for overflow, their IQRs (6,105 and 7,691).

### The contest feed

`bench/sqlite-feed` ([bench/README.md](../bench/README.md#the-contest-feed))
answers the twelve-dollar server challenge's `GET /feed` as the contest
submission does, against the same answer written from records read in place.
`before` is the submission's reader: each of the 20 posts and its author is
copied by `Cursor.record` into the submission's `Rec`, whose header walk has
a fast path for its own fields. `after` seeks the same rows and reads each
with `withRecord`, decoding the lent view with the same fast path. Both
write the same 4,793-byte answer, about 240 bytes a post with its author;
`--validate` checks that the two answers are the same bytes and that they
parse to what the challenge's reference query gives. Each post is two records, so a feed of 20 posts is 40
`record` or `withRecord` calls. `overflow.db` is the same database with 40
bodies widened to 6,000 to 24,000 bytes, the 20 the feed reads among them, so
every body the feed reads spills.

Callgrind, the `--link` binary, 2,000 feeds on `feed.db` and 200 on
`overflow.db`, whole run divided by posts. Both forms print the same
checksum (2684643718 and 3774960132):

| Database | `before` Ir/post | `after` Ir/post | `after` − `before` |
| --- | ---: | ---: | ---: |
| feed.db | 4,357.2 | 4,469.3 | +112.1 (+2.6%) |
| overflow.db | 110,886.7 | 108,074.7 | −2,812.1 (−2.5%) |

`node bench/sqlite-feed/run.mjs`, 12 rounds, ns a feed of 20 posts; the band
is each form's copy against its build:

| Database | `before` median (min), IQR | `after` median (min), IQR | after / before | Band, before; after |
| --- | ---: | ---: | ---: | ---: |
| feed.db | 4,890.1 (4,615.6), 271.0 | 5,004.2 (4,711.5), 416.7 | 1.023 | −0.4%; +0.2% |
| overflow.db | 302,370 (294,786), 12,823 | 294,970 (284,448), 5,484 | 0.976 | +0.7%; +1.9% |

**On the contest's rows `withRecord` loses.** The feed reads 2.3% slower at
the median, outside both bands though inside `after`'s IQR, and runs 112 Ir a
post more, about 56 for each record. That is far more than the walk's 0.6
Ir a row on records of similar length. A `-g` build's self costs show where
it sits, not its size, since a `-g` build inlines differently. Divided by
posts:

- `after` adds `nishsqlite_cursor_lend` (114 Ir) and
  `nishsqlite_cursor_give_back` (38), and spends 76 more in `record_of`.
- `before` spends `nishsqlite_cursor_record` (130) and `memcpy` (41) on the
  copy.
- The decoders are within 56 Ir of each other, and `after`'s is the cheaper:
  `Fields.read` 307 against `Rec.read`'s 363.

The two forms differ in more than the read, though: `after`'s two arrows,
and its writes from the view rather than from `Rec`'s buffer, are frames
`before` does not have. So the 56 Ir a record is the cost of reaching
`withRecord` from this reader's shape, not of the lend alone.

An earlier version of the `after` form decoded the view with a general
header walk, without the submission's fast path. It read 341.6 Ir a post
more than `before`, timed at 1.048. About 152 Ir of that was the decoder, not
the lend; matching the decoders gives the figures above.

On `overflow.db`, where every post spills, `after` is 2,812 Ir a post (2.5%)
and 2.4% in time below `before`, outside both bands. Both forms copy those
records, `record` into `Rec`'s buffer and `withRecord` into the cursor's.
This note does not break down where the 2,812 Ir go.

Two rules of the checker shaped the `after` form. A method a lent view
reaches must be declared before the method that lends it. A lent view may
reach at most 8 distinct signature and parameter pairs (`LEND_DEPTH` in
`src/features/module-storage/storage.ts`; NL2842 past it), so the fast path is written inline
in `Fields.read` rather than split into helpers.

**Verdict: the one-KB threshold stands; `record` stays the reader for small
rows, and the contest's reader keeps `record`.** The fixed cost is 55.7 Ir,
not 50.6. By the copy's line (27.6 Ir plus 0.0978 Ir a byte), the copy costs
that much at about 287 bytes, not 235, which is about small's 280-byte mean,
where the walk measured +0.6 Ir. At 1,000 bytes the copy is about 125 Ir, so
an on-page reader gains about 70 Ir a row there by the line, and kb's 2.8 KB
rows measured 246.9 Ir a row (9.1% of the run). The advice stays at one KB
for the reason it was given: no shape between small and kb was run, and below
one KB the line promises under 70 Ir a row, about what the contest feed lost
to its reader's shape, 56 Ir a record. On small rows the walk shows no
gain and the contest feed a loss of 2.3%, so a small-row reader keeps
`record`. On overflow rows the walk reads 52.4 Ir a row (1.7%) more, and the
contest feed, whose other work per post differs, 2.5% fewer. Neither shows
a reason to switch an overflow reader, and `record` stays their reader too.
