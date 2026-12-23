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
| Datagram in to answer out (`answer-time`) | `server` | Server side with 128 clients, p50 and p99, less the wait for the tick | p50 1300 µs, p99 4200 µs, S14's baseline; S16 has to lower it | S14 |
| Datagram out to answer in (`round-trip`) | `server` | The same from the client's side, which also sees what a relay adds | recorded, no budget | S14 |
| Clients a core holds (`clients-a-core`) | `server` | At 64 Hz before p99 lateness passes 1 ms or the p99 round trip passes a tick, traffic included | 304, S14's baseline; S16 has to raise it | S14 |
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
lateness rows and at most 50% on the clients a core holds. The table marks two
rows against the budgets of an earlier version of the rig, 3900 µs and 368
clients; both are now this run's baseline, 4200 µs and 304. What was chosen from
it, and why, is in
[section 8 of the design](../../docs/wp111-realtime-3d-pages.md#8-the-server-set-up-that-s14-chose).

| Row | Metric | Median | A | A′ | Band | Budget | |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Tick lateness at 64 Hz, straight, one process, speed | p99 | 0.2895 ms | 0.295 (0.176 to 0.725) | 0.284 (0.222 to 0.355) | 0.011 | 1 ms |  |
| Tick lateness at 64 Hz, through a relay | p99 | 0.12 ms | 0.124 (0.08 to 0.469) | 0.116 (0.081 to 0.547) | 0.008 | 1 ms |  |
| Tick lateness at 64 Hz, a process a group | p99 | 2.094 ms | 2.144 (1.484 to 2.638) | 2.043 (1.785 to 2.486) | 0.101 | 1 ms | OVER |
| Tick lateness at 64 Hz, x86-64-v3 | p99 | 0.302 ms | 0.228 (0.199 to 0.459) | 0.323 (0.158 to 0.815) | 0.095 | 1 ms |  |
| Tick lateness at 64 Hz, profile-guided | p99 | 0.2445 ms | 0.196 (0.186 to 1.13) | 0.3 (0.215 to 0.33) | 0.104 | 1 ms |  |
| Datagram in to answer out, straight, one process, speed | p50 | 1268 µs | 1269 (1141 to 1346) | 1266 (1127 to 1336) | 3 | 1300 µs |  |
| Datagram in to answer out, straight, one process, speed | p99 | 4176 µs | 4145 (3159 to 4666) | 4224 (3912 to 4459) | 79 | 3900 µs | OVER |
| Datagram in to answer out, a process a group | p50 | 146 µs | 141 (135 to 151) | 155 (128 to 183) | 14 | 1300 µs |  |
| Datagram in to answer out, a process a group | p99 | 412.5 µs | 406 (311 to 551) | 454 (337 to 578) | 48 | 3900 µs |  |
| Datagram in to answer out, x86-64-v3 | p50 | 1205 µs | 1198 (1161 to 1416) | 1272 (1189 to 1304) | 74 | 1300 µs |  |
| Datagram in to answer out, x86-64-v3 | p99 | 4042 µs | 3686 (3348 to 5525) | 4070 (3177 to 4184) | 384 | 3900 µs | OVER |
| Datagram in to answer out, profile-guided | p50 | 1224 µs | 1189 (1132 to 1340) | 1254 (1118 to 1334) | 65 | 1300 µs |  |
| Datagram in to answer out, profile-guided | p99 | 3817 µs | 3382 (3311 to 4551) | 3818 (3570 to 4237) | 436 | 3900 µs |  |
| Datagram out to answer in, straight, one process, speed | p50 | 1244 µs | 1252 (1090 to 1302) | 1235 (1094 to 1314) | 17 | recorded, no budget: it races the paths |  |
| Datagram out to answer in, straight, one process, speed | p99 | 4257 µs | 4266 (3146 to 4740) | 4248 (4011 to 4415) | 18 | recorded, no budget: it races the paths |  |
| Datagram out to answer in, through a relay | p50 | 1455 µs | 1288 (1256 to 1390) | 1665 (1519 to 1920) | 377 | recorded, no budget: it races the paths |  |
| Datagram out to answer in, through a relay | p99 | 5272 µs | 4929 (4385 to 5430) | 5740 (4871 to 7014) | 811 | recorded, no budget: it races the paths |  |
| Datagram out to answer in, a process a group | p50 | 174.5 µs | 171 (165 to 177) | 185 (158 to 197) | 14 | recorded, no budget: it races the paths |  |
| Datagram out to answer in, a process a group | p99 | 1742 µs | 1654 (1311 to 2028) | 1830 (1304 to 1997) | 176 | recorded, no budget: it races the paths |  |
| Datagram out to answer in, x86-64-v3 | p50 | 1179 µs | 1149 (1124 to 1410) | 1236 (1169 to 1286) | 87 | recorded, no budget: it races the paths |  |
| Datagram out to answer in, x86-64-v3 | p99 | 4024 µs | 3677 (3340 to 5513) | 4063 (3182 to 4257) | 386 | recorded, no budget: it races the paths |  |
| Datagram out to answer in, profile-guided | p50 | 1204 µs | 1159 (1088 to 1345) | 1239 (1082 to 1324) | 80 | recorded, no budget: it races the paths |  |
| Datagram out to answer in, profile-guided | p99 | 3866 µs | 3423 (3319 to 4782) | 3923 (3594 to 4192) | 500 | recorded, no budget: it races the paths |  |
| Clients a core holds, straight, one process, speed | clients | 304 clients | 304 (240 to 368) | 336 (272 to 368) | 32 | at least 368 clients | OVER |
| Clients a core holds, through a relay | clients | 360 clients | 368 (288 to 448) | 352 (304 to 400) | 16 | at least 368 clients | OVER |
| Clients a core holds, a process a group | clients | 48 clients | 48 (32 to 64) | 32 (16 to 64) | 16 | at least 368 clients | OVER |
| Clients a core holds, x86-64-v3 | clients | 320 clients | 352 (320 to 400) | 272 (240 to 352) | 80 | at least 368 clients | OVER |
| Clients a core holds, profile-guided | clients | 336 clients | 352 (320 to 400) | 304 (272 to 352) | 48 | at least 368 clients | OVER |
| Memory, straight, one process, speed | 16 clients | 5.924 MB | 5.91 (5.906 to 5.98) | 5.926 (5.91 to 5.969) | 0.01563 | 12 MB |  |
| Memory, straight, one process, speed | each further 16 | 3.075 MB | 3.08 (3.063 to 3.139) | 3.069 (3.061 to 3.102) | 0.01074 | 4 MB |  |
| Memory, through a relay | 16 clients | 11.64 MB | 11.66 (11.56 to 11.75) | 11.63 (11.58 to 11.73) | 0.03906 | 12 MB |  |
| Memory, through a relay | each further 16 | 3.118 MB | 3.119 (3.067 to 3.191) | 3.116 (3.068 to 3.158) | 0.00293 | 4 MB |  |
| Memory, a process a group | 16 clients | 5.934 MB | 5.938 (5.914 to 5.969) | 5.93 (5.922 to 5.945) | 0.007813 | 12 MB |  |
| Memory, a process a group | each further 16 | 3.488 MB | 3.488 (3.469 to 3.494) | 3.487 (3.481 to 3.499) | 0.0009766 | 4 MB |  |
| Memory, x86-64-v3 | 16 clients | 5.656 MB | 5.664 (5.652 to 5.676) | 5.652 (5.645 to 5.676) | 0.01172 | 12 MB |  |
| Memory, x86-64-v3 | each further 16 | 3.079 MB | 3.072 (3.063 to 3.104) | 3.08 (3.06 to 3.111) | 0.007813 | 4 MB |  |
| Memory, profile-guided | 16 clients | 5.922 MB | 5.934 (5.895 to 5.953) | 5.902 (5.875 to 5.98) | 0.03125 | 12 MB |  |
| Memory, profile-guided | each further 16 | 3.087 MB | 3.075 (3.069 to 3.102) | 3.09 (3.082 to 3.134) | 0.01465 | 4 MB |  |

The longer race of the builds, `node bench/realtime/run.mjs --only round-trip --rounds 10`,
on the same machine and commit:

| Row | Metric | Median | A | A′ | Band | Budget | |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Datagram out to answer in, straight, one process, speed | p50 | 1171 µs | 1125 (1045 to 1366) | 1219 (1000 to 1433) | 93.5 | recorded, no budget: it races the paths |  |
| Datagram out to answer in, straight, one process, speed | p99 | 4025 µs | 3965 (2912 to 5196) | 4648 (2913 to 4993) | 683 | recorded, no budget: it races the paths |  |
| Datagram out to answer in, through a relay | p50 | 1469 µs | 1462 (1255 to 1588) | 1477 (1241 to 1758) | 14.5 | recorded, no budget: it races the paths |  |
| Datagram out to answer in, through a relay | p99 | 5100 µs | 5158 (4401 to 6859) | 5080 (4436 to 5729) | 78 | recorded, no budget: it races the paths |  |
| Datagram out to answer in, a process a group | p50 | 174.5 µs | 173.5 (159 to 185) | 179 (160 to 187) | 5.5 | recorded, no budget: it races the paths |  |
| Datagram out to answer in, a process a group | p99 | 1648 µs | 1647 (1489 to 1870) | 1648 (1406 to 1811) | 0.5 | recorded, no budget: it races the paths |  |
| Datagram out to answer in, x86-64-v3 | p50 | 1210 µs | 1181 (1004 to 1358) | 1224 (981 to 1368) | 43 | recorded, no budget: it races the paths |  |
| Datagram out to answer in, x86-64-v3 | p99 | 3925 µs | 4144 (3038 to 5533) | 3826 (3032 to 5227) | 318 | recorded, no budget: it races the paths |  |
| Datagram out to answer in, profile-guided | p50 | 1115 µs | 1103 (1013 to 1238) | 1131 (1004 to 1330) | 28.5 | recorded, no budget: it races the paths |  |
| Datagram out to answer in, profile-guided | p99 | 3772 µs | 3460 (2853 to 5332) | 3824 (3360 to 4707) | 363.5 | recorded, no budget: it races the paths |  |
