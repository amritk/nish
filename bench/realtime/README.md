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
node bench/realtime/run.mjs --only big         # the scene the size of a real game's
node bench/realtime/run.mjs --gpu              # the GPU rows, on a real GPU
```

| Flag | What it does |
| --- | --- |
| `--only <group or row>` | Runs one group (`frame`, `latency`, `start`, `gpu`, `server`, `big`) or one row by its id |
| `--rounds N` | Rounds to run; 5 unless given. Fewer than 5 is no evidence |
| `--gpu` | Runs only the rows that need GPU timestamps ([below](#the---gpu-reading)) |
| `--quick` | One round, with rows free to shorten themselves. It shows that every row still answers, and its figures are no reading. It leaves the `big` group out and lists its rows under "Not measured"; `--quick --only big` runs them, and CI runs the two as separate checks. The server rows link with the `debug` profile, which takes less time |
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
| Big scene: loop-thread time a frame (`big-loop-thread`) | `big` | As `loop-thread`, over 1,000 frames of the big scene and not 2,000 | p50 1.5 ms, p99 4 ms | WP114 S6 |
| Big scene: garbage a frame (`big-garbage`) | `big` | As `garbage`, on the big scene | 64 B, the small scene's | WP114 S6 |
| Big scene: start to first frame (`big-start`) | `big` | The page's call of the program's `start` to the GPU finishing the first frame, sending 480 meshes (about 22 MB) included, and with them the compiles of the shaders, the fetch of `page-gfx-mesh.mjs` and what is left of the wait for a device. The download and the compile of the module are `first-frame`'s | 1.5 s | WP114 S6 |
| Big scene: the module's memory (`big-memory`) | `big` | The size of the module's two memories once the first frame is drawn, each left free to grow | recorded, no budget: it shows the meshes are on the GPU | WP114 S6 |
| Memory (`memory`) | `server` | Peak resident set with 16 clients, then for each further 16 | 12 MB, then 4 MB | S14 |

The page rows run on one scene, `scene.ts`: about 450 boxes and 700 moving
parts in about 20 draws, with a shadow map and a depth pre-pass. S3 writes it,
and S4 and S5 extend it. The server rows run on S14's echo server.

The `big` rows run on `big.ts`, a scene with the counts of a real game's: 480
meshes, one of 22,500 vertices, 750,564 vertices and 1,000,494 indices in all,
200 draws a frame over a shadow pass and a colour pass, 18 characters of 17
joints posed every frame, and a ribbon of 600 vertices written every frame. The
scene counts what each frame drew, posed and wrote, and how many frames held
less than all of it, and a row that reads its counts fails on one. `tests/gfx/checks/big.js` draws the same scene natively and in
Chromium against one grid.

**None of the three may be shrunk to meet a budget.** A missed budget is recorded with its cause, never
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
- `NISH_BENCH_CULL=plain` makes the `draw-data` row cull with the scene's plain
  loop and not with `nish/gfx/cull`. It goes with either of the two above.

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

### WP111 S6: the stage against S5

`NISH_BENCH_BASE` at `ba916c2e6`, the commit that landed S5 on `main`, as "base",
and the stage's own code as "here". 5 rounds of A and A′, and more where the text
says so, on an Intel(R) Xeon(R) Processor @ 2.10GHz, 4 cores, Linux x64, Node
v22.24.0. Both are linked with `--opt speed --cpu simd128`. Chromium draws in
software, with SwiftShader, on the same four cores.

| Row | Metric | Median | A | A′ | Band | Budget | |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Garbage a frame, here | frame | 559.6 B | 559.6 (559.6 to 559.6) | 559.6 (559.6 to 559.6) | 0 | 64 B | OVER |
| Garbage a frame, base | frame | 2985 B | 2985 (2985 to 2985) | 2985 (2985 to 2985) | 0 | 64 B | OVER |
| First-paint download, here | download | 87.88 kB | 87.88 (87.88 to 87.88) | 87.88 (87.88 to 87.88) | 0 | 100 kB |  |
| First-paint download, here | stripped | 65.3 kB | 65.3 (65.3 to 65.3) | 65.3 (65.3 to 65.3) | 0 | recorded, no budget |  |
| First-paint download, base | download | 85.55 kB | 85.55 (85.55 to 85.55) | 85.55 (85.55 to 85.55) | 0 | 100 kB |  |
| First-paint download, base | stripped | 63.95 kB | 63.95 (63.95 to 63.95) | 63.95 (63.95 to 63.95) | 0 | recorded, no budget |  |
| Building a frame's draw data, here | frame | 8.55 µs | 8.55 (8.5 to 15.2) | 8.55 (8.55 to 8.6) | 0 | 40 µs |  |
| Building a frame's draw data, base | frame | 9.1 µs | 9.1 (9.05 to 14.95) | 9.1 (9 to 9.45) | 0 | 40 µs |  |

The two timing rows, each run three times. The machine's speed changed by up to a
third between runs, so compare "here" only with the "base" of its own run:

| Row | Metric | Median | A | A′ | Band | Budget | |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Encoding a frame, here | frame | 392.5 µs | 405 (350 to 425) | 390 (350 to 405) | 15 | 305 µs | OVER |
| Encoding a frame, base | frame | 412.5 µs | 400 (370 to 440) | 425 (395 to 435) | 25 | 305 µs | OVER |
| Encoding a frame, here | frame | 295 µs | 295 (285 to 345) | 295 (270 to 360) | 0 | 305 µs |  |
| Encoding a frame, base | frame | 315 µs | 320 (300 to 370) | 315 (295 to 370) | 5 | 305 µs | OVER |
| Encoding a frame, here | frame | 290 µs | 290 (265 to 355) | 295 (265 to 350) | 5 | 305 µs |  |
| Encoding a frame, base | frame | 307.5 µs | 305 (280 to 375) | 310 (285 to 375) | 5 | 305 µs | OVER |
| Time to first frame, here | first frame | 803.6 ms | 803.2 (677.7 to 923.9) | 804 (716.8 to 996.1) | 0.85 | 615 ms | OVER |
| Time to first frame, base | first frame | 831.2 ms | 832.9 (770.4 to 1002) | 829.4 (724.9 to 1013) | 3.525 | 615 ms | OVER |
| Time to first frame, here | first frame | 614.8 ms | 631 (577.1 to 738.5) | 598.4 (545.2 to 687.9) | 32.59 | 615 ms |  |
| Time to first frame, base | first frame | 621.9 ms | 621.9 (578.8 to 719.3) | 621.9 (584.9 to 756) | 0.01 | 615 ms | OVER |
| Time to first frame, here | first frame | 575.9 ms | 575.7 (540.7 to 665.7) | 577.8 (540.3 to 634.3) | 2.06 | 615 ms |  |
| Time to first frame, base | first frame | 584.4 ms | 587.3 (555.2 to 749.2) | 579.5 (554.9 to 701.6) | 7.78 | 615 ms |  |

- **Encoding**: the first run has 5 rounds and the other two 21. "Here" is 20, 20
  and 17.5 µs sooner. The two long runs are outside their bands of 5, and the
  short one is inside its band of 25.
- **First frame**: 21 rounds, 21, then 41. "Here" is 27.6, 7.1 and 8.5 ms sooner.
  The second run is inside its band of 32.59 and the third is only just outside
  its band of 7.78, so the gain is small, about 1 to 3 percent, and single rounds
  of the two overlap widely.
- **The budgets** of these two rows are S6's first readings, 302.5 µs and
  614.2 ms, rounded up to the next 5, and were not raised when the machine
  slowed. The table under this list has the two readings.
- **The download is worse than S5, not level with it**: 2.33 kB more, or 1.35 kB
  without comments. 0.6 kB of it is the bench scene's plain cull and the export
  that compares the two culls: with neither, "here" read 87.28 kB, or 64.7 kB
  stripped.
- **Draw data** ran three times: 8.55 µs here against 9.1, 8.7 against 9.225, and
  14.9 against 15.93 while the machine was slow.

The readings that set the two budgets, on the same machine, of S6 before `main`
was merged into it. That commit is not on `main`, so they cannot be taken again:

| Row | Rounds | Median | A | A′ | Band | Budget set |
| --- | --- | --- | --- | --- | --- | --- |
| Encoding a frame | 5 | 302.5 µs | 305 (295 to 320) | 300 (280 to 315) | 5 | 305 µs |
| Time to first frame | 21 | 614.2 ms | 612.3 (565.6 to 722.8) | 616 (562.4 to 738.7) | 3.69 | 615 ms |

`gpu-time` is not measured: the machine has no GPU. With `--gpu` its Chromium
finds a software adapter that loses the device at the first frame, so the row
fails there and no figure is quoted.

The encoding row draws on a canvas of 192x108. The replay does the same work at
any size, and at 1920x1080 SwiftShader's own threads were on the cores that the
replay was timed on.

### WP111 S6: garbage and encoding

The replay makes its pass descriptor, attachments, clear colours, submit list
and dynamic offsets once and sets their fields for each pass.

The garbage budget is still missed. A sampling profile puts what is left in the
frame loop (`frame` about 400 B, `poll` about 60 B, `now` and `settle` about
30 B), which makes a promise and an input poll's lists each frame; none of it is
the replay's. S9's input part, merged after that profile, adds 56 B to both sides
of the race. A frame of sprites also makes its batch runs anew, which this row's
scene does not draw.

Not built: one walk that checks a command as it encodes it. The most it could
save is the whole of the checking walk (`passesDrawable`), which timed alone took
5.7 to 6.5 µs at the median of two runs, 2 percent of the frame. It would not
save all of that: the one walk still has to make every check, and it would also
have to undo the passes it had already encoded when a later command is refused.

### WP111 S6: starting

`startGfx` asks for the GPU before it fetches the module, and starts every
pipeline before it waits for any. Its figures are the first-frame rows above.

### WP111 S6: uploads

`node bench/realtime/run.mjs --only upload`, 5 rounds, on the same machine and in
the same Chromium. The page does nothing but the uploads.

| Row | Metric | Median | A | A′ | Band | Budget | |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Uploading a frame's instances, writeBuffer, 32 B | frame | 107.6 µs | 109 (99.75 to 112.3) | 106.2 (98.25 to 114.5) | 2.75 | recorded, no budget: it races the paths |  |
| Uploading a frame's instances, ring, 32 B | frame | 136 µs | 133 (111.3 to 144.5) | 139 (121.7 to 155.5) | 6 | recorded, no budget: it races the paths |  |
| Uploading a frame's instances, writeBuffer, 16 B | frame | 97.87 µs | 96.75 (87.5 to 103.5) | 99 (83.75 to 109.5) | 2.25 | recorded, no budget: it races the paths |  |
| Uploading a frame's instances, ring, 16 B | frame | 132.6 µs | 131.5 (122.5 to 143.2) | 133.2 (112.5 to 144.7) | 1.75 | recorded, no budget: it races the paths |  |

Neither candidate shipped, and the page still calls `writeBuffer` once a frame
with whole floats:

- **The ring of mapped buffers** took 28 µs longer than `writeBuffer` with 32
  bytes an instance and 35 µs longer with 16. Each frame of it also makes the
  promise of a `mapAsync`.
- **Packing** eight floats into 16 bytes takes 10 µs off the upload. Writing the
  1,150 packed instances took about 27 µs in the module (a loop timed alone
  under Node, without SIMD), so the frame would be slower.

SwiftShader's GPU memory is the machine's own. A GPU with memory of its own may
rank the ring differently, and no run here can say.

### WP111 S6: builds

The scene with its vector cull, linked four ways (`NISH_BENCH_BUILDS=1`), one row
a run, 5 rounds, and 21 for the first frame. The machine was in a slow spell, so
compare these rows only with each other. Draw data is in the next section:

| Row | Metric | Median | A | A′ | Band | Budget | |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Encoding a frame, size | frame | 372.5 µs | 380 (355 to 430) | 365 (315 to 400) | 15 | 305 µs | OVER |
| Encoding a frame, size-simd128 | frame | 390 µs | 395 (360 to 425) | 385 (315 to 420) | 10 | 305 µs | OVER |
| Encoding a frame, speed | frame | 385 µs | 375 (355 to 420) | 410 (325 to 410) | 35 | 305 µs | OVER |
| Encoding a frame, speed-simd128 | frame | 387.5 µs | 370 (350 to 390) | 405 (345 to 430) | 35 | 305 µs | OVER |
| First-paint download, size | download | 87.17 kB | 87.17 (87.17 to 87.17) | 87.17 (87.17 to 87.17) | 0 | 100 kB |  |
| First-paint download, size | stripped | 64.59 kB | 64.59 (64.59 to 64.59) | 64.59 (64.59 to 64.59) | 0 | recorded, no budget |  |
| First-paint download, size-simd128 | download | 87.1 kB | 87.1 (87.1 to 87.1) | 87.1 (87.1 to 87.1) | 0 | 100 kB |  |
| First-paint download, size-simd128 | stripped | 64.52 kB | 64.52 (64.52 to 64.52) | 64.52 (64.52 to 64.52) | 0 | recorded, no budget |  |
| First-paint download, speed | download | 87.42 kB | 87.42 (87.42 to 87.42) | 87.42 (87.42 to 87.42) | 0 | 100 kB |  |
| First-paint download, speed | stripped | 64.83 kB | 64.83 (64.83 to 64.83) | 64.83 (64.83 to 64.83) | 0 | recorded, no budget |  |
| First-paint download, speed-simd128 | download | 87.88 kB | 87.88 (87.88 to 87.88) | 87.88 (87.88 to 87.88) | 0 | 100 kB |  |
| First-paint download, speed-simd128 | stripped | 65.3 kB | 65.3 (65.3 to 65.3) | 65.3 (65.3 to 65.3) | 0 | recorded, no budget |  |
| Time to first frame, size | first frame | 650.2 ms | 642.1 (580.1 to 790.7) | 657.7 (592.7 to 784.6) | 15.55 | 615 ms | OVER |
| Time to first frame, size-simd128 | first frame | 663.3 ms | 658.3 (600.6 to 815.6) | 670.4 (602.1 to 760) | 12.05 | 615 ms | OVER |
| Time to first frame, speed | first frame | 651.7 ms | 641.1 (577 to 769) | 656.9 (622.3 to 801.6) | 15.81 | 615 ms | OVER |
| Time to first frame, speed-simd128 | first frame | 650.9 ms | 642.7 (610.9 to 739.3) | 663.7 (609.2 to 724.4) | 20.98 | 615 ms | OVER |

The encoding and first-frame rows are ties: their differences, 17.5 µs and
13.1 ms, are smaller than the widest band of the four. The four downloads are
within 0.78 kB. `--opt speed --cpu simd128` is the largest, 0.71 kB more than the
default.

`loop-thread` was raced too and gave no figure: at 1920x1080 in software, none of
the four builds drew the row's 2,000 frames within its limit of 600 seconds.

### WP111 S6: building draw data

At this stage `scene.ts` culled four boxes at a time with a `nish:simd` loop of
its own, which [WP113 S3](#wp113-s3-the-cull-from-the-library) replaced.
`NISH_BENCH_CULL=plain` puts the plain loop back. Both with `NISH_BENCH_BUILDS=1`,
5 rounds, the plain loop first and then the vector one, twice over. Medians, with
the bands in brackets:

| Build | Plain loop | `nish:simd` | Plain loop, again | `nish:simd`, again |
| --- | --- | --- | --- | --- |
| size | 11.55 µs (0.1) | 12.1 µs (0.4) | 11.85 µs (7.45) | 12.3 µs (0.9) |
| size, `simd128` | 11.38 µs (0.15) | 10.12 µs (0.2) | 11.4 µs (0.05) | 10.05 µs (0.15) |
| speed | 10.7 µs (0) | 11.23 µs (0.15) | 10.95 µs (0) | 11.07 µs (0.15) |
| speed, `simd128` | 10.45 µs (0.05) | 10.05 µs (5.4) | 10.55 µs (0.1) | 8.625 µs (0.1) |

- **The vector cull with `--opt speed --cpu simd128` read the lowest both times**, so
  the scene keeps both. Only the second pair of runs shows it: in the first it is
  0.07 µs under the size build with `simd128`, inside both bands. The band of 5.4
  is a slow spell in one side's rounds; the other side of that run read 8.75 µs.
- **Without `--cpu simd128` the vector cull does not pay.** Each vector runs a
  lane at a time. The speed build read 0.53 µs slower than with the plain loop in
  the first pair, and 0.12 µs slower in the second, inside its band of 0.15.
- **With the plain loop, `--cpu simd128` is worth little**: 0.25 and 0.4 µs of the
  speed build.

An earlier pair of runs in a slow spell read every cell 1.5 to 1.8 times as
long. The fastest cell was the same, at 14.9 and 14.85 µs against 18.1 and
19.05 with the plain loop.

The cull worked in 32 bits with a margin of a millimetre. `node tests/run.js
realtime-bench` compares it with the plain loop over 20,000 frames, and fails if
it drops a box that the plain loop keeps. It kept a box more in 191 of them.

### WP113 S3: the cull from the library

`scene.ts` now takes the view's planes from `frustumPlanes` and asks
`frustumSpheres4` in `nish/gfx/cull` about four boxes at a time, in place of its
own loop. `node bench/realtime/run.mjs --only draw-data --rounds 9` with
`NISH_BENCH_BASE` set to a checkout with the scene of `5b49d877b`, against the
scene of the commit that added this section, three times over, on one Intel(R)
Xeon(R) Processor @ 2.10GHz, 4 cores, Linux x64, Node v22.24.0. Each cell is the
row's figure, then the medians of A and A′ with their spread in brackets, then
the band, in µs:

| Run | The library's cull | The scene's own cull |
| --- | --- | --- |
| 1 | 13.28: 13.55 (12.7–13.8), 12.95 (11.55–13.35), band 0.6 | 12.98: 12.9 (12.45–13.7), 13.05 (12.35–13.75), band 0.15 |
| 2 | 13.23: 12.8 (12.2–13.65), 13.6 (12.35–13.85), band 0.8 | 13.35: 13.35 (12.4–13.8), 12.7 (12.35–13.75), band 0.65 |
| 3 | 13.25: 13 (11.8–13.7), 13.55 (12.85–13.9), band 0.55 | 13.47: 13.5 (11.35–13.75), 13.45 (12.45–19.2), band 0.05 |

**The two are level.** The library's cull read 0.3 µs slower in the first run,
inside its band of 0.6, and 0.12 and 0.22 µs faster in the other two, inside its
bands of 0.8 and 0.55. The row's budget is 40 µs. The module grew from 56,336 to
56,870 bytes.

The margin is still a millimetre, and no frame of the 20,000 drops a box that
the plain loop keeps. In 187 of them the cull keeps one box more, and in 2 it
keeps two more.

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

The profile was taken before S9's input part was merged into this branch.

### WP111 S6: `gfxStatic` was not shipped

A draw marked `gfxStatic(true)` was to go into a render bundle that is made
again only when its records change. A bundle saves JavaScript calls and costs the
GPU a state reset at each use, so it ships only if the encoding row falls and a
`--gpu` run on a real GPU shows no rise. No machine of this stage has a GPU, and
SwiftShader's passes run on the CPU, so the second reading cannot be had. It was
therefore not built, and there is no figure for it here.

### WP114 S6: a scene the size of a real game's

`node bench/realtime/run.mjs --only <row>` at `455e87365`, 5 rounds of A and A′
a row, one row after another, on an Intel(R) Xeon(R) Processor @ 2.10GHz,
4 cores, Linux x64, Node v22.24.0. Nothing but the scene, its rows and its
checks had changed when they were taken. No round was dropped. The small scene's
`garbage` and `encoding` were read between them, because both are over budget on
this machine too:

| Row | Metric | Median | A | A′ | Band | Budget | |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Big scene: start to first frame | first frame | 1318 ms | 1319 (1275 to 1341) | 1286 (1249 to 1322) | 33.51 | 1500 ms |  |
| Big scene: the module's memory | program | 4.875 MiB | 4.875 (4.875 to 4.875) | 4.875 (4.875 to 4.875) | 0 | a reading: it shows whether the meshes are on the GPU or in the module |  |
| Big scene: the module's memory | page | 4.563 MiB | 4.563 (4.563 to 4.563) | 4.563 (4.563 to 4.563) | 0 | a reading: it shows whether the meshes are on the GPU or in the module |  |
| Big scene: garbage a frame | frame | 579.8 B | 579.8 (579.8 to 579.8) | 579.8 (579.8 to 579.8) | 0 | 64 B | OVER |
| Garbage a frame | frame | 571.2 B | 571.2 (571.2 to 571.2) | 571.2 (571.2 to 571.2) | 0 | 64 B | OVER |
| Encoding a frame | frame | 427.5 µs | 430 (400 to 460) | 420 (405 to 435) | 10 | 305 µs | OVER |
| Big scene: loop-thread time a frame | p50 | 2.885 ms | 3.13 (2.565 to 3.16) | 2.78 (2.72 to 3.005) | 0.35 | 1.5 ms | OVER |
| Big scene: loop-thread time a frame | p99 | 9.055 ms | 9.09 (8.52 to 10.44) | 9.02 (8.535 to 9.74) | 0.07 | 4 ms | OVER |

`big-garbage` and `big-loop-thread` printed what the scene counted in a frame:
`draws 79 and 121 joints 306 written 600 meshes 480 largest 22500 vertices
750564 indices 1000494`. The 480 meshes are about 22 MB of vertices and indices,
and the module's two memories hold 9.4 MiB after they are sent, so the meshes are
on the GPU and not in the module.

The start and the memory need nothing. The two other rows miss, and each is a
follow-up. Most of what they cost is outside the files this stage may change. One
part is not, the crossing that writes the ribbon, and [it was left as it
is](#the-ribbons-crossing). No file of `nish/gfx`, the runtime or the page was
changed.

#### Why `big-loop-thread` is over

A page has two memories, and every call between page and module, either way,
copies the module's storage from one to the other and back. A frame of this scene
makes three: the page's calls of `draw` and `post`, and the module's call of the
host in `gfxMeshWrite`. Four arrays of `std/gfx/pass.ts` have a hull, and of two of
them, `COMMANDS` and `UNIFORMS`, only what was written moves; `SHADER_BYTES` and
`WRITES` are touched whole, and a frame of this scene touches neither.

The storage without a hull is 2.81 MB, and every copy moves all of it: six copies a
frame, 16.89 MB. `COMMANDS` and `UNIFORMS` add 0.07 MB when they are first touched
and 0.07 MB when they are copied back, so a frame moves 17.04 MB. Of the 2.81 MB,
2.36 MB is the storage of sprites (`GFX_INSTANCES`, `GFX_STAGE`, `GFX_RUNS` and
`GFX_STAGE_TEXTURES`), which this scene never draws.

To see what that costs, the same scene was built against a scratch copy of the
runtime that leaves those four arrays out of the copy. Three runs of 150 frames
each, in turn with the scene as it is built, at `3190af911`, on the same kind of
machine:

| Canvas | Copied | p50, each run | p99, each run |
| --- | --- | --- | --- |
| 1920x1080 | all | 2.89, 3.39, 3.32 ms | 9.05, 11.31, 10.26 ms |
| 1920x1080 | without the sprites' storage | 0.87, 0.82, 0.92 ms | 4.80, 6.73, 5.71 ms |
| 192x108 | all | 2.42, 2.36, 2.35 ms | 5.11, 4.38, 4.17 ms |
| 192x108 | without the sprites' storage | 0.78, 0.77, 0.77 ms | 2.03, 3.05, 2.64 ms |

- **p50** is over because of the copies: without the sprites' storage it is
  inside 1.5 ms.
- **p99** is over because of the copies and of this machine. Without the sprites'
  storage it is still over 4 ms at 1920x1080 and inside it at 192x108, where the
  scene does the same work on the loop thread. What differs is the drawing:
  SwiftShader rasterises on the same four cores. No machine of this stage has a
  GPU, so what p99 is beside one is not known.

The follow-up is in `src/features/module-storage/mirror.ts`, which says which
arrays have a hull. It leaves the sprites' out on purpose: each function that
uses a hulled array widens its hull, and a full batch of sprites was slower so
([`docs/wp59-wasm-arena-memory.md`](../../docs/wp59-wasm-arena-memory.md), §4.1).
So it needs a hull that is widened once a batch, or a copy that is skipped for an
array no write has reached, and a race of `draw-data` against it.

#### The ribbon's crossing

`gfxMeshWrite` calls the host at once, which is the third crossing. The same scene
with the ribbon written once and then only drawn, at `bcc0c439`, three runs of 150
frames each in turn with the scene as it is built:

| Canvas | Ribbon | p50 |
| --- | --- | --- |
| 1920x1080 | written every frame | 2.98 ms |
| 1920x1080 | written once | 2.10 ms |
| 192x108 | written every frame | 2.58 ms |
| 192x108 | written once | 2.06 ms |

So the crossing is 20 to 30 percent of the frame, and p50 is over 1.5 ms without
it. The write could wait in the frame's records and go with them, in files this
stage may change. That was not done: the row would still miss, and sprite storage
that is no longer copied takes most of the same cost away from every call, this one
included.

#### Why `big-garbage` is over

The big scene makes 8.6 B a frame more than the small one, so the miss is that of
`garbage`, and is made by the page's own loop. Parts of the loop were taken out
one after another in a scratch copy of `runtime/page-gfx.mjs`, and each step
includes the ones above it:

| Taken out | Left |
| --- | --- |
| nothing | 579.8 B |
| the closure `present` makes each frame | 377.1 B |
| its clock reading | 360.0 B |
| the fraction passed to `draw` and `post`, now a constant | 328.0 B |
| the object of the frame's size, now kept | 288.0 B |
| the input poll and the clock | 216.0 B |

Of what is left, 194 B go with the two calls of the module, `draw` and `post`. The loader
that `src/interop/wasm.ts` generates wraps each in a closure of its own, and that
alone is over the 64 B. So no change to the page's loop brings the row in, and
none was made. The follow-up is a loader that calls an export without making
anything, and then the steps above in `runtime/page-gfx.mjs`.

## Rows S6 fills in place of S5

The table names S5 for `encoding`, `garbage`, `first-paint`, `first-frame` and
`gpu-time`. S5 writes the pass those rows measure and records no figure for
them: S6 writes their code, and races S5's commit against its own.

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
counts. To time both layouts, run `--only latency` at `544901b39` and
`--only start` at `f5d5f7799`: the bench rows for the worker are in those
commits and not on `main`.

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

Every row of the first table that has a latency budget is over it, the page's
included, for the reason in "What S5's scene does to the latency rows". S9 set
no budget for the idle page's frame interval. The page's rows in that table are
the newest baseline for them, with the frame interval at the shorter counts.

**What would reopen it.** A page whose host serves these files cacheable, with a
first-paint budget that says so before the race, or a smaller page half. Giving
the page and the worker separate files was estimated, not measured, at about
100 kB, so that alone may not be enough. Either should repeat the interval race
on a machine with a GPU. Input, sound and resizing across the worker were not tested for loss: that
check was to be written for the layout that won.
