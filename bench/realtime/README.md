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
| Datagram in to answer out (`answer-time`) | `server` | Server side, p50 and p99, less the wait for the tick | set from S14's baseline; S14 and S16 have to lower it | S14 |
| Clients a core holds (`clients-a-core`) | `server` | At 64 Hz before p99 lateness passes 1 ms, traffic included | set from S14's baseline; S14 and S16 have to raise it | S14 |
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

No row has code to run yet, so there is none.

The line above is S2's. Since S3 `draw-data` and `loop-thread` run `scene.ts`,
and neither has a recorded run yet: the first waits for a commit `main` can reach.
