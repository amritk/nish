---
name: WP112 — nish/sound, realistic positional game sound and music made in code
priority: 400
overview: A sound library that makes gunshots, footsteps, impacts, effects, ambience and music from code, and a 3D mixer that places every sound around the listener while it plays, on the desktop and in the browser, inside a stated performance budget. No recordings and no copied code.
issue: 3930
stages:
  - id: snd-s1-parts
    title: WP112 S1 — the parts every sound is made of
    goal: nish/sound/parts gives oscillators, noise, envelopes, filters, struck-object modes, delay and resampling over f32[], with no allocation per call and each one checked by measurement.
    verification: node tests/run.js sound_parts && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && node bench/run.mjs --instructions --check && node scripts/gen-reference.mjs --check && node examples/break-web/build.mjs --check && node tests/self/goldens.js && node tests/nish-cmp.js --no-sidecars && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead && node tests/run.js third-party-licence
    issue: 3931
    todos:
      - id: snd-s1-module
        content: Write std/sound/parts.ts and add it to src/checker/std-modules.ts and std/README.md; done when a --deny-panics caller of every export compiles with no NL9007 — see WP112 S1
        status: pending
      - id: snd-s1-tests
        content: Add tests/link/sound_parts and the shared tests/link/sound_measure.ts (peak, loudness, energy in a band, click size); done when each part has a measured pitch, slope or decay that fails when the part is changed — see WP112 S1
        status: pending
      - id: snd-s1-bench
        content: Add bench/sound-parts.ts and its rows in bench/run.mjs and bench/instructions.json; done when the counted check passes and the PR states the cost of each part a sample — see Performance
        status: pending
      - id: snd-s1-guide
        content: Start docs/guide/using-nish/game-sound.md with its route in scalar.config.json and one worked sound built from parts; done when the link check passes — see WP112 S1
        status: pending
  - id: snd-s2-stream
    title: WP112 S2 — a live stereo stream, on the desktop and in the browser
    goal: nish/gfx/stream plays blocks a game computes while it runs, without gaps, about 20 to 33 ms ahead, and nish/gfx/audio takes f32 sounds.
    verification: node tests/run.js gfx && node tests/run.js c-symbols && node tests/run.js budget && node examples/gfx/demos/build.mjs --check && node scripts/security-scope.mjs && node tests/run.js gfx_stream && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && node bench/run.mjs --instructions --check && node scripts/gen-reference.mjs --check && node examples/break-web/build.mjs --check && node tests/self/goldens.js && node tests/nish-cmp.js --no-sidecars && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead && node tests/run.js third-party-licence
    issue: 3932
    todos:
      - id: snd-s2-native
        content: Write std/gfx/stream.ts and the nishgfx_stream_* calls in runtime/gfx/nish-gfx.c over one SDL_AudioStream; done when a known ramp pushed in uneven blocks is read back whole, in order and at its own level by tests/gfx/stream-capture.c — see WP112 S2
        status: pending
      - id: snd-s2-web
        content: Write std/gfx/stream.wasm32.ts and runtime/page-gfx-stream.mjs, loaded by audioFor in runtime/page-gfx.mjs; done when a fake AudioContext test shows blocks starting sample-exactly after one another and a page without the module never fetches the file — see WP112 S2
        status: pending
      - id: snd-s2-lead
        content: Add the adaptive lead and the underrun counter on both sides; done when a test that stops pushing reads back silence, counts one underrun and sees the lead grow and stop at its limit — see WP112 S2
        status: pending
      - id: snd-s2-f32
        content: Add gfxAddSound32 to std/gfx/audio.ts; done when the f32 and f64 ways in store the same samples and refuse the same inputs — see WP112 S2
        status: pending
      - id: snd-s2-record
        content: Add the stream to docs/security/gfx.md with its index row, the page-size ceiling, the docs/wp7-runtime.md row if a budget moves, and the guide sections; done when security-scope and the page-file checks pass — see WP112 S2
        status: pending
  - id: snd-s3-mixer
    title: WP112 S3 — the 3D mixer
    goal: nish/sound/mixer plays up to 256 sounds placed in the world, moving and heard through a listener's two ears, inside the budget and with no allocation per block.
    verification: node tests/run.js sound_mixer && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && node bench/run.mjs --instructions --check && node scripts/gen-reference.mjs --check && node examples/break-web/build.mjs --check && node tests/self/goldens.js && node tests/nish-cmp.js --no-sidecars && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead && node tests/run.js third-party-licence
    issue: 3933
    todos:
      - id: snd-s3-ears
        content: Write std/sound/ears.ts, which computes the table of ear filters and delays from the published head model; done when the table passes the ear checks in the positional table — see WP112 S3
        status: pending
      - id: snd-s3-world
        content: Write std/sound/mixer.ts with the bank, listener, voices, buses, occlusion and voice limits; done when every row of the positional table marked S3 passes in tests/link/sound_mixer — see WP112 S3
        status: pending
      - id: snd-s3-live
        content: Add live voices, loops, music layers and a start frame on playAt and playNote to the mixer; done when a loop's join and a mid-block start are exact to the sample, and a layer fade reaches a note already sounding — see WP112 S3
        status: pending
      - id: snd-s3-kernel
        content: Race the ear-filter kernel in f32x4 against the plain loop and keep the winner; done when bench/sound-mixer.ts reports cost by voice count natively and on wasm with and without SIMD, and a test shows a block allocates nothing — see Performance
        status: pending
      - id: snd-s3-guide
        content: Document placing sounds, the listener, headphones and speakers in the guide; done when its snippets compile — see WP112 S3
        status: pending
  - id: snd-s4-room
    title: WP112 S4 — rooms
    goal: A sound is heard in its surroundings, with echoes from the nearest surfaces and a tail that fits the room.
    verification: node tests/run.js sound_room && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && node bench/run.mjs --instructions --check && node scripts/gen-reference.mjs --check && node examples/break-web/build.mjs --check && node tests/self/goldens.js && node tests/nish-cmp.js --no-sidecars && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead && node tests/run.js third-party-licence
    issue: 3934
    todos:
      - id: snd-s4-reverb
        content: Write std/sound/room.ts with one shared reverb and presets for open ground, street, small room, hall, tunnel and metal container; done when measured decay is within 10 percent of each preset's stated time and the tail never grows — see WP112 S4
        status: pending
      - id: snd-s4-early
        content: Add early echoes from the ground and up to five surfaces the game names, for the eight loudest voices; done when an echo arrives at the time and side its path length gives — see WP112 S4
        status: pending
      - id: snd-s4-blend
        content: Add changing rooms while sounds play and per-voice sends; done when a change over half a second makes no click and bench/sound-room.ts is inside the budget — see Performance
        status: pending
  - id: snd-s5-guns
    title: WP112 S5 — guns, grenades and the bomb
    goal: nish/sound/guns makes varied, realistic shots and places blast and crack in the world the way a real shot is heard.
    verification: node tests/run.js sound_guns && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && node bench/run.mjs --instructions --check && node scripts/gen-reference.mjs --check && node examples/break-web/build.mjs --check && node tests/self/goldens.js && node tests/nish-cmp.js --no-sidecars && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead && node tests/run.js third-party-licence
    issue: 3935
    todos:
      - id: snd-s5-shots
        content: Write std/sound/guns.ts with shots for pistol, SMG, rifle, sniper, shotgun and machine gun, each with suppressed and distant forms; done when the gun checks pass and two seeds of one gun differ — see WP112 S5
        status: pending
      - id: snd-s5-handling
        content: Add dry fire, magazine out and in, bolt, slide, pump and draw, and casings; done when each has its documented length and no click at either end — see WP112 S5
        status: pending
      - id: snd-s5-world
        content: Add shotInWorld, which plays the blast at the muzzle and the crack at the point of the bullet's path the listener hears it from, and bullet whiz and ricochet; done when the arrival times match the geometry within a millisecond — see WP112 S5
        status: pending
      - id: snd-s5-explosions
        content: Add high-explosive, flash and smoke grenades, bomb beeps, plant, defuse and blast; done when the flash's ringing and the blast's low band measure as documented — see WP112 S5
        status: pending
      - id: snd-s5-tool
        content: Add examples/sound/wav.ts, which writes any library sound to a WAV file, and bench/sound-guns.ts; done when a second of rifle renders inside the budget — see Performance
        status: pending
  - id: snd-s6-foley
    title: WP112 S6 — footsteps, impacts and effects
    goal: nish/sound/foley and nish/sound/effects make steps for every common surface, hits that follow force, and the usual game effects.
    verification: node tests/run.js sound_foley && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && node bench/run.mjs --instructions --check && node scripts/gen-reference.mjs --check && node examples/break-web/build.mjs --check && node tests/self/goldens.js && node tests/nish-cmp.js --no-sidecars && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead && node tests/run.js sound_effects && node tests/run.js third-party-licence
    issue: 3936
    todos:
      - id: snd-s6-steps
        content: Write std/sound/foley.ts with walk, run, crouch, jump and land steps on concrete, tile, wood, metal grate, metal plate, gravel, sand, grass, snow, water, carpet and glass; done when every surface pair is told apart by the test's band measurements and eight steps in a row all differ — see WP112 S6
        status: pending
      - id: snd-s6-impacts
        content: Add impacts, scrapes and breaks for wood, metal, glass, concrete, plastic, earth and body, driven by force and size; done when more force is both louder and brighter — see WP112 S6
        status: pending
      - id: snd-s6-effects
        content: Write std/sound/effects.ts with laser, explosion, jump, pickup, hit, hit marker, headshot, power-up, knife, door, clothing and gear movement, and menu sounds, by seed; done when no output passes full scale or starts or ends with a click — see WP112 S6
        status: pending
      - id: snd-s6-bench
        content: Add bench/sound-foley.ts and the guide sections; done when a step renders inside the budget — see Performance
        status: pending
  - id: snd-s7-ambience
    title: WP112 S7 — ambience that never repeats
    goal: nish/sound/ambience keeps wind, rain, water, fire, thunder and machines playing in the world at a strength the game changes as it goes.
    verification: node tests/run.js sound_ambience && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && node bench/run.mjs --instructions --check && node scripts/gen-reference.mjs --check && node examples/break-web/build.mjs --check && node tests/self/goldens.js && node tests/nish-cmp.js --no-sidecars && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead && node tests/run.js third-party-licence
    issue: 3937
    todos:
      - id: snd-s7-beds
        content: Write std/sound/ambience.ts with wind, rain, stream, fire, thunder, machine hum, ventilation and distant battle as block generators feeding live voices; done when each runs ten minutes with steady loudness and no repeat in the test's comparison — see WP112 S7
        status: pending
      - id: snd-s7-control
        content: Add strength and character controls ramped over a block; done when a jump from zero to full makes no click — see WP112 S7
        status: pending
      - id: snd-s7-bench
        content: Add bench/sound-ambience.ts and the guide section; done when eight beds are inside the budget — see Performance
        status: pending
  - id: snd-s8-music
    title: WP112 S8 — written music with layers
    goal: nish/sound/music plays songs written in code, loops them exactly and fades layers in and out as the game changes.
    verification: node tests/run.js sound_music && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && node bench/run.mjs --instructions --check && node scripts/gen-reference.mjs --check && node examples/break-web/build.mjs --check && node tests/self/goldens.js && node tests/nish-cmp.js --no-sidecars && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead && node tests/run.js third-party-licence
    issue: 3938
    todos:
      - id: snd-s8-instruments
        content: Write std/sound/instruments.ts with bass, plucked string, pad, lead, electric piano, bells and a drum kit rendered once into the bank; done when each note is within 3 cents of its pitch — see WP112 S8
        status: pending
      - id: snd-s8-sequencer
        content: Write std/sound/music.ts with the song type, the note-pattern text, tempo, swing, sections and layers; done when notes start on their exact sample for ten minutes of play and a bad pattern is refused by name and position — see WP112 S8
        status: pending
      - id: snd-s8-change
        content: Add layer fades, section changes on the next bar and stingers over the top; done when each lands on its beat with no click — see WP112 S8
        status: pending
      - id: snd-s8-bench
        content: Add bench/sound-music.ts and the guide section; done when a full song is inside the budget — see Performance
        status: pending
  - id: snd-s9-compose
    title: WP112 S9 — music that writes itself
    goal: nish/sound/compose makes endless music from a mood, a key and a seed, and follows how tense the game is.
    verification: node tests/run.js sound_compose && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && node bench/run.mjs --instructions --check && node scripts/gen-reference.mjs --check && node examples/break-web/build.mjs --check && node tests/self/goldens.js && node tests/nish-cmp.js --no-sidecars && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead && node tests/run.js third-party-licence
    issue: 3939
    todos:
      - id: snd-s9-composer
        content: Write std/sound/compose.ts, which writes the next bars as music.ts patterns from mood, key, tempo and seed; done when one seed always gives the same music and a thousand bars stay in key and range — see WP112 S9
        status: pending
      - id: snd-s9-moods
        content: Add calm, tense, action, dark, bright and victory moods and a tension control; done when more tension measurably means more notes and layers from the next bar — see WP112 S9
        status: pending
      - id: snd-s9-guide
        content: Add bench/sound-compose.ts and the guide section; done when writing a bar costs under a tenth of a millisecond — see Performance
        status: pending
  - id: snd-s10-measured
    title: WP112 S10 — ears measured from a real head
    goal: A game can choose an ear table made from the SADIE II measurements, credited, if it places sounds better than the computed one.
    verification: node tests/sound/ear-table.mjs --check && node tests/run.js sound_mixer && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && node bench/run.mjs --instructions --check && node scripts/gen-reference.mjs --check && node examples/break-web/build.mjs --check && node tests/self/goldens.js && node tests/nish-cmp.js --no-sidecars && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead && node tests/run.js third-party-licence
    issue: 3940
    todos:
      - id: snd-s10-licence
        content: Check the licence inside the SADIE II download, in its files' own metadata and on its Zenodo record, and record all three with the checksum; done when each reads Apache-2.0, or the stage closes as cancelled with the reason — see WP112 S10
        status: pending
      - id: snd-s10-table
        content: Write scripts/gen-ear-table.mjs and generate std/sound/ears-measured.ts at no more than 32 KB of samples; done when the script's --check rebuilds it byte for byte from the recorded download — see WP112 S10
        status: pending
      - id: snd-s10-credit
        content: Add the notice, licence text, THIRD_PARTY_NOTICES.md row, guide credit and origin in the PR body; done when the licensing guide's list is met and the guide page gives the notice a game must ship — see Licences and credits
        status: pending
      - id: snd-s10-choose
        content: Compare both tables on the positional checks and let a game choose the measured one, with the computed one staying the default; done when the PR shows both sets of numbers and a build that does not choose it carries none of its data — see WP112 S10
        status: pending
  - id: snd-s11-demo
    title: WP112 S11 — the sound demo in the gallery
    goal: A firing-range demo in the gallery and as a desktop window lets anyone hear every part of the library around them.
    verification: node examples/gfx/demos/build.mjs --check && node tests/run.js gfx && node tests/run.js gfx-demos && node tests/self/goldens.js && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead && node tests/run.js third-party-licence
    issue: 3941
    todos:
      - id: snd-s11-game
        content: Write examples/gfx/demos/range.ts, range-run.ts, range-game.ts and range-draw.ts; done when tests/gfx/checks/range.js runs the desktop build offscreen and finds sound on the stream — see WP112 S11
        status: pending
      - id: snd-s11-page
        content: Add web/range.ts, its gallery-list.mjs entry, tile picture and manifest; done when the gfx-demos check plays it with no script error and no underrun after the first second — see WP112 S11
        status: pending
      - id: snd-s11-cost
        content: Show mixing time, voices and underruns on screen; done when the check reads them and they are inside the budget — see Performance
        status: pending
      - id: snd-s11-guide
        content: Finish the guide page and link the demo from it and from gfx-games.md; done when every library module has a heard example — see WP112 S11
        status: pending
---

## Context

A Nish game can make a few beeps with `nish/synth` and play a finished sound through `nish/gfx/audio`. Nothing can loop, nothing can change while it plays except by starting again, there is no music, and "position" is one left/right number.

The owner asked for a sound generation library "that allows us to create things like realistic gun shots and footsteps etc for games + game music", covering what you would hear in Counter-Strike, plus effects, ambience, and both written and self-composing music. Then: "Positional is key" and "All of it must be ultra performant as well". The link given, [firing-order](https://github.com/Meenic/firing-order), shows the kind of capability wanted; it is not to be copied, and its engine sounds are not wanted.

The outcome: a game says "a rifle fired there", and the player hears which gun, from where, how far, behind what, and in what kind of place.

## Approach

```mermaid
flowchart LR
  P[nish/sound/parts] --> G[guns, foley, effects]
  P --> A[ambience]
  P --> I[instruments]
  G -->|rendered once| B[(f32 bank)]
  I -->|rendered once| B
  B --> X[nish/sound/mixer: position, ears, room]
  A -->|live blocks| X
  M[music, compose] -->|timed notes| X
  X --> S[nish/gfx/stream] --> D[desktop or browser]
  G -->|own gun, menus| O[nish/gfx/audio one-shots] --> D
```

1. **Position first.** Everything in the world goes through one mixer that works out direction, distance, travel time and muffling again every block, so a sound stays in place as the player turns.
2. **Pure Nish, one stream out.** The mixer turns numbers into samples with no device, so it gives the same output on a desktop and in a browser and can be tested exactly. Only `nish/gfx/stream` touches a device.
3. **Render once, play cheaply.** Guns, steps and instrument notes are rendered at load, with several seeds each, then only played back. Only ambience is generated live.
4. **Two ways out.** The player's own gun and menu sounds may use the existing one-shots, which start at once. World sounds use the stream, 20–33 ms ahead; a sound 10 m away takes 29 ms to arrive anyway, so the mixer takes the lead off the travel time.
5. **Pay for what you import.** Each area is its own module. A game that does not import the stream downloads and links nothing new.

### Interface, in outline

Names may change in S1–S3; the shape should not. Failures follow the house style of [std/gfx/audio.ts](../../std/gfx/audio.ts), a named "no sound" or "no voice" answer, never a panic.

```ts
const world = new SoundWorld()                          // 48 kHz stereo
const shot = world.add(gunShot(GUN_RIFLE, seed))        // f32[] into the bank
world.listen(x, y, z, fx, fy, fz, ux, uy, uz)           // the camera's own convention
const v = world.playAt(shot, x, y, z, volume, startFrame) // a voice, or SOUND_NO_VOICE
world.moveTo(v, x, y, z); world.occlude(v, 0.7)
world.playNote(note, layer, startFrame, rate, gain, pan) // music, exact start
world.fadeLayer(layer, gain, frames)                    // reaches notes already sounding
world.pushLive(v, block, frames)                        // ambience
world.mix(out, frames)                                  // pure, allocates nothing
gfxStreamPush(out, frames)                              // desktop or browser
```

### Rules for every stage

- Samples are `f32`, handled in 128-frame blocks. Gains, filters and positions are ramped across a block, so no change clicks.
- No `sin`, `exp` or `pow` per sample in a playback path; use recurrences or set-up work once a block.
- No allocation after set-up. Sizes are fixed when the world is made and refusals are counted.
- Bad input (NaN, infinite, negative, far out of range) is clamped or refused, with a test. One bad sample never reaches the output.
- Wraps in noise generators use `wrappingMul` and its siblings from `nish:unsafe`.
- Any `for` over voices is over live ones only, and no per-block work grows with bank size.

## Performance

These are **targets the stages must measure**, not results. A stage that misses its row fixes it or brings the measured number to the owner; it does not quietly raise the budget. Figures follow [.claude/evidence.md](../evidence.md).

| What | Budget | Stage |
| --- | --- | --- |
| 64 voices heard through two ears | ≤ 2 % of one 3 GHz core | S3 |
| Those 64, plus room and a full song | ≤ 3 % of a core, about 0.5 ms of a 60 Hz frame | S4, S8 |
| The same in a browser with SIMD | ≤ 5 % of a core | S3, S4 |
| The same in a browser without SIMD | measured and stated in the guide with a suggested voice limit | S3 |
| Room reverb and early echoes | ≤ 0.6 % of a core | S4 |
| Eight ambience beds, generation only | ≤ 0.8 % of a core | S7 |
| Rendering one second of gun or impact at load | ≤ 2 ms | S5, S6 |
| Composing one bar | ≤ 0.1 ms | S9 |
| Allocation per block | none | all |

Why the first row is reachable: 64 voices × 2 ears × 32 filter taps × 48,000 samples is 197 million multiply-adds a second, or 49 million four-lane steps, about 1.6 % of a 3 GHz core at one step a cycle. S3 must confirm it, including the cost of ramping the filters.

**The gate.** Each `bench/sound-*.ts` follows [bench/std-synth.ts](../../bench/std-synth.ts), prints a checksum, and has a row in [bench/instructions.json](../../bench/instructions.json), so CI fails when any part gets slower. S3 adds a wasm harness modelled on [bench/wasm-simd128.mjs](../../bench/wasm-simd128.mjs). Clock times go in the PR body and `docs/BENCHMARKS.md`.

**Size.** Each stage's PR states what its module adds to a linked program that imports it, natively and as wasm, and that a program without it is byte for byte the same. S2 is the only stage that adds runtime code: the stream calls in `runtime/gfx/nish-gfx.c`, which has no `.text` ceiling today, so its PR gives the measured growth, and the new page file, which gets a ceiling in `scripts/page-sizes.mjs`.

**What allocates.** A generator such as `gunShot` returns a new `f32[]`, so it is called at load, never while a fight is on. `mix`, `playAt`, `playNote`, `pushLive` and the stream calls allocate nothing and return numbers, never objects.

## Positional checks

This table is what "positional" means here. Each row is a check in `tests/link/sound_mixer`, `sound_room` or `sound_guns`, and must fail when its feature is taken out.

| What the player hears | Measured as | Stage |
| --- | --- | --- |
| Left and right | At 90°, the near ear leads by 0.6–0.75 ms and is at least 8 dB louder above 4 kHz; left and right mirror exactly | S3 |
| Front, behind, above, below | The same sound in each place differs by at least 3 dB in some band from 4 to 12 kHz | S3 |
| Distance | −6 dB per doubling, and highs fade faster than lows | S3 |
| Travel time | A sound 343 m away arrives one second later, less the stream's lead | S3 |
| Movement | A source passing at 30 m/s shifts pitch as Doppler says, within 1 % | S3 |
| Behind a wall | More occlusion is quieter and duller at every step | S3 |
| Turning on the spot | A steady tone through a full turn in one second has no click above −60 dB | S3 |
| Speakers | Level panning with constant power and no ear filter | S3 |
| Surroundings | Decay within 10 % of the preset; echo time and side match the geometry | S4 |
| Where a shot came from | The crack arrives before the blast by the difference the geometry gives, ±1 ms | S5 |

## Decisions

- **From the owner:** no engine sounds; Counter-Strike-like gunplay and movement is the target; action effects, ambience, footsteps and impacts are all ready-made and adjustable; music is both written and self-composing; there is a gallery demo; position and speed are requirements on every part; nothing is copied, and anything used is credited.
- **Approved:** by the owner, 2026-12-23, against main @ 809e7150800f00aac9dfbc2f45a077dd376efe30. The licensing rules were added at the owner's request just after.
- **Licences bind every stage.** A stage is not done until its PR meets **Licences and credits** below: our own MIT code, no recordings, no brands, and full credit for anything taken.
- **Names.** The library is `nish/sound/*`, beside `nish/synth`, which stays as it is. Guns are named by kind, never by a real or game brand.
- **Ears are computed first.** S3 builds its table from a published head model, so it needs no data. S10 offers a measured one that a game opts into, and nothing waits for S10.
- **Occlusion comes from the game** as a number from 0 to 1. The mixer does not know the level's walls.
- **The browser part uses scheduled buffers, not an AudioWorklet**, so there is no second script to host and it shares the current limiter, mute and master volume.
- **The mixer runs on the program's own thread.** At half a millisecond a frame, a second thread is not worth its delay.
- **Generators hand blocks to the mixer** (`pushLive`), so nothing depends on how Nish calls through an interface.

### Assumptions

- "Games" means `nish/gfx` games, on the desktop and in the browser. Framebuffer games in `std/host/game.ts` keep one-shots; the pure modules still work there.
- WP112 at priority 400, the end of the queue.
- Realism is judged twice: by the measurements here, and by the owner listening to the S11 demo and the WAV files from S5.
- A hidden browser tab pauses its animation, so sound pauses too. The guide says so.
- [WP111](wp111-realtime-3d-pages.plan.md) S5, S6 and S7 are still open and touch the page and the audio files. S2 starts by merging `main`; whichever of S2 and WP111 S6 lands second adapts. If WP111 S7's worker lands first, S2's page file passes its blocks through the same message as its plays.

## Licences and credits

The owner asked twice for this: nothing copied, anything taken credited, and "Ensure everything uses proper licenses". [.claude/licensing.md](../licensing.md) is the rule, and every stage's PR meets it before it merges.

- **The library is the repository's own MIT code.** Published ideas are written from the paper or book in our own structure, and cited in the module's comment where used. Code and data are not taken, except the S10 table.
- **If a stage does take something,** it is under a licence on the guide's allowed list (MIT, BSD, Apache-2.0, BSL-1.0, ISC, zlib or public domain) and carries all five things the guide asks for: the notice in the file, the licence text beside it, the text in the package, a row in `THIRD_PARTY_NOTICES.md`, and the origin in the PR body. Never from GPL, LGPL or AGPL code, from Stack Overflow, or from anything with no licence.
- **No recordings or samples,** in the library, tests or demo, whatever their licence. Every sound is computed.
- **Music is original.** The songs and patterns in tests, guide and demo are written for this project, never a transcription of an existing tune.
- **No brands.** No real gun maker's name, game's name or trademark in an export, a preset, the guide or the demo.
- **Pictures too.** The demo draws its own scene, and `range.jpg` is a picture of it.
- **What a game owes.** The guide has a short "Licences" section: the library's MIT licence, that we claim no rights in the sounds and music a game makes with it, and the notice a game must ship if it chooses the S10 table.
- **Checked every time.** `node tests/run.js third-party-licence` is in every stage's verification. It fails when a listed file, notice or licence text is missing. It cannot spot an unmarked copy, so the PR's origin statement below is what a reviewer reads for that.

| Used for | Source |
| --- | --- |
| Gunshot structure, crack and blast | R. C. Maher's gunshot acoustics papers; Friedlander's blast wave; Whitham's N-wave |
| Steps on loose ground | P. R. Cook, PhISM |
| Struck wood, metal and glass | K. van den Doel and D. Pai, modal synthesis |
| Effects and ambience methods | A. Farnell, *Designing Sound*; Minnaert's bubble resonance |
| Filters | R. Bristow-Johnson, Audio EQ Cookbook |
| Strings, bells, electric piano | Karplus and Strong; J. Chowning, FM |
| Reverb | M. Schroeder; J.-M. Jot |
| Head and ears | R. S. Woodworth; C. P. Brown and R. O. Duda, 1998 |
| Measured ears (S10 only, opt-in) | SADIE II, copyright 2018 University of York, Apache-2.0 |

Every PR body names the closest existing project it knows of and says function by function that nothing was ported, as [.claude/licensing.md](../licensing.md) asks. No firing-order source is opened while building. No Valve recording, name or asset is used.

## Order and shared files

| Stage | Can start | Merges after |
| --- | --- | --- |
| S1, S2 | now, side by side | none |
| S3 | after S1 | S1 |
| S6 | after S1 | S1 |
| S4, S5, S7, S8 | after S3, side by side | S3 |
| S9 | after S8 | S8 |
| S10 | after S3 | S3, S4 |
| S11 | after the rest except S10 | S2, S4–S9 |

**Shared (append-only):** `src/checker/std-modules.ts`, `std/README.md`, `scalar.config.json`, `docs/guide/using-nish/game-sound.md`, `docs/guide/using-nish/standard-library.md`, `bench/run.mjs`, `bench/instructions.json`, `docs/BENCHMARKS.md`, `bench/README.md`, `tests/suite/*.js` (the suite was split out of `tests/run.js`, which takes no new checks), `tests/gfx.js`, `tests/nish-cmp/*.js` (one new file for each change), `tests/section-reads.json` (rows refreshed by `npm run section-reads -- <key>`), `docs/guide/index.md`, `docs/README.md`, `THIRD_PARTY_NOTICES.md`, `tests/runner-costs.json`, `tests/shard-costs.json`, `scripts/old-idioms.txt`, `docs/wp48-layout-survey.txt`, `scripts/ci-scope.mjs`, `scripts/gen-reference.mjs` (a name in one `AREAS` entry, nothing else).

**Generated, never edited by hand, rebuilt by any stage:** `tests/self/goldens/checked/**`, `docs/reference/**`, `docs/site/break/**`, `examples/break-web/help.ts`, `demos/**`.

Every stage that adds a `nish/sound` module registers it in the shared lists above, adds its guide section, and reaches the module from a counted bench, so `bench/instructions-exempt.txt` needs no line for it.

## WP112 S1 — the parts every sound is made of

**Owns:** `std/sound/parts.ts`, `tests/link/sound_parts/**`, `tests/link/sound_measure.ts`, `bench/sound-parts.*`

`nish/sound/parts` holds small functions and state classes that write into a caller's `f32[]`.

- Oscillators: sine by rotation, band-limited saw, square and triangle, two-operator FM.
- Noise: white, pink, brown and sparse crackle, from a seed.
- Envelopes: attack-decay-sustain-release, exponential decay, and the Friedlander blast curve.
- Filters: low, high and band pass, shelves and peak, with ramped settings.
- Struck objects: a bank of decaying modes, in `f32x4`, given as pitch, decay and level lists.
- Delay with fractional reads, plucked string, soft clip, resampling, mix, fade and normalise.

Follow [std/synth.ts](../../std/synth.ts) for style and refusals, and [std/gfx/mat4.ts](../../std/gfx/mat4.ts) for the "none allocates" doc pattern and the length test that lets the compiler prove indexes. SIMD use follows [examples/gfx/demos/raytrace-kernel.ts](../../examples/gfx/demos/raytrace-kernel.ts); loads take `f32[]`.

Tests measure rather than compare by ear: pitch within 1 cent, noise slope within 1 dB an octave, filter corner within 0.5 dB, decay within 2 %. `sound_measure.ts` holds the measuring code every later stage imports.

## WP112 S2 — a live stereo stream, on the desktop and in the browser

**Owns:** `std/gfx/stream.ts`, `std/gfx/stream.wasm32.ts`, `std/gfx/audio.ts`, `runtime/gfx/nish-gfx.c`, `runtime/page-gfx-stream.*`, `runtime/page-gfx.*`, `runtime/page-gfx-audio.*`, `scripts/page-sizes.mjs`, `scripts/security-scope.mjs`, `package.json`, `examples/gfx/demos/build.mjs`, `examples/break-web/build.mjs`, `tests/gfx/checks/stream.js`, `tests/gfx/checks/audio.js`, `tests/gfx/checks/page-files.js`, `tests/gfx/stream*`, `tests/gfx/audio-page.mjs`, `tests/link/gfx_stream/**`, `tests/runtime-budgets.js`, `docs/wp7-runtime.md`, `docs/security/gfx.md`, `docs/security/README.md`, `docs/guide/using-nish/gfx-games.md`, `docs/guide/using-nish/browser-games.md`, `bench/instructions-exempt.txt`, `runtime/gfx/README.md`, `tests/suite/bench.js` (the `EXEMPT_LINES` constant only)

Interface: `gfxStreamNeeds()` says how many frames to make this turn, `gfxStreamPush(samples, frames)` hands them over, and `gfxStreamLead()` and `gfxStreamUnderruns()` report.

- **Desktop.** `nishgfx_stream_open`, `_push`, `_queued` and `_close` in [runtime/gfx/nish-gfx.c](../../runtime/gfx/nish-gfx.c), over one more `SDL_AudioStream` on the device `audio_open` opens; the first push opens it when no one-shot has. `audio_limit` multiplies every sample by `AUDIO_SUM` (4), so the stream's gain is set to 1/`AUDIO_SUM` as the voices' is, times the master volume and mute. `std/gfx.ts` does not change: a module that declares an `@nishgfx_` symbol already links the shim (`src/driver/run-cache.ts`).
- **Browser.** The twin writes blocks to storage named `GFX_STREAM`. `audioFor` in [runtime/page-gfx.mjs](../../runtime/page-gfx.mjs), which already loads the audio file only when the module keeps `GFX_AUDIO`, also loads `page-gfx-stream.mjs` when it keeps `GFX_STREAM`. That file copies blocks into pooled `AudioBuffer`s and starts each on the exact frame the last one ends. It is not a `PARTS` entry: parts load before the audio exists and are handed no context. The code that makes the context, master gain and limiter becomes an export of `page-gfx-audio.mjs`, used by both, so a game with a stream and no one-shot works too. `audioFor`'s answer runs both in `unlock`, `play` and `close`.
- **Lead.** Starts at 20–33 ms, grows when it runs dry, stops at 100 ms. Running dry gives silence and adds one to the counter.
- **`gfxAddSound32`** takes `readonly f32[]`, so a library sound becomes a one-shot without a copy to `f64`.
- `std/gfx/stream.ts` needs a device, so it takes a reasoned line in `bench/instructions-exempt.txt` and moves `EXEMPT_LINES` in `tests/suite/bench.js`, as `std/gfx/audio.ts` did. The page file joins the size ceilings, `PAGE` lists, exports and `ci-scope` lanes where `page-gfx-audio.mjs` already appears; grep for that name to find them all.

The dummy driver keeps nothing and the SDL build has no disk driver, so the desktop samples are read by a small harness, `tests/gfx/stream-capture.c`. It includes `nish-gfx.c`, unbinds the stream from the device and pulls the samples out with `SDL_GetAudioStreamData`. The shim gains no test hook. Level through the limit is read with the existing `nishgfx_audio_peak`.

Tests mirror [tests/gfx/checks/audio.js](../../tests/gfx/checks/audio.js) and [tests/gfx/audio-page.mjs](../../tests/gfx/audio-page.mjs). `tests/link/gfx_stream` covers the parts that need no device: clamping, refusals and the lead's arithmetic.

## WP112 S3 — the 3D mixer

**Owns:** `std/sound/ears.ts`, `std/sound/mixer.ts`, `tests/link/sound_mixer/**`, `bench/sound-mixer.*`, `bench/sound-wasm.mjs`

- **Bank.** The mixer owns its sounds in `f32`, with a size the game chooses, not the one-shot pool's 64 sounds.
- **Listener.** Position, forward and up, in `nish/gfx/mat4`'s convention: right-handed, +Y up, looking down −Z.
- **Voices.** 256 placed, 64 heard. A voice too quiet to matter only advances its position in the sound. When all 64 are busy the quietest gives way over 5 ms. Priority lets a game protect a voice.
- **Distance and motion.** Bank voices read the sound at the time it left the source, so travel time and Doppler come from one read position and need no long delay line. Live voices get neither, which the guide states.
- **Ears.** A delay per ear plus a 32-tap filter per ear, blended between the nearest directions and ramped across each block, left mirrored from right. The table is computed at start-up by `ears.ts` from the head model, about 200 directions, and is made once.
- **Occlusion** lowers level and closes a low-pass together.
- **Output mode.** Headphones use the ears; speakers use level panning only.
- **Buses.** Effects, ambience, music and interface each have a ramped volume. A bus can duck another. The music bus has 16 layers, each with its own ramped gain that reaches notes already sounding.
- **Exactness.** Both `playAt` and `playNote` take a start frame on the mixer's clock, which `shotInWorld` (S5) and the sequencer (S8) rely on. Starts can fall inside a block, and loops join with no gap or repeat. The mix ends in a soft limit that leaves quiet mixes untouched.

The kernel race: the same filter as `f32x4` and as a plain loop, on both targets, keeping one. Block size and tap count may move with the numbers so long as the positional checks still pass.

## WP112 S4 — rooms

**Owns:** `std/sound/room.ts`, `std/sound/mixer.ts`, `tests/link/sound_room/**`, `bench/sound-room.*`

One reverb shared by all voices, built as a feedback delay network of eight lines whose length and damping come from the preset. Each voice has a send that rises with distance, so far sounds are more "in the room". Changing presets crossfades.

Early echoes: the game gives the ground height and up to five wall planes. For the eight loudest voices, each plane mirrors the source and reads the bank at the longer travel time, panned by direction without an ear filter. With none given, only the ground is used. This is the cue that makes a shot in a corridor sound like one.

## WP112 S5 — guns, grenades and the bomb

**Owns:** `std/sound/guns.ts`, `tests/link/sound_guns/**`, `bench/sound-guns.*`, `examples/sound/**`

A shot is layers with separate settings: the muzzle blast, the body of the gun, the action's metal, and a tail. A settings class holds them all, the six ready-made guns are values of it, and a game can change any one. Suppressed, distant and outdoor or indoor tails are settings, not separate recordings.

| Check on every gun | Measured as |
| --- | --- |
| Hits hard | Reaches its peak within 1 ms |
| Sounds like its kind | Order of low-band energy: shotgun and sniper over rifle over SMG over pistol |
| Suppressed | At least 15 dB quieter, with the highs cut most |
| Distant | Highs fall away and the onset spreads |
| Varied | Two seeds differ in fine detail but match in loudness within 1 dB |

`shotInWorld(world, gun, muzzle, direction)` plays the blast at the muzzle. When the bullet is supersonic and the listener is inside its shock cone, it also plays the crack at the point on the path the listener hears it from. A near miss adds a whiz. Handling sounds have fixed lengths so animations can match them.

`examples/sound/wav.ts` writes any library sound to a file for listening offline. It has a run check, as the other examples do.

## WP112 S6 — footsteps, impacts and effects

**Owns:** `std/sound/foley.ts`, `std/sound/effects.ts`, `tests/link/sound_foley/**`, `tests/link/sound_effects/**`, `bench/sound-foley.*`

A step is a heel, a toe and the ground. Hard ground rings as modes, loose ground is many small random grains, and water adds bubbles. The call takes surface, gait, weight and seed. A `Footsteps` helper picks variants so the same one never plays twice running, and says when the next step is due from distance walked.

Impacts take material, size and force. Force raises level and moves energy upward, as real contacts do. Breaking glass and wood is one impact and a shower of small ones.

Effects cover both styles: realistic (knife, door, gear, hit, headshot) and arcade (laser, jump, pickup, power-up, menu). `effects.ts` is one settings class with named starting points and a seed, so "another one like that" is one number.

## WP112 S7 — ambience that never repeats

**Owns:** `std/sound/ambience.ts`, `tests/link/sound_ambience/**`, `bench/sound-ambience.*`

Each bed is a small state class that fills the next block and hands it to a live voice, so it can be a stream over there or wind all around. Wide beds use two voices with separate seeds, so they do not collapse to a point.

Strength and character (gust, drop size, crackle, load) ramp across a block. Rain is single drops near and noise far. Thunder takes a distance and rumbles longer as it grows. Distant battle schedules far, timed plays of whatever bank sounds the game gives it, so it needs nothing from S5; its test uses short bursts made from the parts.

## WP112 S8 — written music with layers

**Owns:** `std/sound/instruments.ts`, `std/sound/music.ts`, `tests/link/sound_music/**`, `bench/sound-music.*`

A song is tempo, swing, sections and tracks. A track is an instrument, a layer and patterns as text, one character group a step, such as `C3 . . E3 | G3 . . .`. Text is parsed once at load into note lists, and a bad one is refused with its name and position. This format is our own.

Instruments render a note about every four semitones, once, and play between them by rate. Rendering can be spread over frames, so a level load does not stall. Notes start through `playNote` on an exact frame, so timing does not depend on frame rate.

Layers are the mixer's 16 layer gains, set by name, such as drums in when a fight starts. Section changes wait for the next bar, and stingers play on the next beat.

## WP112 S9 — music that writes itself

**Owns:** `std/sound/compose.ts`, `tests/link/sound_compose/**`, `bench/sound-compose.*`

The composer writes one bar ahead into the same note lists `music.ts` plays. Chords walk a weighted table for the mood. Bass follows the chord, drums come from evenly spread rhythms, and a short tune is stated, varied and brought back so it sounds intended rather than random. Tension from 0 to 1 sets density, layers and register from the next bar. Same seed and same inputs, same music.

## WP112 S10 — ears measured from a real head

**Owns:** `scripts/gen-ear-table.mjs`, `std/sound/ears-measured.ts`, `std/sound/mixer.ts`, `tests/sound/ear-table.mjs`, `tests/link/sound_mixer/**`, `THIRD_PARTY_NOTICES.md`, `std/sound/LICENSE-sadie2`, `.github/workflows/release.yml` (the licence presence gates only)

The [database page](https://www.york.ac.uk/sadie-project/database.html) reads "Copyright 2018, University of York. Licensed under the Apache License, Version 2.0", which is on the repo's allowed list, and "The original dataset must be referenced whenever used in original or modified form." The stage confirms the licence in the download, its files' metadata and its Zenodo record first. If any says otherwise, the stage closes as cancelled and the computed table stays.

The table is opt-in: the mixer takes a table, and the default stays the computed one. Apache-2.0 makes no exception for a built program, so a game that chose the measured table ships its notice, and no game should owe that without choosing to. The generated file says it was changed from the original, as Apache-2.0 section 4 asks, and a `NOTICE` file in the archive is carried if there is one.

The script picks about 200 directions from one dummy head, makes each response minimum-phase, cuts it to 32 taps, evens out the overall tone, and stores the delay separately, 16 bits a sample. The download is recorded by address and checksum and is not committed. `tests/sound/ear-table.mjs --check` tests the generated table offline: size, symmetry and delay range.

Credit text: "This product includes data developed at The Audio Lab, University of York, UK (Cal Armstrong, Lewis Thresh, Gavin Kearney) as part of the SADIE Project", with DOI 10.3390/app8112029. The table is its own module, so only a game that uses it carries the data.

## WP112 S11 — the sound demo in the gallery

**Owns:** `examples/gfx/demos/range*.ts`, `examples/gfx/demos/web/range.ts`, `examples/gfx/demos/web/shots/range.jpg`, `examples/gfx/demos/gallery-list.mjs`, `examples/gfx/demos/web/index.html`, `examples/gfx/demos/web/gallery.mjs`, `examples/gfx/demos/build.mjs`, `tests/gfx/checks/range.js`, `tests/gfx-demos/**`, `docs/guide/using-nish/gfx-games.md`

A firing range you can walk around. It follows the files and harness of the arena demo ([arena.ts](../../examples/gfx/demos/arena.ts) and its `-run`, `-game` and `-draw` files).

- **Hear position.** A gun and a set of steps circle the player. Turn, and they stay put. Walls muffle them. A closed-eyes mode hides the picture.
- **Try everything.** Panels for guns, handling, steps by surface, impacts by force, effects by seed, beds by strength and rooms.
- **Music.** Layers to fade, and the composer with mood, key, seed and tension.
- **Cost.** Mixing time, voices and underruns on screen.
- Headphones or speakers is the first choice shown, since it matters most.

`tests/gfx/checks/range.js` runs the desktop build offscreen, as [tests/gfx/checks/arena.js](../../tests/gfx/checks/arena.js) does. The page is built with SIMD on.

## Acceptance

1. With headphones on in the demo, a listener can point to a hidden sound: left, right, front, behind, near and far.
2. Every row of **Positional checks** and **Performance** is met and in CI, or its measured miss was accepted by the owner.
3. Every ready-made sound takes settings and a seed, and the guide builds a new one from the parts.
4. Music loops, layers and composes for ten minutes with no gap, drift or click.
5. A game that uses none of this is the same size as before, on the desktop and in the browser.
6. Every source used is credited, nothing is copied, and every PR met **Licences and credits**.

## Out of scope

- Engine and vehicle sounds, voice lines, and speech.
- Playing or decoding recorded files, and MIDI import.
- Streaming for framebuffer games in `std/host/game.ts`.
- Working out walls and occlusion from level geometry.
- Mixing on another thread, surround speaker layouts, and head tracking.

## Tests

- `tests/link/sound_*` programs print measurements rounded to a stated tolerance, natively, following [tests/link/gfx_mat4](../../tests/link/gfx_mat4) and `tests/link/std_synth`. One `_wasm` twin for the mixer, like `gfx_mat4_wasm`, shows both targets agree.
- Each claimed feature is run once with the feature removed, to show its check fails. The PR says so.
- `tests/gfx/checks/stream.js` covers the device side offscreen, and the fake-context page test the browser side.
- `tests/gfx-demos/check.mjs` plays the demo in a real browser.

## Verification

Each stage runs the command in its `verification` line. For the whole library, once S11 is in:

```bash
node tests/run.js sound_
node tests/run.js gfx
node bench/run.mjs --instructions --check
node bench/sound-wasm.mjs
node examples/gfx/demos/build.mjs --check && node tests/run.js gfx-demos
npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
```

Then listen: open the range demo in a browser and as a desktop window, with headphones, and go through **Acceptance** 1 to 4 by ear.
