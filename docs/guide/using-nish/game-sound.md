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
