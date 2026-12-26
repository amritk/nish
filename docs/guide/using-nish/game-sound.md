# Making sounds for a game

`nish/sound/parts` has the parts that every sound is made of: tones, noise,
envelopes, filters, struck objects, plucked strings and echoes. You join a few
of them to make a gunshot, a bell or the wind, so a game needs no sound files.

| You need | Reach for |
| --- | --- |
| a tone at a pitch | `Sine`, `Wave` (saw, square, triangle), `Fm` |
| hiss, wind, rain, a rumble, crackle | `Noise` |
| a loudness that rises or falls | `Adsr`, `Decay`, `Blast`, and `multiplyInto` to apply it |
| a duller, thinner or boomier sound | `Filter` |
| something hit: metal, wood, glass | `Modes` |
| a string | `Pluck` |
| an echo | `Delay` |
| a sound at another speed | `resample` |
| several sounds as one | `mixInto`, `fade`, `softClip`, `normalise` |

Every part is listed, with its parameters and their ranges, in the
[`nish/sound/parts` reference](../../reference/sound/parts.md).

## Blocks of samples

A sound is a list of samples, numbers from -1 to 1, and a sample rate that says
how many of them go by in a second. 48000 is a good rate for a game. Every part
works on a **block**: an `f32[]` that your program makes once and uses again
and again. 128 samples is a good size, but any size works.

The parts are of two kinds. A **source** writes over the whole block: a tone, a
noise, a struck bell. An envelope is a source too: it writes a curve, and
`multiplyInto` puts that curve on a sound. A **treatment** changes the block
that is already there: a filter, an echo, a fade.

Making a part sets aside its memory. After that, no part allocates, so you can
make your parts at start-up and call them for as long as the game runs.

## A bell, from start to finish

A struck bell is two things at once: the short tap of the hammer, and the metal
ringing on. The tap is noise that dies away in a hundredth of a second. The ring
is a handful of pitches, which `Modes` holds together, each with the seconds it
takes to fade. An echo puts the bell in a room.

<!-- nish:ok -->
```ts
import { Decay, Delay, Filter, mixInto, Modes, multiplyInto, Noise, normalise } from "nish/sound/parts"

const RATE: i32 = 48000

/** Two seconds of one bell. */
const makeBell = (): f32[] => {
  // The pitches of the metal, the seconds each takes to fade, and its loudness.
  const metal = new Modes(RATE, [440.0, 882.0, 1190.0, 1764.0, 2640.0], [2.0, 1.4, 1.1, 0.7, 0.4], [1.0, 0.6, 0.5, 0.3, 0.2])
  // The hammer: noise that is gone in a hundredth of a second, with the low part taken out.
  const hiss = new Noise(RATE, 1)
  const thin = new Filter(RATE)
  thin.highPass(2000.0, 0.7)
  const tap = new Decay(RATE, 0.01)
  // The room: the bell again, 0.09 seconds later, and again after that, fainter each time.
  const room = new Delay(4800)

  metal.strike(0.5)
  tap.strike(0.4)

  const block = new Array<f32>(128)
  const curve = new Array<f32>(128)
  const echo = new Array<f32>(128)
  const sound: f32[] = []
  while (sound.length < 96000) {
    hiss.white(block)
    thin.run(block)
    tap.fill(curve)
    multiplyInto(block, curve)

    metal.fill(curve)
    mixInto(block, curve, 1.0, 1.0)

    // The delay gives back only the echo, so keep the bell and add the echo to it.
    echo.fill(0.0)
    mixInto(echo, block, 1.0, 1.0)
    room.run(echo, 4320.0, 0.4)
    mixInto(block, echo, 0.3, 0.3)

    for (const sample of block) {
      sound.push(sample)
    }
  }
  // The loudest sample becomes 0.9, whatever the parts added up to.
  normalise(sound, 0.9)
  return sound
}

export const main = (): i32 => {
  const bell = makeBell()
  let loudest: f32 = 0.0
  for (const sample of bell) {
    loudest = Math.max(loudest, Math.abs(sample))
  }
  console.log(`${bell.length} samples, the loudest at ${Math.round(toF64(loudest) * 100.0)} percent`)
  return 0
}
```

```
96000 samples, the loudest at 90 percent
```

To hear it, give it to [`nish/gfx/audio`](gfx-games.md#sound) once, at start-up.
`gfxAddSound` takes `f64` samples, so copy it across first:

```ts
import { gfxAddSound, gfxPlaySound } from "nish/gfx/audio"

const samples: f64[] = []
for (const sample of makeBell()) {
  samples.push(toF64(sample))
}
const BELL = gfxAddSound(samples, 48000)

// In the step hook, when something hits the bell:
gfxPlaySound(BELL, 0.8, 0.0)
```

A lower pitch makes a bigger bell. A shorter fade makes it wood rather than
metal, and more pitches that are close together make it a sheet of tin.

## A setting that moves

A pitch, a filter or a delay's time can change while it plays. Give the part its
new setting before the next block, and it moves there in a straight line across
that block instead of jumping. The feedback of a delay does not move: a new one
applies from the block's first sample. In a block of only a few samples there is little to
spread the change over, so a large one can still click. A drum is a sine whose
pitch falls this way:

<!-- nish:ok -->
```ts
import { Decay, multiplyInto, Sine } from "nish/sound/parts"

export const main = (): i32 => {
  const tone = new Sine(48000)
  const fall = new Decay(48000, 0.3)
  const block = new Array<f32>(128)
  const curve = new Array<f32>(128)

  fall.strike(0.8)
  let pitch: f64 = 160.0
  for (let k: i32 = 0; k < 100; k++) {
    tone.fill(block, pitch)
    fall.fill(curve)
    multiplyInto(block, curve)
    // Play or keep `block` here.
    pitch = 50.0 + (pitch - 50.0) * 0.9
  }
  console.log(`The drum ended at ${Math.round(pitch)} cycles a second`)
  return 0
}
```

```
The drum ended at 50 cycles a second
```

A smaller block follows a fast change more closely, and costs a little more.

## A setting that makes no sense

No part fails and none panics. A setting outside its range, or one that is not a
number, becomes one that works; the reference gives the range of each. A
treatment reads a sample that is not a number as silence, so one bad sample does
not stay in a filter or an echo. A program built with `--deny-panics` can call
every part.

Noise comes from the seed you give it, so the same calls make the same sound
every time. Give two sounds two seeds when they play together, or they will be
the same noise twice.

## Whole sounds, ready made

For the sounds most games need, you do not have to join the parts yourself.
`nish/sound/foley` makes footsteps, hits, scrapes and breaks, and
`nish/sound/effects` makes the short sounds a game answers with. Each call
returns one whole sound as a new `f32[]`, so call it while the game loads and
play the result later, as with the bell above.

The last number of every call is a **seed**. The same seed gives the same sound
every time. Another seed gives another sound of the same kind, as two real steps
on the same gravel are never quite alike. An effect whose `vary` you set to 0 can
sound the same with every seed.

## Footsteps

A `Footsteps` is one walker. Tell it the ground, how the feet land, the
walker's weight in kilograms and how many different steps to make. Then tell it
how far the walker moved in each frame. `moved` says when a step is due, and
`next` picks one, never the same one twice in a row:

<!-- nish:ok -->
```ts
import { Footsteps, Gait, Surface } from "nish/sound/foley"

export const main = (): i32 => {
  // Eight different steps of an 80 kg walker on gravel, made once at start-up.
  const steps = new Footsteps(48000, Surface.Gravel, Gait.Walk, 80.0, 8, 1)

  // Ten seconds of a game at 60 frames a second, walking 1.4 metres a second.
  let played: i32 = 0
  for (let frame: i32 = 0; frame < 600; frame++) {
    if (steps.moved(1.4 / 60.0)) {
      const sound = steps.next()
      if (sound.length > 0) {
        // Play `sound` here.
        played++
      }
    }
  }
  console.log(`${played} steps in ten seconds`)
  return 0
}
```

```
18 steps in ten seconds
```

Give each ground its own `Footsteps`, and use the one under the walker's feet. A
runner is `Gait.Run`, which has a longer stride, and `Gait.Crouch` is quiet with
a short one. `Gait.Jump` and `Gait.Land` are not about distance, so `moved` is
always false for them: play `next` when the jump or the landing happens.

To play a step through `nish/gfx/audio`, add each of `steps.sounds` at start-up
as the bell was added, and keep the ids in the same order. `nextIndex` then
chooses as `next` does, but says where the step is in `sounds`, which is also
where its id is:

<!-- nish:ok -->
```ts
import { gfxAddSound32, gfxPlaySound } from "nish/gfx/audio"
import { Footsteps, Gait, Surface } from "nish/sound/foley"

export const main = (): i32 => {
  // Six steps on wood, and the id of each.
  const steps = new Footsteps(48000, Surface.Wood, Gait.Walk, 80.0, 6, 1)
  const ids: i32[] = []
  for (const sound of steps.sounds) {
    ids.push(gfxAddSound32(sound, 48000))
  }

  // In the frame loop, with how far the walker moved in this frame.
  if (steps.moved(0.8)) {
    const pick = steps.nextIndex()
    if (pick >= 0 && pick < ids.length) {
      gfxPlaySound(ids[pick], 0.6, 0.0)
    }
  }
  console.log(`${ids.length} steps to choose from`)
  return 0
}
```

```
6 steps to choose from
```

`nish/gfx/audio` holds at most 64 sounds, with 1,048,576 samples between them,
about 22 seconds at 48,000 a second, and a sound once added stays. Eight walking
steps for each of the twelve grounds are 96 sounds, and fewer than half of them
fit. Add only the grounds your game walks on, or make fewer steps of each. A
sound that did not fit has the id `GFX_NO_SOUND`.

`footstep` makes a single step, if you want to choose for yourself.

## Hits, scrapes and breaks

These three take what the thing is made of, how big it is in metres, and how hard
it is hit, from 0 to 1:

<!-- nish:ok -->
```ts
import { impact, Material, scrape, shatter } from "nish/sound/foley"

const RATE: i32 = 48000

/** The loudest sample, as a percentage. */
const loudest = (sound: readonly f32[]): f64 => {
  let most: f32 = 0.0
  for (const sample of sound) {
    most = Math.max(most, Math.abs(sample))
  }
  return Math.round(toF64(most) * 100.0)
}

export const main = (): i32 => {
  const tap = impact(RATE, Material.Metal, 0.4, 0.1, 1)
  const clang = impact(RATE, Material.Metal, 0.4, 1.0, 1)
  // A wooden crate dragged for a second and a half, and a window breaking.
  const drag = scrape(RATE, Material.Wood, 0.8, 0.5, 1.5, 1)
  const smash = shatter(RATE, Material.Glass, 1.0, 0.9, 1)
  console.log(`tap ${loudest(tap)} percent, clang ${loudest(clang)} percent`)
  console.log(`drag ${drag.length} samples, smash ${loudest(smash)} percent`)
  return 0
}
```

```
tap 24 percent, clang 95 percent
drag 72000 samples, smash 80 percent
```

More force is louder and, in all but the smallest things, also brighter, as it is
when you really hit something. So make a soft hit with less force instead of
playing a hard one quietly. A
bigger thing sounds lower. In a game, make a soft, a middling and a hard hit of
each thing at start-up, and choose by the speed of the collision.

## Effects

An `Effect` starts as one of the named sounds in `Start`. Some are lifelike:
`Knife`, `Door`, `Clothing`, `Gear`, `Hit`, `Headshot` and `Explosion`. Others
belong to an arcade: `Laser`, `Jump`, `Pickup`, `PowerUp`, `HitMarker`,
`MenuMove`, `MenuSelect` and `MenuBack`. Every setting is a field that you can
change before `render` makes the sound:

<!-- nish:ok -->
```ts
import { Effect, Shape, Start } from "nish/sound/effects"

export const main = (): i32 => {
  // Four lasers, alike but not the same, so that rapid fire does not sound stuck.
  const laser = new Effect(Start.Laser)
  const shots: f32[][] = []
  for (let seed: i32 = 1; seed <= 4; seed++) {
    shots.push(laser.render(48000, seed))
  }

  // Your own pickup: a softer tone, and a tune of three notes instead of two.
  const coin = new Effect(Start.Pickup)
  coin.shape = Shape.Triangle
  coin.notes = [1.0, 1.25, 1.5]
  coin.fall = 0.5
  const found = coin.render(48000, 1)

  console.log(`${shots.length} lasers, and a pickup of ${found.length} samples`)
  return 0
}
```

```
4 lasers, and a pickup of 27167 samples
```

An effect is a tone, a hiss, something struck and something rubbed, added
together. `tone`, `hiss`, `struck` and `rubbed` say how much there is of each,
and 0 leaves it out. The tone starts at `hz` and slides to `hzTo` in `slide`
seconds. When `slide` is 0 it stays at `hz`, and `hzTo` is not used. `times` and `gap` repeat the whole of it, which is how the
door slams and then its latch follows. `vary` is how far apart two seeds are.

Every ready-made sound starts and ends in silence, so none of them clicks, and
none goes above 0.95. The [`nish/sound/foley`](../../reference/sound/foley.md)
and [`nish/sound/effects`](../../reference/sound/effects.md) references list
every ground, material and field with its range.
