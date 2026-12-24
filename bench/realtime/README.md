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
| Encoding a frame (`encoding`) | `frame` | The part of that spent replaying the recorded frame, on a small canvas | 305 µs, S6's reading | S5 |
| Uploading a frame's instances (`upload`) | `frame` | Writing 1,150 instances to the GPU, in blocks of 20 frames: `writeBuffer` against a ring of mapped buffers, 32 bytes an instance against 16 | recorded, no budget: it races the paths | S6 |
| Garbage a frame (`garbage`) | `frame` | Bytes allocated over 2,000 frames under Node, on a fake device that returns the same objects each call, with collection held off | 64 B | S5 |
| Input to draw (`input-to-draw`) | `latency` | A mouse event's timestamp to the submit of the first frame that uses it, p50 and p99, 640x360. The page stands in for the pointer lock, because headless Chromium answers a real one by moving its own cursor without end | p50 14 ms, p99 38 ms, S9's baseline | S9 |
| Frame interval under page work (`frame-interval`) | `latency` | Time between submits with 4 ms of work injected on the page's thread each frame, p99, 640x360 | 44 ms, S9's baseline; [S7's worker](#wp111-s7-the-worker-layout-was-not-shipped) did not ship | S9 |
| First-paint download (`first-paint`) | `start` | Bytes the page downloads before its first frame, gzipped as they are served, comments included. The same with comments stripped, as `scripts/page-sizes.mjs` does, is recorded beside it with no budget | 100 kB | S5 |
| Time to first frame (`first-frame`) | `start` | Navigation to first presented frame, cold cache, loopback | 615 ms, S6's reading | S5 |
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

## Racing two checkouts or four builds

The scene is linked with `--opt speed --cpu simd128`, the build that won
[the race below](#wp111-s6-builds). Two variables make its rows print a line for
each candidate:

- `NISH_BENCH_BASE=<checkout>` races another checkout, called "base", against
  this one, called "here". That checkout needs a `build/nish` of its own. Both
  are linked with the same flags.
- `NISH_BENCH_BUILDS=1` races this checkout's scene linked four ways: for size
  and for speed, each with and without `--cpu simd128`.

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

`loop-thread` runs `scene.ts` and has no recorded run yet.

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

### The server races, S16

What S16 tried on the set-up S14 chose, a process a group of 16 on one core. Each
race ran the rig's own `serve` (`bench/realtime/server/rig.mjs`) on an Intel(R)
Xeon(R) Processor @ 2.30GHz, 4 cores, Linux x64, Node v22.24.0. One round is
four seconds of every server in a race, one after the other, in an order that
moves on by one each round. Race 1 had 7 rounds, race 2 had 15 and the others 11.
Every run was kept: no generator was out of room and none lost track of its
inputs. The generator's busiest core was at most 9% busy at the median.

A and A′ are the same program, the echo with the `std` of `14084446`, which sends
each flight with a call of its own. Each cell is the median with the distance
from the smallest to the largest round in brackets, in microseconds, and the last
column is in megabytes. The band is the gap between the medians of A and A′. "Held"
counts the rounds in which the p99 lateness was at most 1 ms and the p99 round
trip at most a tick.

Only the batch of 8 is in the repository. `node bench/realtime/run.mjs --only server`
on the commit that adds this section times it. To time A again, check out
`14084446`, take `bench/realtime/server/echo.ts` from the commit that adds this
section, and run the same command. The echo has to be the new one: it puts the
ticks of every process on one shared grid, and the echo in `14084446` does not.
The rows under [the server rows, S14](#the-server-rows-s14)
came from that older echo, so do not compare them with these. The other servers were changes to `std`,
the runtime or the echo that did not win and were not kept. What they were, and
what the figures decide, is in
[section 9 of the design](../../docs/wp111-realtime-3d-pages.md#9-how-the-server-sends-receives-and-wakes-s16).

| Race | Clients | Server | Late p50 | Late p99 | In to out p50 | In to out p99 | Round trip p50 | Round trip p99 | Held | Peak MB |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 128 | A, a call a flight (before S16) | 821 (386) | 4046 (3793) | 1018 (482) | 4545 (3489) | 1073 (464) | 4546 (3775) | 0/7 | 30.80 (0.16) |
| 1 | 128 | A′ | 839 (187) | 3447 (1584) | 1039 (216) | 3995 (1849) | 1108 (215) | 4250 (1434) | 0/7 | 30.80 (0.10) |
| 1 | 128 | *band* | 18 | 599 | 21 | 550 | 35 | 296 |  | 0.00 |
| 1 | 128 | one batch of 64, no ECN | 678 (145) | 3479 (2075) | 836 (175) | 4062 (2219) | 976 (228) | 4351 (2194) | 0/7 | 32.36 (0.11) |
| 1 | 128 | `udpRecvBatch` for the GRO receive | 775 (355) | 4062 (3092) | 965 (410) | 4482 (3040) | 1051 (511) | 4593 (3500) | 0/7 | 31.22 (0.20) |
| 1 | 128 | whole milliseconds, rounded up | 1124 (123) | 3734 (6056) | 1306 (155) | 4342 (5311) | 1329 (154) | 4437 (5846) | 0/7 | 30.77 (0.17) |
| 1 | 128 | `pollWaitUs`, to the microsecond | 839 (130) | 4149 (3364) | 1027 (159) | 4545 (3394) | 1069 (189) | 4641 (3878) | 0/7 | 30.79 (0.20) |
| 1 | 64 | A, a call a flight (before S16) | 298 (63) | 1398 (931) | 461 (122) | 1735 (1046) | 502 (110) | 2514 (1154) | 0/7 | 16.61 (0.18) |
| 1 | 64 | A′ | 303 (51) | 1268 (671) | 483 (89) | 1618 (992) | 518 (84) | 1920 (1192) | 0/7 | 16.65 (0.06) |
| 1 | 64 | *band* | 5 | 130 | 22 | 117 | 16 | 594 |  | 0.04 |
| 1 | 64 | one batch of 64, no ECN | 252 (41) | 1273 (1364) | 397 (65) | 1682 (1426) | 496 (74) | 2349 (1325) | 2/7 | 17.49 (0.15) |
| 1 | 64 | `udpRecvBatch` for the GRO receive | 310 (84) | 1493 (1289) | 484 (127) | 1904 (1374) | 517 (124) | 2121 (1526) | 1/7 | 16.90 (0.16) |
| 1 | 64 | whole milliseconds, rounded up | 624 (99) | 1987 (1273) | 817 (179) | 2307 (1401) | 831 (142) | 2330 (1642) | 0/7 | 16.64 (0.11) |
| 1 | 64 | `pollWaitUs`, to the microsecond | 339 (36) | 1510 (1340) | 495 (59) | 1972 (1374) | 541 (67) | 2423 (1421) | 0/7 | 16.66 (0.11) |
| 2 | 128 | A, a call a flight (before S16) | 698 (252) | 3134 (3419) | 852 (316) | 3554 (3200) | 930 (341) | 3838 (4029) | 0/15 | 30.79 (0.16) |
| 2 | 128 | A′ | 686 (144) | 3066 (3070) | 852 (171) | 3468 (3364) | 919 (215) | 3940 (3780) | 0/15 | 30.81 (0.15) |
| 2 | 128 | *band* | 12 | 68 | 0 | 86 | 11 | 102 |  | 0.02 |
| 2 | 128 | one batch of 64, no ECN | 592 (209) | 2833 (1952) | 745 (260) | 3136 (2219) | 880 (288) | 3692 (2571) | 0/15 | 32.38 (0.21) |
| 2 | 64 | A, a call a flight (before S16) | 293 (172) | 1566 (40273) | 463 (262) | 1917 (3672) | 495 (283) | 2071 (3443) | 1/15 | 16.66 (0.17) |
| 2 | 64 | A′ | 313 (120) | 1670 (1277) | 490 (190) | 2220 (1358) | 517 (178) | 2440 (1945) | 0/15 | 16.64 (0.15) |
| 2 | 64 | *band* | 20 | 104 | 27 | 303 | 22 | 369 |  | 0.02 |
| 2 | 64 | one batch of 64, no ECN | 271 (109) | 1333 (1221) | 422 (167) | 1750 (1282) | 522 (181) | 2290 (1463) | 2/15 | 17.49 (0.11) |
| 2 | 48 | A, a call a flight (before S16) | 196 (105) | 1616 (9672) | 337 (167) | 1984 (9573) | 385 (179) | 2296 (13791) | 3/15 | 13.08 (0.10) |
| 2 | 48 | A′ | 196 (156) | 1454 (4748) | 351 (235) | 1840 (4431) | 390 (235) | 2069 (5994) | 3/15 | 13.10 (0.13) |
| 2 | 48 | *band* | 0 | 162 | 14 | 144 | 5 | 227 |  | 0.02 |
| 2 | 48 | one batch of 64, no ECN | 181 (48) | 1184 (1730) | 321 (81) | 1353 (2034) | 425 (111) | 1785 (1867) | 6/15 | 13.78 (0.15) |
| 3 | 128 | A, a call a flight (before S16) | 785 (266) | 3328 (2543) | 972 (323) | 3674 (2874) | 1034 (307) | 4233 (2823) | 0/11 | 30.77 (0.25) |
| 3 | 128 | A′ | 814 (283) | 3751 (7604) | 1008 (357) | 4073 (6882) | 1081 (341) | 4286 (14842) | 0/11 | 30.78 (0.14) |
| 3 | 128 | *band* | 29 | 423 | 36 | 399 | 47 | 53 |  | 0.01 |
| 3 | 128 | one batch of 64, with ECN | 738 (134) | 3663 (2037) | 917 (175) | 4011 (2101) | 1053 (183) | 4638 (2475) | 0/11 | 30.79 (0.23) |
| 3 | 64 | A, a call a flight (before S16) | 354 (133) | 1764 (1512) | 546 (208) | 2162 (1468) | 576 (202) | 2499 (1303) | 0/11 | 16.62 (0.12) |
| 3 | 64 | A′ | 343 (117) | 2616 (6411) | 526 (172) | 3021 (7133) | 579 (156) | 3210 (13148) | 0/11 | 16.63 (0.16) |
| 3 | 64 | *band* | 11 | 852 | 20 | 859 | 3 | 711 |  | 0.01 |
| 3 | 64 | one batch of 64, with ECN | 295 (86) | 1565 (5987) | 459 (133) | 1821 (5812) | 583 (145) | 2334 (9494) | 0/11 | 16.63 (0.16) |
| 3 | 48 | A, a call a flight (before S16) | 219 (73) | 1412 (2578) | 394 (108) | 1881 (2716) | 436 (102) | 2144 (2401) | 0/11 | 13.12 (0.18) |
| 3 | 48 | A′ | 229 (91) | 1355 (1037) | 409 (151) | 1835 (1874) | 437 (126) | 2232 (1493) | 1/11 | 13.11 (0.09) |
| 3 | 48 | *band* | 10 | 57 | 15 | 46 | 1 | 88 |  | 0.01 |
| 3 | 48 | one batch of 64, with ECN | 214 (40) | 1106 (1158) | 381 (83) | 1490 (1523) | 484 (105) | 1997 (1475) | 4/11 | 13.12 (0.14) |
| 4 | 128 | A, a call a flight (before S16) | 952 (292) | 4439 (3604) | 1173 (377) | 5076 (4061) | 1243 (397) | 5414 (4023) | 0/11 | 30.79 (0.21) |
| 4 | 128 | A′ | 812 (462) | 3470 (3046) | 1000 (581) | 3710 (3137) | 1083 (582) | 3899 (4141) | 0/11 | 30.82 (0.17) |
| 4 | 128 | *band* | 140 | 969 | 173 | 1366 | 160 | 1515 |  | 0.03 |
| 4 | 128 | one batch of 64, with ECN | 767 (450) | 3170 (2517) | 963 (550) | 3431 (2632) | 1131 (552) | 4082 (2564) | 0/11 | 30.84 (0.23) |
| 4 | 128 | one batch of 8, with ECN (chosen) | 757 (263) | 2921 (3235) | 936 (316) | 3158 (3430) | 1048 (325) | 3711 (3388) | 0/11 | 30.82 (0.20) |
| 4 | 128 | one batch of 64, smaller buffers | 744 (141) | 2959 (1946) | 924 (179) | 3358 (1857) | 1063 (195) | 3568 (1957) | 0/11 | 30.37 (0.06) |
| 4 | 64 | A, a call a flight (before S16) | 362 (158) | 1654 (1364) | 567 (250) | 2281 (1539) | 599 (231) | 2441 (1364) | 0/11 | 16.63 (0.12) |
| 4 | 64 | A′ | 358 (170) | 1849 (1269) | 557 (252) | 2263 (1897) | 591 (253) | 2467 (1721) | 0/11 | 16.66 (0.15) |
| 4 | 64 | *band* | 4 | 195 | 10 | 18 | 8 | 26 |  | 0.03 |
| 4 | 64 | one batch of 64, with ECN | 319 (131) | 1484 (1311) | 488 (185) | 1770 (1359) | 604 (211) | 2323 (1946) | 1/11 | 16.71 (0.10) |
| 4 | 64 | one batch of 8, with ECN (chosen) | 323 (66) | 1580 (1465) | 491 (93) | 2095 (1546) | 568 (118) | 2246 (1475) | 1/11 | 16.66 (0.13) |
| 4 | 64 | one batch of 64, smaller buffers | 315 (134) | 1362 (1218) | 486 (208) | 1784 (1263) | 595 (231) | 2224 (1444) | 0/11 | 16.42 (0.05) |
| 4 | 48 | A, a call a flight (before S16) | 239 (104) | 1406 (2407) | 427 (192) | 1987 (2285) | 463 (170) | 2047 (2523) | 4/11 | 13.09 (0.12) |
| 4 | 48 | A′ | 236 (54) | 1087 (676) | 411 (123) | 1512 (819) | 443 (102) | 1750 (645) | 4/11 | 13.11 (0.12) |
| 4 | 48 | *band* | 3 | 319 | 16 | 475 | 20 | 297 |  | 0.02 |
| 4 | 48 | one batch of 64, with ECN | 216 (57) | 785 (1308) | 382 (105) | 1184 (2149) | 476 (132) | 1575 (1550) | 6/11 | 13.11 (0.10) |
| 4 | 48 | one batch of 8, with ECN (chosen) | 217 (88) | 1066 (3084) | 380 (156) | 1423 (1426) | 443 (188) | 1832 (1410) | 5/11 | 13.10 (0.12) |
| 4 | 48 | one batch of 64, smaller buffers | 213 (61) | 1042 (2063) | 366 (122) | 1284 (1730) | 470 (129) | 1692 (1395) | 5/11 | 12.96 (0.06) |
| 5 | 128 | A, a call a flight (before S16) | 818 (454) | 3332 (7257) | 1006 (586) | 3641 (7201) | 1089 (531) | 3937 (7591) | 0/11 | 30.77 (0.20) |
| 5 | 128 | A′ | 838 (625) | 4186 (2589) | 1020 (809) | 4441 (2554) | 1082 (777) | 4923 (3393) | 0/11 | 30.79 (0.15) |
| 5 | 128 | *band* | 20 | 854 | 14 | 800 | 7 | 986 |  | 0.02 |
| 5 | 128 | one batch of 8, with ECN (chosen) | 754 (246) | 3550 (3013) | 935 (321) | 3964 (3247) | 1037 (323) | 4309 (3637) | 0/11 | 30.80 (0.16) |
| 5 | 64 | A, a call a flight (before S16) | 319 (122) | 1720 (3692) | 496 (198) | 2082 (2280) | 556 (169) | 2333 (2845) | 0/11 | 16.62 (0.18) |
| 5 | 64 | A′ | 316 (112) | 1883 (1238) | 494 (173) | 2174 (1551) | 550 (185) | 2399 (1477) | 0/11 | 16.64 (0.12) |
| 5 | 64 | *band* | 3 | 163 | 2 | 92 | 6 | 66 |  | 0.02 |
| 5 | 64 | one batch of 8, with ECN (chosen) | 289 (87) | 1552 (1335) | 445 (131) | 2090 (1537) | 533 (146) | 2426 (1555) | 1/11 | 16.63 (0.20) |
| 5 | 48 | A, a call a flight (before S16) | 219 (45) | 1088 (1050) | 392 (79) | 1516 (1479) | 432 (86) | 2066 (1404) | 5/11 | 13.08 (0.12) |
| 5 | 48 | A′ | 222 (60) | 1042 (3230) | 397 (88) | 1430 (4427) | 435 (108) | 1705 (3944) | 5/11 | 13.11 (0.18) |
| 5 | 48 | *band* | 3 | 46 | 5 | 86 | 3 | 361 |  | 0.03 |
| 5 | 48 | one batch of 8, with ECN (chosen) | 204 (46) | 1077 (1636) | 352 (78) | 1334 (1658) | 434 (88) | 1788 (1675) | 5/11 | 13.12 (0.20) |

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

### WP111 S6: what S5 left to beat

`node bench/realtime/run.mjs --only <row>`, 5 rounds of A and A′, on an
Intel(R) Xeon(R) Processor @ 2.10GHz, 4 cores, Linux x64, Node v22.24.0. The
compiler, `std` and page runtime are those of `29be4935`, the last commit of S5's
pull request ([#3957](https://github.com/amritk/nish/pull/3957)); the rows are
S6's. Chromium draws in software, with SwiftShader, on the same four cores.

| Row | Metric | Median | A | A′ | Band | Budget | |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Encoding a frame | frame | 335 µs | 340 (295 to 380) | 310 (300 to 385) | 30 | none yet |  |
| Garbage a frame | frame | 2929 B | 2929 (2929 to 2929) | 2929 (2929 to 2929) | 0 | 64 B | OVER |
| Time to first frame | first frame | 619.6 ms | 641.2 (578.8 to 723.4) | 587.5 (565.1 to 638.7) | 53.75 | none yet |  |
| First-paint download | download | 76.66 kB | 76.66 (76.66 to 76.66) | 76.66 (76.66 to 76.66) | 0 | 100 kB |  |
| First-paint download | stripped | 56.97 kB | 56.97 (56.97 to 56.97) | 56.97 (56.97 to 56.97) | 0 | recorded, no budget |  |

`gpu-time` is not measured: the machine has no GPU. With `--gpu` its Chromium
finds a software adapter that loses the device at the first frame, so the row
fails there and no figure is quoted.

The encoding row draws on a canvas of 192x108. The replay does the same work at
any size, and at 1920x1080 SwiftShader's own threads were on the cores that the
replay was timed on.

### WP111 S6: garbage and encoding

The replay makes its pass descriptor, attachments, clear colours, submit list
and dynamic offsets once and sets their fields. The same machine and command,
5 rounds, with `NISH_BENCH_BASE` at `29be4935` as "base":

| Row | Metric | Median | A | A′ | Band | Budget | |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Garbage a frame, here | frame | 504.1 B | 504.1 (504.1 to 504.1) | 504.1 (504.1 to 504.1) | 0 | 64 B | OVER |
| Garbage a frame, base | frame | 2929 B | 2929 (2929 to 2929) | 2929 (2929 to 2929) | 0 | 64 B | OVER |
| Encoding a frame, here | frame | 290 µs | 290 (280 to 295) | 295 (270 to 305) | 5 | 335 µs |  |
| Encoding a frame, base | frame | 302.5 µs | 300 (295 to 325) | 305 (290 to 320) | 5 | 335 µs |  |

The garbage budget is still missed. A sampling profile puts what is left in the
frame loop (`frame` about 400 B, `poll` about 60 B, `now` and `settle` about
30 B), which makes a promise and an input poll's lists each frame; none of it is
the replay's. A frame of sprites also makes its batch runs anew, which this row's
scene does not draw.

Not built: one walk that checks a command as it encodes it. The most it could
save is the checking walk (`passesDrawable`), which timed alone took 5.7 to
6.5 µs at the median of two runs: 2 percent of the frame, and inside the 30 µs
band of S5's reading above. It would also have to undo passes already encoded
when a later command is refused.

### WP111 S6: starting

`startGfx` asks for the GPU before it fetches the module, and starts every
pipeline before it waits for any. The same machine, against the same base. The
5-round run was inside its own band (558.6 ms here, 576.8 ms base, a band of
34.08), so the row ran again at `--rounds 21`:

| Row | Metric | Median | A | A′ | Band | Budget | |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Time to first frame, here | first frame | 563 ms | 562.6 (537.9 to 630.8) | 563.4 (532.6 to 662.4) | 0.825 | 620 ms |  |
| Time to first frame, base | first frame | 582.3 ms | 583.3 (559.8 to 632) | 581.1 (550.8 to 700.3) | 2.24 | 620 ms |  |
| First-paint download, here | download | 78.12 kB | 78.12 (78.12 to 78.12) | 78.12 (78.12 to 78.12) | 0 | 100 kB |  |
| First-paint download, here | stripped | 57.52 kB | 57.52 (57.52 to 57.52) | 57.52 (57.52 to 57.52) | 0 | recorded, no budget |  |
| First-paint download, base | download | 76.66 kB | 76.66 (76.66 to 76.66) | 76.66 (76.66 to 76.66) | 0 | 100 kB |  |
| First-paint download, base | stripped | 56.97 kB | 56.97 (56.97 to 56.97) | 56.97 (56.97 to 56.97) | 0 | recorded, no budget |  |

19 ms sooner at the median, though single runs of the two overlap. The download
grew by 1.46 kB, 0.55 kB without comments: that is the price of this section and
of the garbage section together, and it is worse than S5, not level with it.

### WP111 S6: uploads

`node bench/realtime/run.mjs --only upload`, 5 rounds, on the same machine and in
the same Chromium. The page does nothing but the uploads.

| Row | Metric | Median | A | A′ | Band | Budget | |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Uploading a frame's instances, writeBuffer, 32 B | frame | 107 µs | 109 (97.25 to 115.2) | 105.8 (102.7 to 115) | 3.25 | recorded, no budget: it races the paths |  |
| Uploading a frame's instances, ring, 32 B | frame | 132.2 µs | 133.5 (126.3 to 141) | 126.2 (124.5 to 147.2) | 7.25 | recorded, no budget: it races the paths |  |
| Uploading a frame's instances, writeBuffer, 16 B | frame | 98.12 µs | 99.25 (94.5 to 100.5) | 97 (92.75 to 104.5) | 2.25 | recorded, no budget: it races the paths |  |
| Uploading a frame's instances, ring, 16 B | frame | 135.9 µs | 135.5 (126 to 144) | 137.3 (121 to 143.5) | 1.75 | recorded, no budget: it races the paths |  |

Neither candidate shipped, and the page still calls `writeBuffer` once a frame
with whole floats:

- **The ring of mapped buffers** took 25 µs longer than `writeBuffer` with 32
  bytes an instance and 38 µs longer with 16. Each frame of it also makes the
  promise of a `mapAsync`.
- **Packing** eight floats into 16 bytes takes 9 µs off the upload. Writing the
  1,150 packed instances took about 27 µs in the module (a loop timed alone
  under Node, without SIMD), so the frame would be slower.

SwiftShader's GPU memory is the machine's own. A GPU with memory of its own may
rank the ring differently, and no run here can say.

### WP111 S6: builds

The scene with a plain loop for its cull, linked four ways
(`NISH_BENCH_BUILDS=1`), 5 rounds, one row a run. The first frame is of the scene
with the vector cull below, and has 21 rounds:

| Row | Metric | Median | A | A′ | Band | Budget | |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Building a frame's draw data, size | frame | 10.5 µs | 10.5 (10.45 to 10.55) | 10.5 (10.45 to 10.6) | 0 | 40 µs |  |
| Building a frame's draw data, size-simd128 | frame | 10.25 µs | 10.25 (10.2 to 10.35) | 10.25 (10.15 to 10.3) | 0 | 40 µs |  |
| Building a frame's draw data, speed | frame | 9.05 µs | 9.1 (9 to 9.15) | 9.05 (9 to 9.1) | 0.05 | 40 µs |  |
| Building a frame's draw data, speed-simd128 | frame | 9 µs | 9 (9 to 9.1) | 9 (8.95 to 9.15) | 0 | 40 µs |  |
| Encoding a frame, size | frame | 315 µs | 325 (280 to 390) | 305 (290 to 365) | 20 | 335 µs |  |
| Encoding a frame, size-simd128 | frame | 312.5 µs | 315 (295 to 385) | 310 (310 to 380) | 5 | 335 µs |  |
| Encoding a frame, speed | frame | 335 µs | 315 (290 to 360) | 370 (290 to 375) | 55 | 335 µs | OVER |
| Encoding a frame, speed-simd128 | frame | 335 µs | 345 (295 to 400) | 325 (285 to 370) | 20 | 335 µs |  |
| Time to first frame, size | first frame | 583.4 ms | 597 (542.1 to 716.8) | 566.7 (514.1 to 747.2) | 30.27 | 615 ms |  |
| Time to first frame, size-simd128 | first frame | 584.4 ms | 583.9 (546.3 to 636.3) | 584.9 (543.6 to 658.1) | 0.97 | 615 ms |  |
| Time to first frame, speed | first frame | 577.1 ms | 583.3 (546 to 653.4) | 573.9 (539.8 to 699.2) | 9.395 | 615 ms |  |
| Time to first frame, speed-simd128 | first frame | 576.5 ms | 575.4 (541.8 to 742.7) | 586.5 (542.3 to 723.4) | 11.09 | 615 ms |  |
| First-paint download, size | download | 78.12 kB | 78.12 (78.12 to 78.12) | 78.12 (78.12 to 78.12) | 0 | 100 kB |  |
| First-paint download, size | stripped | 57.52 kB | 57.52 (57.52 to 57.52) | 57.52 (57.52 to 57.52) | 0 | recorded, no budget |  |
| First-paint download, size-simd128 | download | 78.14 kB | 78.14 (78.14 to 78.14) | 78.14 (78.14 to 78.14) | 0 | 100 kB |  |
| First-paint download, size-simd128 | stripped | 57.53 kB | 57.53 (57.53 to 57.53) | 57.53 (57.53 to 57.53) | 0 | recorded, no budget |  |
| First-paint download, speed | download | 77.76 kB | 77.76 (77.76 to 77.76) | 77.76 (77.76 to 77.76) | 0 | 100 kB |  |
| First-paint download, speed | stripped | 57.16 kB | 57.16 (57.16 to 57.16) | 57.16 (57.16 to 57.16) | 0 | recorded, no budget |  |
| First-paint download, speed-simd128 | download | 78.12 kB | 78.12 (78.12 to 78.12) | 78.12 (78.12 to 78.12) | 0 | 100 kB |  |
| First-paint download, speed-simd128 | stripped | 57.51 kB | 57.51 (57.51 to 57.51) | 57.51 (57.51 to 57.51) | 0 | recorded, no budget |  |

`--opt speed` builds draw data 1.45 µs a frame faster than `--opt size`, and
downloads 0.36 kB less. `--cpu simd128` adds 0.36 kB to that and changes nothing
outside a band until the program uses `nish:simd`, as the next section does. The
encoding and first-frame rows are ties: their differences, 22.5 µs and 7.9 ms,
are smaller than the widest band of the four. Five earlier rounds put the first
frames 31 ms apart in another order, against a band of 29 ms, and 21 did not
repeat it.

### WP111 S6: building draw data

`scene.ts` culls four boxes at a time with `nish:simd`. The plain loop and the
vector one, one after the other on the same machine, 5 rounds each, as medians
with their bands:

| Build | Plain loop | `nish:simd` |
| --- | --- | --- |
| size | 10.65 µs (≤ 0.05) | 10.63 µs (≤ 0.05) |
| size, `simd128` | 10.33 µs (0.3) | 8.75 µs (≤ 0.05) |
| speed | 9.125 µs (≤ 0.05) | 10.05 µs (≤ 0.05) |
| speed, `simd128` | 9 µs (≤ 0.05) | 8.25 µs (≤ 0.05) |

The vector cull with `--opt speed --cpu simd128` is the fastest, so the scene
keeps both. Without `--cpu simd128` each vector runs a lane at a time, and the
speed build is 0.9 µs slower than with the plain loop. The cull works in 32 bits
with a margin of a millimetre: over 20,000 frames it never kept fewer instances
than the plain loop, and kept more in 191 of them.

### WP111 S6: the stage against S5

Both checkouts linked with `--opt speed --cpu simd128`, `NISH_BENCH_BASE` at
`29be4935`, 5 rounds, and 21 for the first frame. "Here" has the vector cull and
"base" has the plain loop:

| Row | Metric | Median | A | A′ | Band | Budget | |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Building a frame's draw data, here | frame | 8.375 µs | 8.45 (8.15 to 8.65) | 8.25 (8.2 to 10.2) | 0.2 | 40 µs |  |
| Building a frame's draw data, base | frame | 9.1 µs | 9.1 (9 to 16.5) | 9.1 (9 to 13.7) | 0 | 40 µs |  |
| Encoding a frame, here | frame | 302.5 µs | 305 (295 to 320) | 300 (280 to 315) | 5 | 335 µs |  |
| Encoding a frame, base | frame | 312.5 µs | 315 (300 to 330) | 310 (295 to 320) | 5 | 335 µs |  |
| Garbage a frame, here | frame | 504.1 B | 504.1 (504.1 to 504.1) | 504.1 (504.1 to 504.1) | 0 | 64 B | OVER |
| Garbage a frame, base | frame | 2929 B | 2929 (2929 to 2929) | 2929 (2929 to 2929) | 0 | 64 B | OVER |
| First-paint download, here | download | 78.39 kB | 78.39 (78.39 to 78.39) | 78.39 (78.39 to 78.39) | 0 | 100 kB |  |
| First-paint download, here | stripped | 57.79 kB | 57.79 (57.79 to 57.79) | 57.79 (57.79 to 57.79) | 0 | recorded, no budget |  |
| First-paint download, base | download | 76.65 kB | 76.65 (76.65 to 76.65) | 76.65 (76.65 to 76.65) | 0 | 100 kB |  |
| First-paint download, base | stripped | 56.96 kB | 56.96 (56.96 to 56.96) | 56.96 (56.96 to 56.96) | 0 | recorded, no budget |  |
| Time to first frame, here | first frame | 614.2 ms | 612.3 (565.6 to 722.8) | 616 (562.4 to 738.7) | 3.69 | 620 ms |  |
| Time to first frame, base | first frame | 623.7 ms | 625.1 (558.4 to 666.5) | 623.3 (581.2 to 679.2) | 1.79 | 620 ms | OVER |

The budgets of the encoding and first-frame rows are now these readings, rounded
up to the next 5.

A cleanup of the page runtime followed that run, so the four rows it touches were
run again on the stage's last code, with the same rounds:

| Row | Metric | Median | A | A′ | Band | Budget | |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Encoding a frame, here | frame | 320 µs | 320 (295 to 325) | 320 (285 to 375) | 9.313e-7 | 305 µs | OVER |
| Encoding a frame, base | frame | 340 µs | 340 (295 to 390) | 345 (315 to 385) | 5 | 305 µs | OVER |
| Garbage a frame, here | frame | 504.1 B | 504.1 (504.1 to 504.1) | 504.1 (504.1 to 504.1) | 0 | 64 B | OVER |
| Garbage a frame, base | frame | 2929 B | 2929 (2929 to 2929) | 2929 (2929 to 2929) | 0 | 64 B | OVER |
| First-paint download, here | download | 78.41 kB | 78.41 (78.41 to 78.41) | 78.41 (78.41 to 78.41) | 0 | 100 kB |  |
| First-paint download, here | stripped | 57.74 kB | 57.74 (57.74 to 57.74) | 57.74 (57.74 to 57.74) | 0 | recorded, no budget |  |
| First-paint download, base | download | 76.65 kB | 76.65 (76.65 to 76.65) | 76.65 (76.65 to 76.65) | 0 | 100 kB |  |
| First-paint download, base | stripped | 56.96 kB | 56.96 (56.96 to 56.96) | 56.96 (56.96 to 56.96) | 0 | recorded, no budget |  |
| Time to first frame, here | first frame | 668.3 ms | 665.6 (611.8 to 743.6) | 673.9 (614.6 to 759.2) | 8.235 | 615 ms | OVER |
| Time to first frame, base | first frame | 685 ms | 690.4 (594 to 878.8) | 679.5 (586.9 to 847.6) | 10.91 | 615 ms | OVER |

Both checkouts read slower than in the table above, the unchanged "base" by 27 µs
and 61 ms, so the machine had slowed and both rows are over their new budgets.
The budgets stay as they are. Against "base" the stage is 20 µs ahead in the
encoding row and 16.7 ms ahead in the first-frame row, each outside its bands.

### WP111 S6: what is left in a frame

A CPU profile of the scene at 192x108 in the same Chromium, one sample each
50 µs over 1,000 frames. Shares are of the time inside the animation-frame
callback, which also holds the program's own functions:

| Part | µs a frame | Share |
| --- | --- | --- |
| WebGPU's own calls: `submit` 32, `writeBuffer` 17, `getCurrentTexture` 14, `createView` 9, `beginRenderPass` 9 and four more | 97 | 39% |
| The frame loop: `requestAnimationFrame` 32, `getGamepads` 19, `pollPads` 12, the wait on the GPU and the redraw test | 80 | 32% |
| The replay's JavaScript: `flush` 12, `render` 6, `replay` 5, `beginPass` 4, `passesDrawable` 2 | 29 | 12% |
| The program's wasm functions | 15 | 6% |
| Everything under 0.5 percent, and the module's loader | 26 | 11% |

The replay's own JavaScript is 29 µs of 247, so the encoding row can fall much
further only by making fewer WebGPU calls or by doing less in the frame loop.
Reading the gamepads costs 31 µs on a page that has none connected. A second
profile took 286 µs a frame, with 41 µs on the gamepads and the same five calls
at the top. The profiler slows what it samples, so take shares from this table
and not a reading of a row.

The figures above were taken before S9's input part was merged into this branch.
With it, one round of the garbage row reads 559.6 B a frame here and 2,985 B on
`ba916c2e6`, `main` with S5 and S9 in it: both are 56 B higher, on a row whose
band is 0. The timing rows were not raced again.

### WP111 S6: `gfxStatic` was not shipped

A draw marked `gfxStatic(true)` was to go into a render bundle that is made
again only when its records change. A bundle saves JavaScript calls and costs the
GPU a state reset at each use, so it ships only if the encoding row falls and a
`--gpu` run on a real GPU shows no rise. No machine of this stage has a GPU, and
SwiftShader's passes run on the CPU, so the second reading cannot be had. It was
therefore not built, and there is no figure for it here.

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

## WP111 S7: the worker layout was not shipped

S7 wrote a second page layout, `startGfxWorker`, and raced it against
`startGfx`. The game ran whole in a worker, on an `OffscreenCanvas`, and the page
kept what a worker may not do: input, gamepads, sound and the canvas's size.
The stage's rule was fixed before the race. The worker wins if the p99 frame
interval under page work falls outside the noise band, input to draw does not
rise outside it, and first paint and first frame stay in budget. **It passed all
of that but first paint, so it was removed** and `startGfx` is unchanged.

Input reached the worker over one of two channels: a `SharedArrayBuffer`, which
needs a cross-origin isolated page, or `postMessage`, which does not.

All figures are from one Intel(R) Xeon(R) Processor, 4 cores, Linux x64, Node
v22.24.0, 5 rounds of A and A′, interleaved. Chromium drew in software, so they
say nothing about a GPU, and a real one could change the sizes of the
differences. To fit the stage's time, the frame interval ran 40 warm-up and 400
worked frames a timing, where the harness runs 100 and 1,000, with 200 idle
frames between them that the harness does not run. Input to draw ran as the
harness runs it: 100 warm-up frames, then 600 mouse events.

**What was measured.** The page layout is the one in the repository, on
`ba916c2e6`, `main` with S5 and S9 in it, plus S6's changes up to `7e8972bd6`, a
commit of its pull request ([#3991](https://github.com/amritk/nish/pull/3991)).
Its input listeners had been moved into a function the worker's page could
share. The worker layout is not in the repository. The latency rows raced it at
`544901b39` and the start rows at `f5d5f7799`, which adds sound. Both are commits of
S7's pull request ([#4005](https://github.com/amritk/nish/pull/4005)) and not of
`main`. `node bench/realtime/run.mjs --only latency`, and `--only start`, time
the page layout on the commit that adds this section, at the harness's own frame
counts. The same commands at those two commits time both layouts.

| Metric | Layout | Median | A | A′ | Band |
| --- | --- | --- | --- | --- | --- |
| Frame interval p99, 4 ms of page work | page | 110.6 ms | 110.7 (109.7 to 112.1) | 110.4 (109.6 to 111.8) | 0.24 |
| | worker, shared memory | 101.8 ms | 102 (94.76 to 105) | 101.3 (95.36 to 115.7) | 0.66 |
| | worker, `postMessage` | 103.1 ms | 105.3 (91.94 to 108.9) | 103 (95.83 to 107.7) | 2.25 |
| Frame interval p99, idle page | page | 99.73 ms | 106.9 (91.35 to 108.6) | 93.38 (89.74 to 106.4) | 13.48 |
| | worker, shared memory | 89.52 ms | 89.29 (83.51 to 91.75) | 89.76 (81.61 to 101.1) | 0.47 |
| | worker, `postMessage` | 92.38 ms | 95.02 (88.09 to 96.74) | 91.74 (88.26 to 95) | 3.28 |
| Input to draw p50, idle page | page | 38.86 ms | 38.9 (38.71 to 42.38) | 38.33 (36.54 to 41.38) | 0.57 |
| | worker, shared memory | 37.63 ms | 39.75 (35.56 to 41.3) | 34.99 (34.67 to 39.45) | 4.76 |
| | worker, `postMessage` | 37.29 ms | 37.69 (36.13 to 40.88) | 36.86 (36.63 to 38.51) | 0.83 |
| Input to draw p99, idle page | page | 86.4 ms | 86.78 (85.03 to 98.53) | 86.39 (84.36 to 88.26) | 0.40 |
| | worker, shared memory | 77.1 ms | 80.9 (71.26 to 86.44) | 72.16 (70.63 to 86.57) | 8.75 |
| | worker, `postMessage` | 74.98 ms | 79.52 (73.25 to 88.54) | 74.38 (72.96 to 78.9) | 5.14 |

Under page work the worker's p99 was 7.5 to 8.8 ms lower, outside every band.
The two channels were 1.3 ms apart, inside the `postMessage` band, so the
simpler one, `postMessage`, went on to the start rows:

| Metric | Layout | Median | A | A′ | Band | Budget |
| --- | --- | --- | --- | --- | --- | --- |
| Time to first frame | page | 560.7 ms | 540.4 (517.8 to 571.8) | 579.1 (552.8 to 630.5) | 38.71 | 615 ms |
| | worker | 563.6 ms | 566.5 (522 to 574.7) | 560.7 (547.1 to 650.4) | 5.76 | 615 ms |
| First-paint download | page | 87.94 kB | 87.94 | 87.94 | 0 | 100 kB |
| | worker | **148.7 kB** | 148.7 | 148.7 | 0 | 100 kB |
| First-paint download, comments stripped | page | 65.14 kB | 65.14 | 65.14 | 0 | none |
| | worker | 103.4 kB | 103.4 | 103.4 | 0 | none |

**Why the download grew.** The page and its worker each load the worker file,
`page-gfx.mjs`, `page.mjs` and `page-parts.mjs`, and the harness's server sends
no caching headers, so each file crosses the network twice. With
`Cache-Control: max-age=600` added to that server, the worker's page downloaded
95.09 kB, inside the budget. That was tried after the row had failed, in 2
rounds, which this page does not count as a recorded run. So it explains the
loss and does not overturn it: a race's harness is not changed to pass a
candidate.

**How far to trust the win on frame interval.** Less than its band suggests:

- An earlier race found the worker far slower, 155 to 157 ms against the page's
  94.84. The worker waited about 100 ms for a frame Chromium had held back. That
  was found by looking for why it lost, fixed, and the race was run again.
- The page's own p99 went from 94.84 to 110.6 ms between those two races with no
  change to the page layout. That is more than the worker's margin, so the band
  inside one race understates how much the machine moves between two.
- The start rows were measured on a later version of the worker than the
  latency rows, with sound added.

Every line above that has a latency budget is over it, the page's included. S9
set none for the idle page's frame interval. The reason is in "What S5's scene
does to the latency rows". The page's rows here are the newest baseline for
them, with the frame interval at the shorter counts.

**What would reopen it.** A page whose host serves these files cacheable, with a
first-paint budget that says so before the race, or a smaller page half. Giving
the page and the worker separate files was estimated, not measured, at about
100 kB, so that alone may not be enough. Either should repeat the interval race
on a machine with a GPU. Input, sound and resizing across the worker were not tested for loss: that
check was to be written for the layout that won.
