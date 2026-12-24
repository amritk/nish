# bench/realtime: the bar for a realtime 3D page

A page that draws a 3D scene each frame and talks to a game server has a fixed
time to do it in. This folder holds that bar: one row for each thing WP111
promises, each with a budget, and one command that times them all. The reasons
for the budgets are in
[docs/wp111-realtime-3d-pages.md](../../docs/wp111-realtime-3d-pages.md).

```
node bench/realtime/run.mjs                    # every row that has code to run
node bench/realtime/run.mjs --only server      # one group
node bench/realtime/run.mjs --only loop-thread # one row
node bench/realtime/run.mjs --gpu              # the GPU rows, on a real GPU
```

| Flag | What it does |
| --- | --- |
| `--only <group or row>` | Runs one group (`frame`, `latency`, `start`, `gpu`, `server`) or one row by its id |
| `--rounds N` | Rounds to run; 5 unless given. Fewer than 5 is no evidence |
| `--gpu` | Runs only the rows that need GPU timestamps ([below](#the---gpu-reading)) |
| `--quick` | One round, with rows free to shorten themselves. It shows that every row still answers, and its figures are no reading. The server rows link with the `debug` profile, which takes less time |
| `--rows <folder>` | Reads another folder laid out like this one; `tests/run.js` reads `fixtures/` with it |

A row over its budget is marked `OVER` and listed again under the table, and the
command still exits 0: a shared machine's timing is a reading, not a gate. It
exits 1 when a row is malformed, throws, or runs past its deadline, or when its
page throws or asks for a file that is not there, and 2 when the command line is
wrong. CI runs the harness for correctness only
(`node tests/run.js realtime-bench`).

## The rows

The budgets are for a four-core x86 cloud machine at about 2.3 GHz. A row
starts empty, and the stage in the last column writes the code that fills it.
Until then the harness lists it under "No code to run yet".

| Row (id) | Group | How it is timed | Budget | Filled by |
| --- | --- | --- | --- | --- |
| Building a frame's draw data (`draw-data`) | `frame` | Culling the scene and writing its instances, in blocks of 100 frames | 40 µs | S3 |
| Loop-thread time a frame (`loop-thread`) | `frame` | Time inside the animation-frame callback on the thread the loop runs on, 1920x1080, 4 samples | p50 0.23 ms, p99 1.2 ms | S3 to S5 |
| Encoding a frame (`encoding`) | `frame` | The part of that spent replaying the recorded frame | set from S5's commit; S6 has to lower it | S5 |
| Garbage a frame (`garbage`) | `frame` | Bytes allocated over 2,000 frames under Node, on a fake device that returns the same objects each call, with collection held off | 64 B | S5 |
| Input to draw (`input-to-draw`) | `latency` | A mouse event's timestamp to the submit of the first frame that uses it, p50 and p99, 640x360. The page stands in for the pointer lock, because headless Chromium answers a real one by moving its own cursor without end | p50 14 ms, p99 38 ms, S9's baseline; S7 may not raise it | S9 |
| Frame interval under page work (`frame-interval`) | `latency` | Time between submits with 4 ms of work injected on the page's thread each frame, p99, 640x360 | 44 ms, S9's baseline; S7 has to lower it | S9 |
| First-paint download (`first-paint`) | `start` | Bytes the page downloads before its first frame, gzipped as they are served, comments included. The same with comments stripped, as `scripts/page-sizes.mjs` does, is recorded beside it with no budget | 100 kB | S5 |
| Time to first frame (`first-frame`) | `start` | Navigation to first presented frame, cold cache, loopback | set from S5's commit; S6 has to lower it | S5 |
| GPU time a frame (`gpu-time`) | `gpu` | `--gpu`, on a real GPU named in the result | recorded, no budget | S5 |
| Tick lateness at 64 Hz (`tick-lateness`) | `server` | p99 of the time from when a tick is due to a group's first answer, for every group on the core, 128 clients, 60 seconds | 1 ms | S14 |
| Datagram in to answer out (`answer-time`) | `server` | At the server with 128 clients, from reading an input to sending its answer, less the wait until the tick is due, p50 and p99 | p50 900 µs, p99 2700 µs, S14's baseline; S16 has to lower it | S14 |
| Datagram out to answer in (`round-trip`) | `server` | At the client, from sending an input to its answer, less the same wait. It also sees what a relay adds | recorded, no budget | S14 |
| Clients a core holds (`clients-a-core`) | `server` | At 64 Hz before p99 lateness passes 1 ms or the p99 round trip passes a tick, traffic included | 48, S14's baseline; S16 has to raise it | S14 |
| Memory (`memory`) | `server` | Peak resident set with 16 clients, then for each further 16 | 12 MB, then 4 MB | S14 |

The page rows run on one scene, `scene.ts`: about 450 boxes and 700 moving
parts in about 20 draws, with a shadow map and a depth pre-pass. S3 writes it,
and S4 and S5 extend it. The server rows run on S14's echo server. **Neither may
be shrunk to meet a budget.** A missed budget is recorded with its cause, never
averaged away or reworded.

## Reading a result

Each round times every row twice, as side A and side A′. The two sides run the
same code, so whatever separates them is noise. Every other round runs the rows
backwards, so that no row always follows the same neighbour. Two rows, such as a
race between two candidates, have only each other to follow, so they share the
first place of a round instead.

- **Median** is over both sides of every round.
- **A** and **A′** are each side's own median, with its lowest and highest timing
  in brackets.
- **Band** is the gap between A's median and A′'s. A change smaller than the
  band is one the same code shows against itself, so it is no change.
- **Budget** is a ceiling, or a floor where it says "at least".

A budget is a floor for the work, not its finish: once a row is measured, a
later change may not make it worse by more than the band.

A row that races several layouts prints a line for each. A timing that a row
throws away (a load generator's core past 80 percent, for one) is counted under
"Notes" with its reason, and a row with none left on one side is listed under
"Not measured". It is never replaced by a guess.

A server row counts every delay from when a tick was due, once for each group,
so that a wait for the groups ahead in one process and a wait for the core
between several processes are the same delay. Three rules say what is left out:

- An answer is timed only when it follows a new input. An input that arrives
  second within a tick, or never, leaves an answer untimed, and the note beside
  each latency row prints the share.
- An input that just missed a tick is answered by the next. That extra tick is
  not in the figure, and the same note prints how many inputs waited it.
- A run is kept when the echo sent every answer without giving up its schedule,
  99 answers in 100 arrived and 95 in 100 were timed. Any other run reads as the
  longest time the echo counts, about 200 ms, and never as the few answers that
  were quick. A server that answers fewer than half fails the row.

## The `--gpu` reading

The harness wraps the page's WebGPU, on whichever thread the loop runs, so that
`requestDevice` asks for `timestamp-query` and every pass writes a timestamp at
its start and its end. The page runtime knows nothing of it. The timer adds work
of its own to each frame, which is why `--gpu` runs the GPU rows and no others.

The result names the adapter. The row reads "not measured" where there is no
adapter, where the adapter has no `timestamp-query`, and where it draws in
software, which the harness knows by the adapter's name or its fallback mark.
Headless Chromium in a cloud container does, and its passes run on the CPU. A
figure therefore needs a machine with a GPU.

`gpuTime(frames)` answers `{ adapter, ns, unread }`: the adapter's name, one
figure in nanoseconds for each submit that has a pass, and how many submits it
left out because the GPU reset its clock inside one. The row fails, rather than
leave a pass out of a sum, when a pass writes timestamps of its own and when a
command encoder has more than 32 passes. It also fails when the device refuses a
submit, whose timestamps would otherwise read as a frame that cost nothing.

The harness reaches a worker by adding the timer to the script it serves, so a
worker started from a blob URL is not timed.

## Writing a row

A row is an entry in the `rows` list a file in `rows/` exports; the server's are
in `server/rows.mjs`. Add `measure` to the entry that is already there.

```js
import { percentile } from "../reading.mjs"

export const rows = [
  {
    id: "loop-thread",
    name: "Loop-thread time a frame",
    group: "frame",
    stage: "S3 to S5",
    timing: "time inside the animation-frame callback, 1920x1080, 4 samples",
    metrics: {
      p50: { unit: "ms", budget: 0.23 },
      p99: { unit: "ms", budget: 1.2 },
    },
    measure: async ({ openPage, quick }) => {
      const { page } = await openPage({ path: "bench/realtime/scene.html" })
      const times = await page.evaluate((frames) => window.timeFrames(frames), quick ? 50 : 2000)
      return { values: { p50: percentile(times, 0.5), p99: percentile(times, 0.99) } }
    },
  },
]
```

`measure` is called once for each side of each round, and answers either
`{ values, note }`, with a number for every metric the row declares, or
`{ notMeasured: "why" }`. It is given:

| Name | What it is |
| --- | --- |
| `openPage({ path, root, viewport })` | A page in headless Chromium, 1920x1080 unless `viewport` says otherwise, with its frame-rate limit off. It answers `{ page, served, gpuTime }`: Playwright's page, the files the server has sent so far, and `gpuTime(frames)` for a `--gpu` row |
| `candidate` | The name being raced, for a row that lists `candidates` |
| `round`, `quick` | Which round this is, and whether the row may shorten itself |
| `signal` | Aborted when the row runs past its `deadline` (120 seconds unless the row sets one, and at most 60 under `--quick`). A measure that holds the thread cannot be stopped: its answer is refused when it comes |

Three things to know before timing in a page:

- Every page is served cross-origin isolated, which gives `performance.now()`
  steps of 5 µs rather than 100 µs. That is still coarse beside a 40 µs row, so
  a short row times a block of frames and divides.
- Each page has its own server and its own browser context, so its cache is
  cold.
- An error the page or one of its workers does not catch, or a file it asks for
  that is not there, fails the row whatever `measure` answers. So does a worker
  that does not load, a WebGPU error that no scope caught, and anything logged
  with `console.error`, which is where `startGfx` puts what a frame threw. A
  `SharedWorker` is not watched.

A metric with no budget yet is `budget: null` with a `budgetFrom` that says where
it will come from. When the stage that sets it lands, the number replaces both,
here and in the table above.

## Recorded runs

Each entry gives the table as the harness printed it, with the commit, the CPU
and the round count it prints first. The commit is one `main` can reach. A run
with `--quick`, or with fewer than five rounds, is not recorded.

`draw-data` and `loop-thread` run `scene.ts` and have no recorded run yet: the
first waits for a commit `main` can reach.

### The server rows, S14

`node bench/realtime/run.mjs --only server`, 5 rounds of A and A′, on an
Intel(R) Xeon(R) Processor @ 2.30GHz, 4 cores, Linux x64, Node v22.24.0. The
compiler and `std` are those of `83b73aae`. The files in `bench/realtime/server`
are S14's own at `e640ae39`, a commit of its pull request
([#3869](https://github.com/amritk/nish/pull/3869)); only the budgets in
`rows.mjs` changed after it.

The table marks the answer and clients rows against the budgets that an earlier
version of the rig gave: 1300 µs, 4200 µs and at least 304 clients. That version
did not count a group's wait for the groups ahead of it as lateness, so its
figures are replaced and not compared. The budgets are now this run's baseline
for the set-up it chose, a process a group: 900 µs, 2700 µs and 48 clients.

The generator's busiest core was at most 10% busy, and 20% on the clients a core
holds through a relay. At most 2% of answers were untimed, and 4% for a process a
group. At most 1% of inputs waited an extra tick, and 6% through a relay. What
was chosen, and why, is in
[section 8 of the design](../../docs/wp111-realtime-3d-pages.md#8-the-server-set-up-that-s14-chose).

| Row | Metric | Median | A | A′ | Band | Budget | |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Tick lateness at 64 Hz, straight, one process, speed | p99 | 3.386 ms | 3.462 (3.187 to 4.733) | 3.309 (2.76 to 5.062) | 0.153 | 1 ms | OVER |
| Tick lateness at 64 Hz, through a relay | p99 | 0.8005 ms | 0.874 (0.707 to 0.989) | 0.78 (0.653 to 1.15) | 0.094 | 1 ms |  |
| Tick lateness at 64 Hz, a process a group | p99 | 2.353 ms | 2.375 (2.174 to 3.083) | 2.028 (1.576 to 3.992) | 0.347 | 1 ms | OVER |
| Tick lateness at 64 Hz, x86-64-v3 | p99 | 3.9 ms | 4.099 (3.063 to 4.832) | 3.554 (2.986 to 5.655) | 0.545 | 1 ms | OVER |
| Tick lateness at 64 Hz, profile-guided | p99 | 3.324 ms | 3.271 (2.473 to 4.568) | 3.376 (2.867 to 4.683) | 0.105 | 1 ms | OVER |
| Datagram in to answer out, straight, one process, speed | p50 | 1510 µs | 1531 (1397 to 1671) | 1382 (1297 to 1662) | 149 | 1300 µs | OVER |
| Datagram in to answer out, straight, one process, speed | p99 | 3820 µs | 3911 (3595 to 5235) | 3728 (3100 to 5631) | 183 | 4200 µs |  |
| Datagram in to answer out, a process a group | p50 | 812 µs | 868 (797 to 956) | 725 (579 to 827) | 143 | 1300 µs |  |
| Datagram in to answer out, a process a group | p99 | 2680 µs | 2694 (2454 to 3541) | 2381 (1819 to 4502) | 313 | 4200 µs |  |
| Datagram in to answer out, x86-64-v3 | p50 | 1529 µs | 1606 (1389 to 1670) | 1488 (1364 to 1533) | 118 | 1300 µs | OVER |
| Datagram in to answer out, x86-64-v3 | p99 | 4439 µs | 4565 (3424 to 5351) | 4021 (3421 to 6257) | 544 | 4200 µs | OVER |
| Datagram in to answer out, profile-guided | p50 | 1420 µs | 1427 (1280 to 1589) | 1383 (1304 to 1469) | 44 | 1300 µs | OVER |
| Datagram in to answer out, profile-guided | p99 | 3772 µs | 3724 (2781 to 4932) | 3820 (3238 to 5211) | 96 | 4200 µs |  |
| Datagram out to answer in, straight, one process, speed | p50 | 1468 µs | 1484 (1338 to 1620) | 1321 (1262 to 1632) | 163 | recorded, no budget: it races the paths |  |
| Datagram out to answer in, straight, one process, speed | p99 | 3857 µs | 3943 (3562 to 5248) | 3717 (3049 to 5865) | 226 | recorded, no budget: it races the paths |  |
| Datagram out to answer in, through a relay | p50 | 1655 µs | 1670 (1586 to 1780) | 1640 (1192 to 1760) | 30 | recorded, no budget: it races the paths |  |
| Datagram out to answer in, through a relay | p99 | 5515 µs | 5544 (4782 to 5969) | 5486 (4327 to 6077) | 58 | recorded, no budget: it races the paths |  |
| Datagram out to answer in, a process a group | p50 | 915 µs | 954 (900 to 1038) | 786 (668 to 930) | 168 | recorded, no budget: it races the paths |  |
| Datagram out to answer in, a process a group | p99 | 3005 µs | 3020 (2682 to 3714) | 2537 (2089 to 4668) | 483 | recorded, no budget: it races the paths |  |
| Datagram out to answer in, x86-64-v3 | p50 | 1471 µs | 1571 (1358 to 1622) | 1428 (1328 to 1474) | 143 | recorded, no budget: it races the paths |  |
| Datagram out to answer in, x86-64-v3 | p99 | 4456 µs | 4717 (3448 to 5339) | 4097 (3488 to 6517) | 620 | recorded, no budget: it races the paths |  |
| Datagram out to answer in, profile-guided | p50 | 1370 µs | 1394 (1261 to 1529) | 1334 (1271 to 1416) | 60 | recorded, no budget: it races the paths |  |
| Datagram out to answer in, profile-guided | p99 | 3762 µs | 3731 (2731 to 4889) | 3792 (3262 to 5326) | 61 | recorded, no budget: it races the paths |  |
| Clients a core holds, straight, one process, speed | clients | 48 clients | 48 (0 to 48) | 48 (32 to 64) | 0 | at least 304 clients | OVER |
| Clients a core holds, through a relay | clients | 232 clients | 208 (176 to 272) | 240 (176 to 272) | 32 | at least 304 clients | OVER |
| Clients a core holds, a process a group | clients | 48 clients | 48 (16 to 64) | 48 (32 to 48) | 0 | at least 304 clients | OVER |
| Clients a core holds, x86-64-v3 | clients | 48 clients | 48 (32 to 48) | 48 (32 to 48) | 0 | at least 304 clients | OVER |
| Clients a core holds, profile-guided | clients | 48 clients | 48 (32 to 64) | 48 (16 to 48) | 0 | at least 304 clients | OVER |
| Memory, straight, one process, speed | 16 clients | 5.967 MB | 5.965 (5.922 to 5.984) | 5.973 (5.949 to 6.004) | 0.007813 | 12 MB |  |
| Memory, straight, one process, speed | each further 16 | 3.081 MB | 3.074 (3.067 to 3.106) | 3.087 (3.067 to 3.115) | 0.0127 | 4 MB |  |
| Memory, through a relay | 16 clients | 11.74 MB | 11.74 (11.68 to 12) | 11.75 (11.72 to 11.8) | 0.003906 | 12 MB |  |
| Memory, through a relay | each further 16 | 3.078 MB | 3.058 (3.027 to 3.131) | 3.082 (3.058 to 3.13) | 0.02441 | 4 MB |  |
| Memory, a process a group | 16 clients | 5.969 MB | 5.957 (5.93 to 6) | 5.977 (5.965 to 5.988) | 0.01953 | 12 MB |  |
| Memory, a process a group | each further 16 | 3.481 MB | 3.483 (3.48 to 3.492) | 3.478 (3.471 to 3.484) | 0.005859 | 4 MB |  |
| Memory, x86-64-v3 | 16 clients | 5.672 MB | 5.672 (5.668 to 5.695) | 5.672 (5.664 to 5.695) | 0 | 12 MB |  |
| Memory, x86-64-v3 | each further 16 | 3.084 MB | 3.083 (3.073 to 3.108) | 3.085 (3.058 to 3.13) | 0.001953 | 4 MB |  |
| Memory, profile-guided | 16 clients | 5.947 MB | 5.949 (5.938 to 5.996) | 5.934 (5.902 to 6.004) | 0.01563 | 12 MB |  |
| Memory, profile-guided | each further 16 | 3.083 MB | 3.08 (3.062 to 3.088) | 3.086 (3.061 to 3.121) | 0.005859 | 4 MB |  |

### The latency rows, S9

`node bench/realtime/run.mjs --only latency`, 5 rounds of A and A′, on an
Intel(R) Xeon(R) Processor @ 2.30GHz, 4 cores, Linux x64, Node v22.24.0, at
`47111bda`, a commit of S9's pull request. Chromium was headless and drew in
software at 640x360.

The budgets were set from an earlier run of the same rows on the same kind of
machine, before the pull request's review fixes. Its medians were 42.77 ms,
12.99 ms and 37.38 ms, so two runs differ by up to 1.6 ms, more than the band
inside one of them on two of the three lines. The budgets stay above both.

| Row | Metric | Median | A | A′ | Band | Budget | |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Frame interval under page work | p99 | 41.55 ms | 41.56 (40.8 to 43.81) | 41.54 (40.55 to 43.28) | 0.02026 | 44 ms |  |
| Input to draw | p50 | 11.85 ms | 10.7 (9.965 to 12.75) | 12.04 (10.65 to 12.86) | 1.35 | 14 ms |  |
| Input to draw | p99 | 35.74 ms | 35.38 (34.24 to 36.69) | 36.08 (34.52 to 36.79) | 0.71 | 38 ms |  |

Each timing of the first row covers 999 or 1000 intervals, and each of the
second about 600 mouse events with a stand-in for the pointer lock.

## Rows S6 fills in place of S5

The table names S5 for `encoding`, `garbage`, `first-paint`, `first-frame` and
`gpu-time`. S5 writes the pass those rows measure and records no figure for
them: S6 writes their code, and measures S5's commit before its own.

### What S5's scene does to the latency rows

S9's budgets were set on a scene with no shadow map and one sample. S5's scene
adds a 2048x2048 map and draws at four samples, and Chromium draws both in
software here. `node bench/realtime/run.mjs --only latency`, 5 rounds of A and
A′, on one Intel(R) Xeon(R) Processor @ 2.30GHz, 4 cores, Linux x64, Node
v22.24.0. Before is `af16522e1`, `main` with S9 in it, and after is that commit
merged into S5's branch.

| Row | Metric | Before | After | Budget |
| --- | --- | --- | --- | --- |
| Frame interval under page work | p99 | 56.99 ms | 93.88 ms | 44 ms |
| Input to draw | p50 | 16.05 ms | 37.16 ms | 14 ms |
| Input to draw | p99 | 36.29 ms | 84.15 ms | 38 ms |

This machine was already over two of the budgets before S5, so it is slower
than the one they were set on. S5 puts all three over, by more than that
difference explains. The budgets are unchanged, and a later stage needs a new
baseline before it can be held to them.
