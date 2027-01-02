---
name: A ten-minute test of composed, layered music
overview: A test plays the full band of `nish/sound/compose` for ten minutes while its layers, tension and mood change, once more without drums, and fails on a gap, drift or click. One stage, one PR, for the follow-up #4554 of WP112 (#3930).
issue: 4554
stages:
  - id: ten-minutes
    title: A ten-minute test of composed, layered music
    goal: The suite plays `EndlessMusic` with all five players for ten minutes, with and without drums, and fails when the music has a gap, drifts off the beat or clicks.
    verification: node tests/run.js sound_ && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    status: pending
    issue: 4554
    todos:
      - id: program
        content: Add the program `tests/link/sound_ten_minutes`, which plays both passes and measures what comes out of the mixer on both sides
        status: pending
      - id: reference
        content: Compare the pass with drums, sample for sample, with the same bars placed in one `Song` and played by `Music`
        status: pending
      - id: limits
        content: Check the gap, the clock, the beat, the click, the peak and the refused sounds against the limits of this plan
        status: pending
      - id: faults
        content: Put each of the seven faults of this plan into a copy of `std/sound`, one at a time, and record which check fails
        status: pending
      - id: cost
        content: Measure the build and run time, and state both in the PR
        status: pending
---

# A ten-minute test of composed, layered music

## The requirement

Issue #4554, and the owner's decision on it of 2026-12-31: "Add the test —
play the full band for ten minutes with layers, tension and mood changing, once
more without drums, and fail on a gap, drift or click. Cost: one small PR and
some test time."

`tests/link/sound_music` already plays `Music` alone for ten minutes, and
`tests/link/sound_compose` plays `EndlessMusic` for two hundred bars to check
its beat. Neither listens to composed, layered music for that long.

## Out of scope

- Any change to `std/sound`, `tests/link/sound_compose`,
  `tests/link/sound_music` or `tests/link/sound_guns`. A fault the test finds in
  `std/sound` is reported on #4554 and not fixed here.
- Running the program under WASI: the list in `tests/suite/wasm.js` stays as it is.
- Music through a room, ambience or any sound that is not music.

## Stage `ten-minutes`

**Owns:** `tests/link/sound_ten_minutes/**` (new: `main.ts`, any module beside
it, `args` with `--deny-panics`, `expected.code` and `expected.out`).

Nothing in `std/`, `src/` or `runtime/` changes, so no golden, instruction count
or reference page moves. The program takes far less than the 90 seconds from
which a link program needs a row in `tests/shard-costs.json`, and that file stays
as it is.

### What is played

- `EndlessMusic` with `fullBand()` at 101 beats a minute for 28,800,000 frames,
  which is ten minutes. A bar is then 114,059.4 frames, not a whole number, so a
  rounding that adds up is heard.
- The game's updates are uneven: 800, 801, 367, 1600, 128 and 2933 frames in turn.
- The tension changes every three bars and the mood every sixteen, through all
  six moods. A layer fades down or up every two and a half bars.
- The second pass is the same with the drums layer at 0.

### What fails it

| What | Measured how | Limit | Today |
| --- | --- | --- | --- |
| a gap | the longest run of samples under 0.0005, in both passes | under 100 frames | 43 with drums, 70 without, on either side |
| lost time | `world.now()` against the frames asked for | equal | equal |
| drift | `beat()` against the beat worked out from `world.now()` alone | under 0.000001 of a beat | 0.00000000000015 |
| a click with drums | the difference from the same bars placed in one `Song` and played by `Music` | 0 | 0 |
| a click without drums | the largest second difference of the samples | under 0.1 | 0.058 left, 0.083 right |
| a bad sample | one that is no number, or over 1 | none | none |
| a sound left out | `refused()` | 0 | 0 |

Each side of the sound is measured by itself, so a gap on one side is found when
the other plays on. The right side is sharper because the pulse is nearer to it.

With drums, the attack of a hit is as sharp as a click, so that pass has no limit
on sharpness. It compares instead with music that is placed ahead and not
composed while it plays.

### What it cannot hear

- A click whose second difference is under 0.1. The attacks of the pulse and the
  tune reach 0.083 by themselves, so a softer click is no sharper than the music.
- In the pass with drums, a fault of the mixer's: both players go through one.
  The pass without drums, the gap and the clock are there for those.

Two changes to the mixer were tried that the test does not find, because neither
makes the sound sharper than its own attacks: a voice let go over one block of 128
frames where it takes 240 frames, and a fade that is done within one block where
it takes beats.

### The faults tried

Each was put into a copy of `std/sound`, compiled, and played by a first version
of this test.

| Fault | What moved |
| --- | --- |
| a bar written 900 frames late | gap 65,020; difference 1.1 |
| `EndlessMusic.fade` jumps and does not glide | difference 0.19 |
| notes placed a millionth too far apart | beat off by 0.0009 |
| one block of 128 frames silent | gap 128 |
| one block of 128 frames left out | clock off by 128 |
| every voice lost in the middle | gap 3,092; click 0.13 |
| a voice cut off at once where it is let go | click 0.17 |

### Cost

Measured in a 4-core cloud container: 1.8 seconds to build, 2.8 for the pass with
drums, which plays two mixers, and 1.4 for the one without.

### Acceptance criteria

1. `tests/link/sound_ten_minutes` plays `EndlessMusic` with all five players for
   at least 28,800,000 frames while the layers, the tension and the mood change,
   and once more with the drums silent.
2. It checks each row of the table "What fails it", on both sides of the sound.
3. Each fault in the table "The faults tried" makes it fail, shown by a run on a
   copy of `std/sound` with only that fault.
4. It compiles with `--deny-panics` and passes in CI on every platform that runs
   link programs.
5. The PR states its build and run time, and the run takes under 30 seconds on
   CI's Linux.
6. The PR changes no file outside `tests/link/sound_ten_minutes/`.
