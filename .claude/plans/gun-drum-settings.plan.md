---
name: Settings for gun sounds and drums
overview: The six gun sounds and `drumHit` in `nish/sound` can be made louder, higher or longer, and a drum takes a seed. One stage, one PR, for the follow-up #4553 of WP112 (#3930).
issue: 4553
stages:
  - id: tuning
    title: Settings for the six gun sounds, and settings and a seed for `drumHit`
    goal: A program passes a `Tuning` to `gunHandling`, `grenade`, `bomb`, `bulletCrack`, `bulletWhiz`, `ricochet` and `drumHit`, and a seed to `drumHit`. Every call written today still compiles and gives the same samples.
    verification: node tests/run.js sound_ && node tests/run.js selfhost && node tests/run.js guide && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node examples/break-web/build.mjs --check
    status: pending
    issue: 4553
    todos:
      - id: pin
        content: Before any change to `std/`, add a checksum of today's samples for the six gun functions (every kind), the nine drums, a note of every timbre and an `Instrument` render to the sound tests
        status: pending
      - id: tuning-class
        content: Add `Tuning` to `std/sound/parts.ts`
        status: pending
      - id: guns
        content: Give the six gun functions a last parameter `tuning`, and apply it
        status: pending
      - id: drums
        content: Give `drumHit` the parameters `seed` and `tuning`, and apply them without changing notes, `Instrument` or `drumKit`
        status: pending
      - id: tests
        content: Test each setting on each function, the drum seed, and numbers out of range or not a number
        status: pending
      - id: instructions
        content: Count the instructions of the sound benches on the base and on the branch in one container, and record any rise with its reason
        status: pending
      - id: docs
        content: Update the guide page and `std/README.md`, and regenerate what the change moves
        status: pending
---

# Settings for gun sounds and drums

## The requirement

Issue #4553, and the owner's decision on it of 2026-12-31: "optional settings
for the six gun sounds, and settings and a seed for `drumHit`. Notes and
instruments stay as they are. Existing calls keep working. Cost: one PR."

## Out of scope

- A seed or settings for `noteSound`, `Instrument` and `drumKit`.
- Settings for the crack and whiz that `WorldGun` makes.
- The demo (#3941) and the sources in `examples/gfx/demos/`.
- A separate setting for every layer of a sound, as `GunSound` has.

## Stage `tuning`

**Owns:** `std/sound/parts.ts`, `std/sound/guns.ts`,
`std/sound/instruments.ts`, `tests/link/sound_guns/**`,
`tests/link/sound_music/**`, `tests/link/sound_parts/**`,
`docs/guide/using-nish/game-sound.md`, `std/README.md`, and, if a check there
names these functions, `tests/suite/gfx.js`. Generated, and only regenerated:
`docs/reference/sound/**`, `scalar.config.json`, `tests/self/goldens/checked/**`,
and the sound rows of `bench/instructions.json`.

### The interface

```ts
export class Tuning {
  loudness: f64 = 1.0
  pitch: f64 = 1.0
  length: f64 = 1.0
}

gunHandling(rate, what, seed, tuning: Tuning | null = null)
grenade(rate, what, seed, tuning: Tuning | null = null)
bomb(rate, what, seed, tuning: Tuning | null = null)
bulletCrack(rate, seed, tuning: Tuning | null = null)
bulletWhiz(rate, seed, tuning: Tuning | null = null)
ricochet(rate, seed, tuning: Tuning | null = null)
drumHit(drum, seed: i32 = 11, tuning: Tuning | null = null)
```

Each number multiplies what the sound has today, so 1 leaves it alone:

| Setting | What it multiplies | Held to |
| --- | --- | --- |
| `loudness` | the peak of the finished sound, which still never goes above 0.95 | 0 to 4 |
| `pitch` | every pitch in the sound, the edges of its filtered noise included | 0.25 to 4 |
| `length` | the number of samples, and every start, swell and fall in the sound | 0.25 to 4 |

- The peak is the smaller of today's peak times `loudness` and 0.949999. The
  explosions are already there, so they can only be made quieter, and the crack
  and the drums, at 0.9, have little room. `drumHit` needs this limit of its
  own: `normalise` allows more.
- The push of a blast and the N-shaped wave of the crack are so short that
  their length is their pitch. They follow `pitch` (their seconds are divided
  by it) and not `length`.
- The short fades at the two ends of a gun sound, which stop a click, stay as
  they are.
- `pitch` does nothing to noise that has no filter: the knock of the kick and
  the skin of the toms. A part that ends up too high for the sample rate is
  left out or held to the highest pitch, as today.
- The samples of a drum are today's count times `length`, applied after the
  0.1 s floor that the closed hat meets. A time in `beat` that already comes
  from the length of the array is not scaled again.
- A number outside its range is held to it. One that is not a number is 1, as
  `noteSound` treats its seconds. `GunSound` takes the least instead, and the
  doc comment says that this differs.
- `handlingSeconds`, `grenadeSeconds` and `bombSeconds` keep their answers. A
  tuned sound lasts that many seconds times `length`, and the doc comments say
  so. `bulletWhiz` is loudest at 0.08 s times `length`.
- No setting changes the random numbers that choose a take's pitches and times,
  or their order. `hiss` draws only when it starts inside the sound, so every
  start scales with `length`.
- The drum seed picks the noise in the drum. 11 is the seed the noise has
  today. Every drum has some noise, but in the kick and the toms it is only the
  knock at the start, so two seeds of those differ little. The doc comment says
  so.
- `Maker` is shared with the notes. It takes the seed and the tuning as
  constructor parameters, and every other caller passes 11 and no tuning.
- Nothing fails, and every index stays guarded: the modules compile with
  `--deny-panics` as today.
- `parts.ts` promises that only a constructor allocates. `Tuning` keeps that.

### One thing that does not keep working

A call written today compiles unchanged. Any of the seven functions used as a
value does not: a function argument must have exactly its parameter's type, and
a new parameter changes the type, default or not. Passing `bulletCrack` where
`(rate: i32, seed: i32) => f32[]` is wanted becomes
`(rate: i32, seed: i32): f32[] => bulletCrack(rate, seed)`. Nothing in this
repository does this. The commit body says it.

### Acceptance criteria

1. Every call of the seven functions written as today compiles unchanged and
   gives the same samples as before the change, held by checksums taken on the
   base commit for every kind and every drum.
2. On each of the seven functions, `pitch` changes the pitch, `length`
   multiplies the number of samples, and `loudness` gives a peak of today's
   times the factor, or 0.949999 when that is less. Each has a test that fails
   when that setting is ignored. The tests include the closed hat, a factor
   below 1 everywhere, and a factor above 1 on a quiet sound and on a capped one.
3. `drumHit` with two different seeds gives two different sounds for each of
   the nine drums, and the same seed gives the same one.
4. A setting out of range or not a number gives a finished sound with no sample
   above 0.95, and the
   modules compile with `--deny-panics` in both number modes.
5. `noteSound`, `Instrument`, `drumKit`, `gunShot` and `WorldGun` give the same
   samples as before, held by the same kind of checksum.
6. The guide page shows a tuned gun sound and a tuned drum with a seed, in a
   program the guide test runs, and the reference lists `Tuning`.
7. The instruction counts of the sound benches do not rise, or each rise is
   recorded with its reason.
