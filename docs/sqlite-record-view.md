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
shapes, before that stage is built. Its last section gives the verdict.
Every figure here is from the base commit, 4a982fe8, plus the bench code of
the pull request that adds this note (its squash commit on `main`).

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

## The closure's cost, measured by the `with-record` stage

The stage measured `Cursor.withRecord(fn)` against `Cursor.record` before
writing its guide page, at commit 0271e451 (the stage's runtime and `std/`
commit, which a squash merge drops), with the method above: callgrind over
the whole run of a copy of `bench/sqlite/main.ts` built with
`--allow-panics`. The copy lives outside the repository and `bench/` is
unchanged, so no commit `main` can reach reproduces these figures: the
adopt stage, which owns `bench/sqlite/`, is to measure them again from a
bench in the repository and replace this table. The copy adds a mode `notesview` to
the `notes` reader whose one change is how a row's bytes are reached:
`read` copies with `cur.record(this.buf)` as the bench does, and `readView`
reads the record in place,

```ts
readView(cur: Cursor, f: Fold): boolean {
  const id: i64 = cur.rowid()
  const rec: NoteRecord = this
  const r = cur.withRecord((view: readonly u8[]): boolean => rec.decode(view, toI32(view.length), id, f))
  return r.isOk() && r.value
}
```

and both hand the bytes to the same `decode`, the bench's header walk taking
`readonly u8[]`. The rowid is read before the call, since every handle call
inside it answers `MISUSE`.

```
valgrind --tool=callgrind ./nish notes     build/bench/sqlite/notes-<shape>.db <calls>
valgrind --tool=callgrind ./nish notesview build/bench/sqlite/notes-<shape>.db <calls>
```

with small at 2,000 calls (40,000 rows), kb at 500 (10,000) and overflow at
200 (4,000). Each pair printed the same checksum. Whole-run instructions
divided by rows:

| Shape | `record` Ir/row | `withRecord` Ir/row | Change |
| --- | ---: | ---: | ---: |
| small | 1,923.1 | 1,918.7 | −4.4 |
| kb | 2,735.2 | 2,483.2 | −252.0 |
| overflow | 3,166.1 | 3,213.5 | +47.4 |

So the lend, the closure call and the give-back together cost 50.6 Ir a
row on both on-page shapes. That figure is inferred, not counted: it is the
copy a shape saves less the gain it shows (small's 55.0 Ir copy less its
4.4 Ir gain, and kb's 302.6 Ir copy less its 252.0). A `-g` build's self
costs on small name where it goes, but they do not add up to it:
`nishsqlite_cursor_lend` 57 Ir a row, `record_of` (inlined into the copying
path, a call here) 23, `nishsqlite_cursor_give_back` 19 and the arrow 23,
122 in all, against the copying path's `nishsqlite_cursor_record` 56 and
`memcpy` 51, with the reader's own frame 16 lower. A `-g` build inlines
differently from the measured one, so these show where the cost sits, not
its size.

**Verdict: the one-KB threshold stands.** The fixed cost, 50.6 Ir, is
below the about 128 Ir the copy costs at one KB (27.6 Ir plus 0.0978 Ir a
byte), so a reader of on-page rows of one KB or more gains: about 77 Ir a
row at one KB by that line, and 252 Ir a row, 9.2% of the profiled run's
instructions divided by its rows, on kb's rows of about 2.8 KB. On small
rows the closure costs nearly all the copy saves: withRecord is 4.4 Ir a
row (0.2%) faster there, too little to recommend a switch, so `record`
stays the reader for small rows. By the same line the copy costs the same
50.6 Ir at about 235 bytes, so the break-even is well below one KB. The
advice stays at one KB because no shape between small's 104 bytes and kb's
2.8 KB was run: the gain there is read off a line fitted to two points,
and below one KB it is under 77 Ir a row, about 3% of a row's read at
most, a gain a reader's closure is not worth until measured. An overflow
record is copied either way, into the cursor's buffer instead of the
caller's, so withRecord pays its fixed cost and saves nothing: overflow
rows read 47.4 Ir (1.5%) slower, and `record` stays their reader too.
