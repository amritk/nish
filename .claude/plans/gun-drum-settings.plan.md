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
`docs/site/break/**`, `demos/manifest.json`.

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
| `length` | every time in the sound, and so the number of samples | 0.25 to 4 |

- A number outside its range is held to it. One that is not a number is 1.
- `handlingSeconds`, `grenadeSeconds` and `bombSeconds` keep their answers. A
  tuned sound lasts that many seconds times `length`, and the doc comments say
  so. `bulletWhiz` is loudest at 0.08 s times `length`.
- No setting changes how many random numbers a sound draws, or their order, so
  one seed is the same take under every setting.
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

A call written today compiles unchanged. The function used as a value does not:
`drums.map(drumHit)` is refused once `drumHit` has default parameters, because
a function argument must have exactly its parameter's type. It becomes
`drums.map((drum) => drumHit(drum))`. Nothing in this repository does this. The
commit body says it.

### Acceptance criteria

1. Every call of the seven functions written as today compiles unchanged and
   gives the same samples as before the change, held by checksums taken on the
   base commit for every kind and every drum.
2. On each of the seven functions, `loudness` changes the peak, `pitch` changes
   the pitch and `length` changes the number of samples, each by the factor
   given, and each has a test that fails when that setting is ignored.
3. `drumHit` with two different seeds gives two different sounds for each of
   the nine drums, and the same seed gives the same one.
4. A setting out of range or not a number gives a finished sound with no sample
   above 0.95, and the tests compile with `--deny-panics`.
5. `noteSound`, `Instrument`, `drumKit`, `gunShot` and `WorldGun` give the same
   samples as before, held by the same kind of checksum.
6. The guide page shows a tuned gun sound and a tuned drum with a seed, in a
   program the guide test runs, and the reference lists `Tuning`.
