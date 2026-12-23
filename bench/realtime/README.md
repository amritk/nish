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
| `--quick` | One round, with rows free to shorten themselves. It shows that every row still answers, and its figures are no reading |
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
| Input to draw (`input-to-draw`) | `latency` | A mouse event's timestamp to the submit of the first frame that uses it, p50 and p99 | set from S10's commit; S7 may not raise it | S10 |
| Frame interval under page work (`frame-interval`) | `latency` | Time between submits with 4 ms of work injected on the page's thread each frame, p99 | set from S10's commit; S7 has to lower it | S10 |
| First-paint download (`first-paint`) | `start` | Bytes the page downloads before its first frame, gzipped as they are served, comments included. The same with comments stripped, as `scripts/page-sizes.mjs` does, is recorded beside it with no budget | 100 kB | S5 |
| Time to first frame (`first-frame`) | `start` | Navigation to first presented frame, cold cache, loopback | set from S5's commit; S6 has to lower it | S5 |
| GPU time a frame (`gpu-time`) | `gpu` | `--gpu`, on a real GPU named in the result | recorded, no budget | S5 |
| Tick lateness at 64 Hz (`tick-lateness`) | `server` | p99 of start time against schedule, 60 seconds | 1 ms | S14 |
| Datagram in to answer out (`answer-time`) | `server` | Server side with 128 clients, p50 and p99, less the wait for the tick | p50 1300 µs, p99 3900 µs, S14's baseline; S16 has to lower it | S14 |
| Datagram out to answer in (`round-trip`) | `server` | The same from the client's side, which also sees what a relay adds | recorded, no budget | S14 |
| Clients a core holds (`clients-a-core`) | `server` | At 64 Hz before p99 lateness passes 1 ms or the p99 round trip passes a tick, traffic included | 368, S14's baseline; S16 has to raise it | S14 |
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
| `signal` | Aborted when the row runs past its `deadline` (120 seconds unless the row sets one). A measure that holds the thread cannot be stopped: its answer is refused when it comes |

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

### The server rows, S14

`node bench/realtime/run.mjs --only server`, 5 rounds of A and A′, on an
Intel(R) Xeon(R) Processor @ 2.30GHz, 4 cores, Linux x64, Node v22.24.0. The
compiler and `std` are those of `83b73aae`, with S14's own files in
`bench/realtime/server`. The generator's busiest core was at most 20% busy on the
lateness rows and at most 50% on the clients a core holds. The "set from S14's
baseline" budgets were set from this run. What was chosen from it, and why, is in
[section 8 of the design](../../docs/wp111-realtime-3d-pages.md#8-the-server-set-up-that-s14-chose).

| Row | Metric | Median | A | A′ | Band | Budget | |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Tick lateness at 64 Hz, straight, one process, speed | p99 | 0.2335 ms | 0.212 (0.104 to 0.249) | 0.249 (0.183 to 0.348) | 0.037 | 1 ms |  |
| Tick lateness at 64 Hz, through a relay | p99 | 0.111 ms | 0.111 (0.097 to 0.16) | 0.111 (0.059 to 0.247) | 0 | 1 ms |  |
| Tick lateness at 64 Hz, a process a group | p99 | 2.128 ms | 2.098 (2.064 to 3.384) | 2.158 (1.922 to 2.386) | 0.06 | 1 ms | OVER |
| Tick lateness at 64 Hz, x86-64-v3 | p99 | 0.233 ms | 0.246 (0.21 to 0.314) | 0.227 (0.16 to 0.291) | 0.019 | 1 ms |  |
| Tick lateness at 64 Hz, profile-guided | p99 | 0.2325 ms | 0.266 (0.219 to 0.559) | 0.195 (0.172 to 0.312) | 0.071 | 1 ms |  |
| Datagram in to answer out, straight, one process, speed | p50 | 1299 µs | 1312 (1019 to 1324) | 1286 (1236 to 1486) | 26 | set from S14's baseline; S14 and S16 have to lower it |  |
| Datagram in to answer out, straight, one process, speed | p99 | 3861 µs | 3752 (2785 to 4060) | 3969 (3383 to 4834) | 217 | set from S14's baseline; S14 and S16 have to lower it |  |
| Datagram in to answer out, a process a group | p50 | 154 µs | 153 (128 to 172) | 167 (136 to 189) | 14 | set from S14's baseline; S14 and S16 have to lower it |  |
| Datagram in to answer out, a process a group | p99 | 442.5 µs | 451 (379 to 581) | 383 (320 to 479) | 68 | set from S14's baseline; S14 and S16 have to lower it |  |
| Datagram in to answer out, x86-64-v3 | p50 | 1295 µs | 1390 (1127 to 1536) | 1195 (1089 to 1445) | 195 | set from S14's baseline; S14 and S16 have to lower it |  |
| Datagram in to answer out, x86-64-v3 | p99 | 3502 µs | 3539 (3065 to 3957) | 3274 (2834 to 3894) | 265 | set from S14's baseline; S14 and S16 have to lower it |  |
| Datagram in to answer out, profile-guided | p50 | 1235 µs | 1161 (1136 to 1549) | 1240 (1117 to 1463) | 79 | set from S14's baseline; S14 and S16 have to lower it |  |
| Datagram in to answer out, profile-guided | p99 | 3609 µs | 3678 (2742 to 5027) | 3540 (2975 to 4019) | 138 | set from S14's baseline; S14 and S16 have to lower it |  |
| Datagram out to answer in, straight, one process, speed | p50 | 1253 µs | 1260 (974 to 1268) | 1245 (1183 to 1433) | 15 | recorded, no budget: it races the paths |  |
| Datagram out to answer in, straight, one process, speed | p99 | 3797 µs | 3691 (2756 to 3985) | 3939 (3401 to 4771) | 248 | recorded, no budget: it races the paths |  |
| Datagram out to answer in, through a relay | p50 | 1526 µs | 1497 (1263 to 1650) | 1639 (1340 to 1840) | 142 | recorded, no budget: it races the paths |  |
| Datagram out to answer in, through a relay | p99 | 4930 µs | 4677 (3977 to 5537) | 5335 (4702 to 5940) | 658 | recorded, no budget: it races the paths |  |
| Datagram out to answer in, a process a group | p50 | 178.5 µs | 174 (158 to 189) | 183 (156 to 212) | 9 | recorded, no budget: it races the paths |  |
| Datagram out to answer in, a process a group | p99 | 1786 µs | 1755 (1611 to 2136) | 1816 (1666 to 2050) | 61 | recorded, no budget: it races the paths |  |
| Datagram out to answer in, x86-64-v3 | p50 | 1243 µs | 1333 (1087 to 1493) | 1153 (1048 to 1382) | 180 | recorded, no budget: it races the paths |  |
| Datagram out to answer in, x86-64-v3 | p99 | 3511 µs | 3515 (3054 to 3893) | 3191 (2829 to 3799) | 324 | recorded, no budget: it races the paths |  |
| Datagram out to answer in, profile-guided | p50 | 1187 µs | 1121 (1101 to 1492) | 1196 (1070 to 1402) | 75 | recorded, no budget: it races the paths |  |
| Datagram out to answer in, profile-guided | p99 | 3554 µs | 3653 (2761 to 4946) | 3455 (2931 to 3941) | 198 | recorded, no budget: it races the paths |  |
| Clients a core holds, straight, one process, speed | clients | 368 clients | 368 (304 to 432) | 368 (336 to 416) | 0 | set from S14's baseline; S14 and S16 have to raise it |  |
| Clients a core holds, through a relay | clients | 440 clients | 464 (352 to 544) | 416 (368 to 448) | 48 | set from S14's baseline; S14 and S16 have to raise it |  |
| Clients a core holds, a process a group | clients | 32 clients | 32 (16 to 48) | 32 (16 to 48) | 0 | set from S14's baseline; S14 and S16 have to raise it |  |
| Clients a core holds, x86-64-v3 | clients | 336 clients | 336 (272 to 448) | 336 (256 to 448) | 0 | set from S14's baseline; S14 and S16 have to raise it |  |
| Clients a core holds, profile-guided | clients | 408 clients | 416 (352 to 432) | 400 (352 to 448) | 16 | set from S14's baseline; S14 and S16 have to raise it |  |
| Memory, straight, one process, speed | 16 clients | 7.398 MB | 7.398 (7.355 to 7.418) | 7.398 (7.371 to 7.426) | 0 | 12 MB |  |
| Memory, straight, one process, speed | each further 16 | 3.076 MB | 3.076 (3.062 to 3.093) | 3.069 (3.06 to 3.098) | 0.006836 | 4 MB |  |
| Memory, through a relay | 16 clients | 13.35 MB | 13.35 (13.07 to 13.36) | 13.3 (12.98 to 13.43) | 0.05469 | 12 MB | OVER |
| Memory, through a relay | each further 16 | 3.058 MB | 3.04 (3.023 to 3.105) | 3.105 (3.027 to 3.184) | 0.06543 | 4 MB |  |
| Memory, a process a group | 16 clients | 7.387 MB | 7.387 (7.363 to 7.406) | 7.387 (7.375 to 7.414) | 0 | 12 MB |  |
| Memory, a process a group | each further 16 | 7.39 MB | 7.394 (7.381 to 7.411) | 7.385 (7.38 to 7.41) | 0.008789 | 4 MB | OVER |
| Memory, x86-64-v3 | 16 clients | 7.105 MB | 7.105 (7.098 to 7.113) | 7.105 (7.102 to 7.113) | 0 | 12 MB |  |
| Memory, x86-64-v3 | each further 16 | 3.069 MB | 3.069 (3.054 to 3.111) | 3.068 (3.065 to 3.101) | 0.0009766 | 4 MB |  |
| Memory, profile-guided | 16 clients | 7.369 MB | 7.383 (7.359 to 7.395) | 7.359 (7.348 to 7.379) | 0.02344 | 12 MB |  |
| Memory, profile-guided | each further 16 | 3.078 MB | 3.074 (3.058 to 3.126) | 3.081 (3.064 to 3.098) | 0.006836 | 4 MB |  |
