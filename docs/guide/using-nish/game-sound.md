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
`nish/sound/effects` makes the short sounds a game answers with.
[`nish/sound/guns`](#guns-grenades-and-a-bomb) makes gunfire and explosions. Each
call that makes a sound returns the whole of it as a new `f32[]`, so call it while
the game loads and play the result later, as with the bell above.

The last number of each of those calls is a **seed**. The same seed gives the same
sound every time. Another seed is there to give another sound of the same kind, as
two real steps on the same gravel are never quite alike. Some sounds can be the
same with every seed: plain tones, such as the beep of the bomb, and an effect
whose `vary` you set to 0.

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
steps for each of the twelve grounds are 96 sounds, and they do not all fit. Add
only the grounds your game walks on, or make fewer steps of each. A sound that
did not fit has the id `GFX_NO_SOUND`.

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

## Sounds in a place

`nish/sound/mixer` plays your sounds in a 3D world. Each sound has a place, and
the listener hears where it is: to the left, behind, above or far away. A
`SoundWorld` holds everything. Make one at start-up, give it your sounds, and
then tell it three things as the game runs: where the listener is, what starts
to play, and what has moved.

Distances are in metres. `x` goes right, `y` goes up and `z` goes back, so a
listener who looks straight ahead looks along `0, 0, -1`. These are the
directions `nish/gfx/mat4` uses, so a camera's place and direction can be
passed as they are.

This program puts a bee two metres to the right, and measures what each ear
gets:

<!-- nish:ok -->
```ts
import { SOUND_NOW, SoundWorld } from "nish/sound/mixer"
import { Noise } from "nish/sound/parts"

const BLOCK: i32 = 128

/** Mix a fifth of a second, and say how loud each ear was. */
const hear = (world: SoundWorld, out: Float32Array): void => {
  let left: f64 = 0.0
  let right: f64 = 0.0
  for (let k: i32 = 0; k < 75; k++) {
    world.mix(out, BLOCK)
    for (let i: i32 = 0; i < toI32(out.length) - 1; i += 2) {
      left += toF64(Math.abs(out[i]))
      right += toF64(Math.abs(out[i + 1]))
    }
  }
  console.log(left > right * 1.2 ? "louder on the left" : right > left * 1.2 ? "louder on the right" : "the same on both sides")
}

export const main = (): i32 => {
  const world = new SoundWorld()
  // A second of noise, which repeats until it is stopped.
  const buzz = new Array<f32>(48000)
  new Noise(48000, 1).pink(buzz)
  const BUZZ = world.addLoop(buzz, 0)

  // The listener's place, the way they look, and the way that is up for them.
  world.listen(0.0, 1.7, 0.0, 0.0, 0.0, -1.0, 0.0, 1.0, 0.0)
  const bee = world.playAt(BUZZ, 2.0, 1.7, 0.0, 0.5, SOUND_NOW)

  const out = new Float32Array(256) // left, right, left, right, ...
  hear(world, out)
  // The listener turns to face the bee, and half a second goes by.
  world.listen(0.0, 1.7, 0.0, 1.0, 0.0, 0.0, 0.0, 1.0, 0.0)
  for (let k: i32 = 0; k < 188; k++) {
    world.mix(out, BLOCK)
  }
  hear(world, out)
  // The bee flies round to the left, and half a second goes by.
  world.moveTo(bee, 0.0, 1.7, -2.0)
  for (let k: i32 = 0; k < 188; k++) {
    world.mix(out, BLOCK)
  }
  hear(world, out)
  return 0
}
```

```
louder on the right
the same on both sides
louder on the left
```

`playAt` answers a **voice**, a number that stands for this one playing of the
sound. Keep it if the sound will move, change or stop. A voice that has ended is
safe to use: `moveTo`, `stop` and the rest do nothing with it, and
`world.playing(voice)` is false.

The volume is the loudness one metre away. It halves each time the distance
doubles, and high sounds fade a little sooner than low ones. Closer than one
metre is no louder.

Every call is listed in the
[`nish/sound/mixer` reference](../../reference/sound/mixer.md).

### Hear it

In a game, mix what [`nish/gfx/stream`](gfx-games.md#sound-made-while-the-game-runs)
asks for in each step, and push it. Keep the world and the buffer in an object:
`mix` writes to the buffer, and a constant of the module cannot be passed to
something that writes to it.

<!-- nish:ok -->
```ts
import { gfxStreamLead, gfxStreamNeeds, gfxStreamPush } from "nish/gfx/stream"
import { SoundWorld } from "nish/sound/mixer"

/** The sound of the game: one for the whole of it. */
class GameSound {
  readonly world: SoundWorld
  readonly out: Float32Array

  constructor() {
    this.world = new SoundWorld()
    this.out = new Float32Array(16384) // 2 * GFX_STREAM_QUEUE_MAX
  }

  /** Call it in the step hook, after every listen, playAt and moveTo of the step. */
  play(): void {
    const frames = gfxStreamNeeds()
    if (frames > 0) {
      this.world.setLead(toF64(gfxStreamLead()))
      this.world.mix(this.out, frames)
      gfxStreamPush(this.out, frames)
    }
  }
}

export const main = (): i32 => {
  const sound = new GameSound() // before runApp
  sound.play() // in each step
  return 0
}
```

Both work at 48,000 frames a second. Making the world sets aside its memory: 60
seconds of sounds in all, or the number of samples you pass to `SoundWorld`.
`add` copies a sound in, and each takes 12 samples more than it has. After that, playing, moving and mixing allocate
nothing.

### Distance and speed

Sound takes about 3 milliseconds to cross a metre, so a gun 343 metres away is
heard a second after its flash. The mixer does this for you. It also takes off
the time the stream keeps in hand, which `setLead` tells it, so a near sound is
not late twice.

A voice that comes closer sounds higher, and one that goes away sounds lower,
as a passing car does. This is the Doppler effect. It comes from `moveTo` and
`listen`, so call them once a step for whatever moves. A move at half the speed
of sound or more is taken for a jump, as when a player is put somewhere else,
and does not bend the pitch.

Call `occlude(voice, amount)` when something is in the way. Your game knows its
walls, so it picks the amount: 0 for a clear path, 1 for a closed door. The
voice gets quieter and duller together.

### Headphones and speakers

A world starts out made for headphones. Each ear hears a sound at its own
moment and with its own tone, which is how a listener tells front from back and
above from below. The ears are worked out from the shape of an average head, so
some people will place a sound more easily than others.

Through speakers that does not work, because both ears hear both speakers. Call
`world.headphones(false)` and the mixer only shares each sound out between left
and right. Nothing can tell your game what the player wears, so put the choice in
your settings menu.

### Ears measured from a dummy head

`nish/sound/ears-measured` holds the same kind of table as the mixer's ears, but
measured: from microphones in the ears of a dummy head at the University of York.
A `SoundWorld` uses the ears it works out unless you give it others when you make
it:

<!-- nish:ok -->
```ts
import { Ears } from "nish/sound/ears"
import { measuredDelays, measuredTaps } from "nish/sound/ears-measured"
import { SoundWorld } from "nish/sound/mixer"

export const main = (): i32 => {
  const ears = new Ears(measuredTaps(), measuredDelays())
  const world = new SoundWorld(2880000, ears) // room for a minute of sounds
  const out = new Float32Array(256)
  world.mix(out, 128)
  console.log(`${ears.given}`)
  return 0
}
```

```
true
```

`ears.given` is `false` when a table has the wrong size, and the ears are then the
ones a world works out for itself. A world keeps the ears it was made with.

The table is not an exact copy of that head. Its filters are cut short, so between
500 and 1000 Hz they are typically 2 dB from what was measured, and 10 dB in the
worst direction.

A program that imports it must ship a notice: see [Licences](#licences). One that
does not import it has none of the data in it.

### Rooms and echoes

`world.setRoom(Room.Hall)` puts the whole world in a hall: every sound leaves a
tail, and far sounds more of one than near ones. A world starts in `Room.None`,
which has neither tails nor echoes. This is how long each tail takes to die away
by 60 decibels, which is a thousandth of where it started:

| `Room` | seconds | what it is |
| --- | ---: | --- |
| `OpenGround` | 0.8 | a field, with a very faint tail |
| `Street` | 1.4 | between buildings |
| `SmallRoom` | 0.4 | a furnished room |
| `Hall` | 2.4 | a large hall with hard walls |
| `Tunnel` | 3.2 | a long tunnel of concrete |
| `Container` | 1.0 | a shipping container, bright and ringing |

A room changes over half a second, or as long as you say, so the player can walk
out of a tunnel while a shot still rings in it. What was already in the air then
dies away as the new room has it: quickly in the open, and within the change
itself when you go to `Room.None`.

The first **echo** tells a listener how near the walls are. In a room, up to
eight sounds with a place each give one off the ground, which `setGround` puts
at a height. At most two echoes change hands in a block, and a sound already
playing takes one only from a sound it is a quarter louder than. So a sound that
starts while eight others have an echo may go without, and so may one that grows
louder later.

Name up to five walls with `setWall`, by a place on the wall and the way it
faces, and they give one off each wall as well. Your
game knows its walls, so keep naming the nearest ones as the player goes about:

<!-- nish:ok -->
```ts
import { SOUND_NOW, SoundWorld } from "nish/sound/mixer"
import { Room } from "nish/sound/room"

/** The loudest sample of the next `blocks` blocks, in thousandths. */
const loudest = (world: SoundWorld, out: Float32Array, blocks: i32): f64 => {
  let peak: f64 = 0.0
  for (let k: i32 = 0; k < blocks; k++) {
    world.mix(out, 128)
    for (const sample of out) {
      peak = Math.max(peak, toF64(Math.abs(sample)))
    }
  }
  return Math.round(peak * 1000.0)
}

/** Fire one shot in a room, and say what is heard a fifth of a second after it. */
const shoot = (name: string, room: Room): void => {
  const world = new SoundWorld()
  const click: f32[] = [0.9, -0.9, 0.6, -0.6, 0.3, -0.3]
  const SHOT = world.add(click)
  world.setRoom(room, 0.0)
  world.setGround(-1.7) // the ears are 1.7 metres up
  world.setWall(0, 6.0, 0.0, 0.0, -1.0, 0.0, 0.0) // a wall 6 metres to the right
  world.playAt(SHOT, 0.0, 0.0, -3.0, 1.0, SOUND_NOW)
  const out = new Float32Array(256)
  loudest(world, out, 75)
  console.log(`${name}: ${loudest(world, out, 75) > 0.0 ? "it still rings" : "silence"}`)
}

export const main = (): i32 => {
  shoot("nowhere", Room.None)
  shoot("in a tunnel", Room.Tunnel)
  return 0
}
```

```
nowhere: silence
in a tunnel: it still rings
```

A surface gives no echo of a sound when it is between it and the listener, or
when either of them is right on it, so put the ears and a footstep a little
above the ground. Nor does one so far off that its echo would come more than a
third of a second after the sound, which is some 114 metres further to go. A
wall has no edges, so clear one with `clearWall` when the player has gone past
its end.

Notes and music are not in the room. `setSend(voice, 0.3)` puts one there, and
for a sound with a place it says how much more or less of it the room hears.

### When there are too many sounds

A world plays up to 256 voices, and up to 64 of them are heard. When more could
be, the quietest give way, over 5 milliseconds. A voice that is not heard keeps
its place in its sound, so it comes in where it should be. One that has not been
heard yet has to be louder than one that is. One that was heard and is not now
has to be half as loud again, so that two sounds do not take turns.

While all 64 are busy, eight louder sounds can start at the same moment and be
heard at once. The ones after those wait for others to give way, about 5
milliseconds for each eight. A sound that waits still starts from its beginning,
so a shot keeps its crack. A loop fades in where it would have been.

When a voice matters more than its loudness says, as a line of speech does, call
`setPriority(voice, 1)`: it goes ahead of every voice with a lower number.

A play that cannot be is answered with `SOUND_NO_VOICE`, and `world.refused()`
counts them. No call panics. A place that is not a number is refused, and a
volume or a sample that makes no sense becomes one that does, so one bad number
never reaches the player's ears.

### Buses, music and layers

Every voice belongs to one of four **buses**: `SOUND_EFFECTS` (where `playAt`
puts it), `SOUND_AMBIENCE`, `SOUND_MUSIC` and `SOUND_INTERFACE`. `setBus` moves a
voice, and `fadeBus` brings a whole bus to a volume, which is all a settings
menu needs. `duck` turns one bus down while another is loud.

Music has no place. `playNote` plays a sound at a pitch, in one of 16
**layers**, and on an exact frame while fewer than 64 voices are heard and
no more than eight others are dying away. `fadeLayer` brings a layer in or out,
and the notes that sound already go with it. This program starts two notes
together and then takes the drums away:

<!-- nish:ok -->
```ts
import { SOUND_EFFECTS, SOUND_INTERFACE, SOUND_MUSIC, SOUND_NO_LAYER, SOUND_NOW, SoundWorld } from "nish/sound/mixer"
import { Sine } from "nish/sound/parts"

const DRUMS: i32 = 0
const STRINGS: i32 = 1

/** The loudest sample of the next `blocks` blocks, in hundredths. */
const loudest = (world: SoundWorld, out: Float32Array, blocks: i32): f64 => {
  let peak: f64 = 0.0
  for (let k: i32 = 0; k < blocks; k++) {
    world.mix(out, 128)
    for (const sample of out) {
      peak = Math.max(peak, toF64(Math.abs(sample)))
    }
  }
  return Math.round(peak * 100.0)
}

export const main = (): i32 => {
  const world = new SoundWorld()
  const wave = new Array<f32>(48000)
  new Sine(48000).fill(wave, 220.0)
  const NOTE = world.addLoop(wave, 0)

  // Music goes down by a half while the effects are loud.
  world.duck(SOUND_MUSIC, SOUND_EFFECTS, 0.5)

  // Both start on the same frame, a tenth of a second from now. The second is
  // an octave up, because it is played twice as fast.
  const start = world.now() + 4800.0
  world.playNote(NOTE, DRUMS, start, 1.0, 0.5, 0.0)
  world.playNote(NOTE, STRINGS, start, 2.0, 0.25, 0.0)

  // A click for a menu is a note in no layer, on the interface bus.
  const click = world.playNote(NOTE, SOUND_NO_LAYER, SOUND_NOW, 4.0, 0.1, 0.0)
  world.setBus(click, SOUND_INTERFACE)
  world.stop(click)

  const out = new Float32Array(256)
  console.log(`before the notes: ${loudest(world, out, 37) > 10.0 ? "loud" : "quiet"}`)
  console.log(`both layers: ${loudest(world, out, 200)}`)
  world.fadeLayer(DRUMS, 0.0, 9600.0)
  loudest(world, out, 80)
  console.log(`the strings alone: ${loudest(world, out, 100)}`)
  return 0
}
```

```
before the notes: quiet
both layers: 46
the strings alone: 18
```

When everything together would be too loud, the mixer bends the peaks so that no
sample passes 1. A mix that stays under 0.8 is not changed at all.

### Sound you make as you go

An engine or the wind is made block by block, not played from the bank.
`playLive` starts a voice at a place that plays what you push to it:

<!-- nish:ok -->
```ts
import { SOUND_NO_VOICE, SoundWorld } from "nish/sound/mixer"
import { Noise } from "nish/sound/parts"

const BLOCK: i32 = 128

export const main = (): i32 => {
  const world = new SoundWorld()
  const gusts = new Noise(48000, 1)
  const block = new Array<f32>(BLOCK)
  const out = new Float32Array(256) // left, right, left, right, ...

  const wind = world.playLive(0.0, 10.0, -30.0, 1.0)
  if (wind === SOUND_NO_VOICE) {
    return 1
  }
  for (let k: i32 = 0; k < 100; k++) {
    gusts.pink(block) // make the next samples
    world.pushLive(wind, block, BLOCK) // hand them over
    world.mix(out, BLOCK) // and mix as many
  }
  console.log(`the wind blows: ${world.playing(wind)}`)
  return 0
}
```

```
the wind blows: true
```

There can be 16 live voices, and each holds up to 4,096 samples. One that runs
out is silent until you push more. A live voice has a place, but it is heard at
once however far away it is, and its pitch does not bend as it moves.

### What it costs

Voices that are heard cost the most, and voices that move cost more than ones
that stand still. This is the part of one core that a mix took on a server
processor running near 2.9 GHz, with every voice moving:

| voices heard | a program | a page with SIMD | a page without |
| --- | ---: | ---: | ---: |
| 16 | 0.5 % | 0.8 % | 2.4 % |
| 32 | 1.0 % | 1.6 % | 4.7 % |
| 64 | 1.9 % | 3.1 % | 9.3 % |
| 64 of 256 placed | 2.1 % | 3.4 % | 9.5 % |
| 64, on speakers | 0.7 % | 1.0 % | 2.2 % |

A room with five walls named adds about 0.4 % of a core to a program and 0.6 % to
a page with SIMD, with 64 sounds playing.

The modules for the pages were linked by `scripts/build.sh` with `--opt speed`.
A page's module is linked without SIMD unless you ask for it with
`--cpu simd128`, as [a game that draws a lot](gfx-games.md#in-a-browser)
does. If your page must run without SIMD, keep to about 32 voices with a place,
or use the speakers.

## Guns, grenades and a bomb

`nish/sound/guns` makes gunfire and what goes with it. `GunSound` starts as one
of six guns: `Pistol`, `Smg`, `Rifle`, `Sniper`, `Shotgun` or `MachineGun`. Every
setting is a field that you can change. Set `suppressed` for a gun with a
suppressor, `indoors` for one fired in a room, and `distance` for one far away.
`gunShot` then makes the shot, and another seed makes another shot of the same
gun:

<!-- nish:ok -->
```ts
import {
  Bomb,
  bomb,
  bombBeepGap,
  Grenade,
  grenade,
  Gun,
  GunSound,
  gunHandling,
  gunShot,
  Handling,
  handlingSeconds
} from "nish/sound/guns"

const RATE: i32 = 48000

export const main = (): i32 => {
  const sound = new GunSound(Gun.Rifle)
  const open = gunShot(RATE, sound, 1)
  sound.suppressed = true
  const quiet = gunShot(RATE, sound, 1)
  console.log(`a shot of ${open.length} samples, and ${quiet.length} suppressed`)

  // A sound for a hand to match: the animation knows how long it is.
  const reload = gunHandling(RATE, Handling.MagazineIn, 1)
  console.log(`a magazine goes in: ${reload.length} samples, ${handlingSeconds(Handling.MagazineIn)} s`)

  // A flash grenade is a bang, and a ringing for whoever was near it.
  const bang = grenade(RATE, Grenade.Flash, 1)
  const ringing = grenade(RATE, Grenade.Ringing, 1)
  console.log(`a flash: ${bang.length} samples, and ${ringing.length} of ringing`)

  // The bomb beeps faster as its 40 seconds run out.
  const beep = bomb(RATE, Bomb.Beep, 1)
  console.log(`a beep of ${beep.length} samples`)
  console.log(`the next is after ${bombBeepGap(40.0, 40.0)} s, and near the end ${bombBeepGap(0.0, 40.0)} s`)
  return 0
}
```

```
a shot of 60480 samples, and 60480 suppressed
a magazine goes in: 19200 samples, 0.4 s
a flash: 72000 samples, and 240000 of ringing
a beep of 5760 samples
the next is after 1 s, and near the end 0.1 s
```

`Handling` has the sounds of the hands: dry fire, a magazine out and in, a bolt,
a slide, a pump, a draw, and the empty cases that fall. `Grenade` has high
explosive, a flash and smoke, and `Bomb` has the beep, planting, defusing and the
blast. `bulletCrack`, `bulletWhiz` and `ricochet` make the sounds of a bullet.
All of them start and end in silence, and none goes above 0.95.

### Tune a sound

`gunHandling`, `grenade`, `bomb`, `bulletCrack`, `bulletWhiz`, `ricochet` and
`drumHit` take a `Tuning` as their last argument. It has three numbers, and each
multiplies what the sound has already, so 1 changes nothing:

| Field | What it multiplies | Held to |
| --- | --- | --- |
| `loudness` | the peak, which stays below 0.95 | 0 to 4 |
| `pitch` | every pitch in the sound | 0.25 to 4 |
| `length` | how long the sound is, and when each part of it starts | 0.25 to 4 |

The push of an explosion and the crack of a bullet follow `pitch` and not
`length`, because how long they last is their pitch.

`drumHit` also takes a seed before the tuning, and another seed is another take
of the same drum:

<!-- nish:ok -->
```ts
import { Handling, gunHandling } from "nish/sound/guns"
import { Drum, drumHit } from "nish/sound/instruments"
import { Tuning } from "nish/sound/parts"

const RATE: i32 = 48000

export const main = (): i32 => {
  // A magazine for a bigger gun: lower, slower and quieter.
  const heavy = new Tuning()
  heavy.pitch = 0.7
  heavy.length = 1.5
  heavy.loudness = 0.8
  const plain = gunHandling(RATE, Handling.MagazineIn, 1)
  const big = gunHandling(RATE, Handling.MagazineIn, 1, heavy)
  console.log(`a magazine of ${plain.length} samples, and ${big.length} when it is tuned`)

  // A short, high snare, and a second take of it.
  const tight = new Tuning()
  tight.pitch = 1.3
  tight.length = 0.5
  const first = drumHit(Drum.Snare, 1, tight)
  const second = drumHit(Drum.Snare, 2, tight)
  console.log(`a snare of ${drumHit(Drum.Snare).length} samples, and two takes of ${first.length} and ${second.length}`)
  return 0
}
```

```
a magazine of 19200 samples, and 28800 when it is tuned
a snare of 15360 samples, and two takes of 7680 and 7680
```

`handlingSeconds`, `grenadeSeconds` and `bombSeconds` answer for a sound without
a tuning, so multiply by your `length`. An explosion is at the highest peak
already, so a `loudness` above 1 does not raise it. Each sound is made when you
call the function, so make your tuned sounds while the game loads.

`gunShot` has a `GunSound` instead, and the instruments have no tuning. If you
pass one of these functions as a value, wrap it in an arrow with the arguments
you need: `(rate: i32, seed: i32): f32[] => bulletCrack(rate, seed)`.

### A shot in the world

A fast bullet makes two bangs. It flies faster than sound and drags a crack
along with it, so someone far down its path hears the crack first. The blast of
the gun comes after, from where the gun is. The time between the two depends on
how far away the gun is and how near to them the bullet passes.

`shotInWorld` plays both in a [`SoundWorld`](#sounds-in-a-place), at the right
times and places. Tell it where the gun is, which way it points, how far the
bullet flies before it hits something, and where the listener is. A `WorldGun`
is a gun made ready for one world: four takes of its shot, so that a burst does
not sound stuck, and its crack and whiz. Make it at start-up. This program puts
a sniper 300 metres away and prints when each bang is heard:

<!-- nish:ok -->
```ts
import { Gun, GunSound, shotInWorld, WorldGun } from "nish/sound/guns"
import { SoundWorld } from "nish/sound/mixer"

export const main = (): i32 => {
  const world = new SoundWorld()
  // At start-up: how the gun sounds, and then four takes of it in the world.
  const sound = new GunSound(Gun.Sniper)
  sound.tail = 0.4
  const sniper = new WorldGun(world, sound, 1)

  // The listener stands 300 metres off, and the shot goes past 10 metres to one side.
  world.listen(0.0, 1.7, 0.0, 0.0, 0.0, -1.0, 0.0, 1.0, 0.0)
  // From (10, 1.7, -300), flying towards +z for 600 metres.
  shotInWorld(world, sniper, 10.0, 1.7, -300.0, 0.0, 0.0, 1.0, 600.0, 0.0, 1.7, 0.0, 0.0)

  // Listen for a second and a half, and say when each bang begins.
  const out = new Float32Array(256) // left, right, left, right, ...
  let heard: f64 = -1.0
  for (let k: i32 = 0; k < 560; k++) {
    world.mix(out, 128)
    let peak: f32 = 0.0
    for (const sample of out) {
      peak = Math.max(peak, Math.abs(sample))
    }
    if (peak > 0.02) {
      const seconds = (toF64(k) * 128.0) / 48000.0
      // A new bang, and not more of the last one.
      if (seconds > heard + 0.2) {
        console.log(`a bang after ${Math.round(seconds * 100.0)} hundredths of a second`)
      }
      heard = seconds
    }
  }
  return 0
}
```

```
a bang after 35 hundredths of a second
a bang after 85 hundredths of a second
```

A bullet that passes within 5 metres of the listener is also heard to whiz, unless
it takes more than 10 seconds to get there. A bullet slower than sound, such as
the pistol's, has no crack. To change that, set `bulletSpeed` in the `GunSound`
before you make the `WorldGun`.

The bullet is taken to fly straight and at one speed. Whenever you give the world
a lead with `setLead`, give the same number to the gun's `lead`. Without it, the
crack of a bullet that passes near can come at the wrong time. `shotInWorld` does
not know your walls. When something is in the way, call `occlude` with the voice
it returns, which is the blast's.

To listen to any sound in the library, build
[`examples/sound/wav.ts`](https://github.com/amritk/nish/blob/main/examples/sound/wav.ts)
and run it with the name of a sound and of the file to write. The file is a WAV
file, which any player opens. Run it with neither to see the names. The
[`nish/sound/guns` reference](../../reference/sound/guns.md) lists every gun,
sound and field with its range.

## Music that follows the game

`nish/sound/music` plays songs you write in code. A song has **tracks**, each an
instrument in a named layer, and **sections**, each a number of bars with a
pattern for every track that plays in it. The music goes round its section, or
on to the one `follow` names, until the game asks for something else:

<!-- nish:ok -->
```ts
import { drumKit, Instrument, Timbre } from "nish/sound/instruments"
import { SoundWorld } from "nish/sound/mixer"
import { Music, Song, SongError } from "nish/sound/music"

const FRAMES: i32 = 800 // a sixtieth of a second

const write = (bass: Instrument, bells: Instrument, kit: Instrument): Result<Song, SongError> => {
  const song = new Song(120.0)
  song.track("bass", bass, "calm").orReturn()
  song.track("drums", kit, "fight", 0.8).orReturn()
  song.stinger("win", bells, "top", "C5 E5 G5 C6!").orReturn()

  song.section("road", 2).orReturn()
  song.part("road", "bass", "A1 . A1 C2 . . E2 . | G1 . . G1 . B1 . .").orReturn()
  song.part("road", "drums", "k h s h | k k s h+o").orReturn()

  song.section("boss", 1).orReturn()
  song.part("boss", "bass", "A1! A1 A2 A1 A1 A1 G1 G1").orReturn()
  song.part("boss", "drums", "k+x h s h k k s o").orReturn()
  return Ok(song)
}

export const main = (): i32 => {
  const world = new SoundWorld()
  const bass = new Instrument(Timbre.Bass, 28, 52, 1.0) // E1 to E3, a second each
  const bells = new Instrument(Timbre.Bells, 72, 84, 2.0)
  const kit = drumKit()
  bass.renderAll(world)
  bells.renderAll(world)
  kit.renderAll(world)

  const written = write(bass, bells, kit)
  if (written.isErr()) {
    console.log(written.error.message)
    return 1
  }
  const music = new Music(world, written.value)
  music.fade("fight", 0.0, 0.0) // no drums yet
  music.play("road")

  const out = new Float32Array(1600) // left, right, left, right, ...
  for (let frame: i32 = 0; frame < 240; frame++) {
    if (frame === 60) {
      music.fade("fight", 1.0, 2.0) // the drums come in over two beats
      music.goTo("boss") // when this bar ends
      music.sting("win") // on the next beat
    }
    if (frame % 60 === 30) {
      console.log(`frame ${frame}: ${music.section()}, bar ${music.bar()}, beat ${music.beat()}`)
    }
    music.update(FRAMES)
    world.mix(out, FRAMES)
  }
  return 0
}
```

```
frame 30: road, bar 0, beat 1
frame 90: road, bar 0, beat 3
frame 150: boss, bar 0, beat 1
frame 210: boss, bar 0, beat 3
```

The game asked for the fight at frame 60. The boss section came in at frame
120, where the bar ended, and the tune never broke.

| Call | What it does | When |
| --- | --- | --- |
| `play(section)` | starts a section from its first bar; a stinger that sounds plays on | now |
| `goTo(section)` | changes section | when this bar ends |
| `fade(layer, gain, beats)` | brings a layer in or out | from now, and there on a beat |
| `sting(name)` | plays a short tune over the top | on the next beat |
| `stop()` | stops the song and its stingers | now |

When no section plays there is no beat to wait for. `goTo` and `sting` then start
now, and `fade` takes just the beats you gave.

Call `update` just before every `mix`, with the same number of frames. It starts
each note at its own place inside that mix, worked out from the start of the
song, so a slow frame rate does not make the tune uneven. Music shares the 64
voices the mixer lets you hear with every other sound, and
[an exact start needs one of them free](#buses-music-and-layers).

### Writing a pattern

`|` divides the bars and spaces divide a bar into equal steps, so eight steps
are eighth notes when a bar has four beats:

| Step | Meaning |
| --- | --- |
| `A1`, `F#3`, `Bb2` | a note: a letter, a sharp or flat, and an octave. `C4` is middle C |
| `k` `s` `c` | drums: kick, snare, clap |
| `h` `o` `r` `x` | closed hi-hat, open hi-hat, ride, crash |
| `l` `t` | low tom, high tom |
| `C3+E3+G3`, `k+h` | several at once |
| `.` | nothing new: the note before rings on |
| `-` | silence |
| `!` or `?` after a note | louder, or quieter |

A pattern shorter than its section starts again. `song.swing(0.5)` makes the
second of each pair of eighth notes late, and `song.swing(1.0)` as late as a
shuffle.

A mistake in the text is found when you add it, not while the music plays. The
error names the section, the track, the bar and the place in the text:

<!-- nish:ok -->
```ts
import { Instrument, Timbre } from "nish/sound/instruments"
import { Song, SongError } from "nish/sound/music"

const write = (bass: Instrument): Result<Song, SongError> => {
  const song = new Song(120.0)
  song.track("bass", bass, "calm").orReturn()
  song.section("road", 1).orReturn()
  song.part("road", "bass", "A1 . H2 .").orReturn()
  return Ok(song)
}

export const main = (): i32 => {
  const written = write(new Instrument(Timbre.Bass, 28, 52, 1.0))
  if (written.isErr()) {
    console.log(written.error.message)
  }
  return 0
}
```

```
road, bass, bar 1, position 5: "H2" is not a note
```

### Instruments

`nish/sound/instruments` has seven: `Bass`, `Pluck`, `Pad`, `Lead`,
`ElectricPiano`, `Bells`, and the drums, which `drumKit` makes. They are worked
out by the program, so there are no files to load. Each pitched one covers the
range of notes you give it, and works out one note in every four.

To make one drum, for your own sound effect or a kit of your own, call
[`drumHit`](#tune-a-sound) with a seed and a `Tuning`.

`renderAll` does that at once. To keep a loading screen moving, call
`render(world, 48000)` once a frame instead, until it answers false: each call
makes a second of sound at the most. A note that is not made yet plays nothing.

An instrument belongs to the `SoundWorld` it was first rendered into, so make
new ones for a new world. Every four notes of its range take one ringing time
of the 60 seconds a `SoundWorld` has room for, so 24 notes of 1.5 seconds take 9. `renderAll` answers false when the room ran out.

Every call and its limits are in the references for
[`nish/sound/music`](../../reference/sound/music.md) and
[`nish/sound/instruments`](../../reference/sound/instruments.md).

## Music that writes itself

`nish/sound/compose` makes the music up while the game plays, so there is no
song to write and no loop to grow tired of. You choose a mood, a key and a
seed, and tell it how tense the game is:

<!-- nish:ok -->
```ts
import { Composer, EndlessMusic, fullBand, Mood } from "nish/sound/compose"
import { SoundWorld } from "nish/sound/mixer"

const FRAMES: i32 = 800 // a sixtieth of a second

export const main = (): i32 => {
  const world = new SoundWorld()
  const band = fullBand() // a bass, pads, a plucked string, a lead and drums
  band.renderAll(world)

  const composer = new Composer(band, Mood.Action, 57, 2024) // in A, seed 2024
  const music = new EndlessMusic(world, composer, 120.0)
  music.play()

  const out = new Float32Array(1600) // left, right, left, right, ...
  for (let frame: i32 = 0; frame < 480; frame++) {
    const danger = toF64(frame) / 480.0 // from your game: enemies near, health lost
    composer.setTension(danger)
    music.update(FRAMES)
    world.mix(out, FRAMES)
    if (frame % 120 === 90) {
      console.log(`tension ${danger}, beat ${music.beat()}`)
    }
  }
  return 0
}
```

```
tension 0.1875, beat 3.033333333333333
tension 0.4375, beat 3.0333333333333337
tension 0.6875, beat 3.0333333333333337
tension 0.9375, beat 3.0333333333333337
```

Call `update` just before every `mix`, with the same number of frames, as for a
song. Each bar is written just before it starts, so a new tension or mood is
heard from the next bar. There is one exception: when a bar starts half way
between two frames of sound and an `update` ends right there, that bar is
already written, and the change waits for the one after it.

### Moods and tension

| Mood | What it is like | Beats a minute |
| --- | --- | --- |
| `Mood.Calm` | major, with little moving | 76 |
| `Mood.Tense` | a scale that never settles | 100 |
| `Mood.Action` | minor, with drums and bass always there | 138 |
| `Mood.Dark` | the lowest, in the harmonic minor | 66 |
| `Mood.Bright` | major with a raised fourth | 120 |
| `Mood.Victory` | a march, with the tune always there | 126 |

Tension goes from 0 to 1. More of it brings in more of the band, gives each
player more notes, and moves them higher and louder. A small step can be too
little for one more note, and in a bar of fewer than four beats a player can
stay as it is all the way to 1. This counts the notes of 32 bars:

<!-- nish:ok -->
```ts
import { Composer, fullBand, Mood, Score } from "nish/sound/compose"
import { REST } from "nish/sound/music"

const notesAt = (tension: f64): f64 => {
  const composer = new Composer(fullBand(), Mood.Calm, 60, 7)
  const score = new Score()
  composer.setTension(tension)
  let notes: f64 = 0.0
  for (let bar: i32 = 0; bar < 32; bar++) {
    composer.write(score) // the next bar, for each of the five players
    for (const part of [score.bass, score.pads, score.pulse, score.tune, score.drums]) {
      const steps = part.count() // its notes and its rests
      for (let i: i32 = 0; i < steps && i < toI32(part.notes.length); i++) {
        notes += part.notes[i].pitch !== REST ? 1.0 : 0.0
      }
    }
  }
  return notes
}

export const main = (): i32 => {
  const steps: f64[] = [0.0, 0.5, 1.0]
  for (const tension of steps) {
    console.log(`tension ${tension}: ${notesAt(tension)}`)
  }
  return 0
}
```

```
tension 0: 224
tension 0.5: 692
tension 1: 1248
```

`composer.setMood(Mood.Victory)` starts new chords and a new tune at the next
bar. The key stays, and so does the tempo, which `EndlessMusic` takes once when
you make it. Leave the tempo out and it is the one in the table.

### One seed, one piece

The same mood, key, seed, band and number of beats, with the same tension at each
bar, give the same music every time. The tension takes no part in the random choices, so two
players with one seed and different tensions hear one piece, thinner or fuller.
Give each level its own seed and it has its own theme.

A tune is stated, varied, answered by another and brought back, and it stays for
32 bars before a new one takes over. `composer.inKey(note)` says whether a note
is in the scale of the bar that was written last, for a pickup or a menu sound
that should match the music.

### Layers and stingers

The players are the layers `bass`, `pads`, `pulse`, `tune` and `drums`, so
`music.fade("tune", 0.0, 4.0)` leaves room for someone who speaks. They take the
world's first five layers. A `Song` of your own can play over them when you make
its `Music` with 5 as the first layer.

`new Band(...)` takes instruments of your own, and each player keeps to its
instrument's range. `fullBand` takes about 45 of the 60 seconds of sound a
`SoundWorld` has room for.

Every call and its limits are in the reference for
[`nish/sound/compose`](../../reference/sound/compose.md).

## A place that is never silent

`nish/sound/ambience` makes the sounds that go on all the time: `Wind`, `Rain`,
`Stream`, `Fire`, `Thunder`, `Machine` (a hum), `Vent` (moving air) and
`Battle` (a fight far away). They are worked out as they play, so there is no
recording to load and no loop for the player to notice.

All but [`Battle`](#a-battle-far-away) are **beds**. Make one once, with a seed.
The first number of `set` says how strong it is, from 0 to 1, and the second what
it is like. Then call `feed` before each `mix`, and it keeps a live voice
supplied. It makes at most 3,968 frames ahead, so a voice runs out part of
the way through a longer mix. A stream is over there, so it has one voice.
Rain is all around, so it has two, one on each side of the listener:

<!-- nish:ok -->
```ts
import { feed, Rain, Stream } from "nish/sound/ambience"
import { SOUND_RATE, SoundWorld } from "nish/sound/mixer"

export const main = (): i32 => {
  const world = new SoundWorld()
  const stream = new Stream(SOUND_RATE, 1)
  const rainLeft = new Rain(SOUND_RATE, 2)
  const rainRight = new Rain(SOUND_RATE, 3) // another seed

  const overThere = world.playLive(12.0, 0.0, -5.0, 4.0)
  const left = world.playLive(-1.0, 0.0, 0.0, 0.5)
  const right = world.playLive(1.0, 0.0, 0.0, 0.5)

  stream.set(0.8, 0.5) // fast, and neither shallow nor deep
  const out = new Float32Array(1600) // 800 frames, left and right
  for (let step: i32 = 0; step < 60; step++) {
    // A storm comes in over one second.
    const storm = toF64(step) / 60.0
    rainLeft.set(storm, 0.7)
    rainRight.set(storm, 0.7)

    feed(stream, world, overThere, 800)
    feed(rainLeft, world, left, 800)
    feed(rainRight, world, right, 800)
    world.mix(out, 800)
  }
  console.log(`it is raining: ${world.playing(left) && world.playing(right)}`)
  return 0
}
```

```
it is raining: true
```

Give the two sides different seeds. With one seed they are the same sound twice,
and the player hears one point in the middle instead of rain all around. When the
listener moves, move both voices along with `moveTo`.

You can call `set` as often as you like. The bed moves to its new loudness over
its next 128 samples, so even a jump from silence to full strength does not
click. At strength 0 a bed falls silent. `Thunder` strikes no more, but a clap
that has begun rumbles to its end.

| Bed | The second number of `set`, from 0 to 1 but for `Thunder` |
| --- | --- |
| `Wind` | gust: how much it comes and goes |
| `Rain` | size: from drizzle to big drops |
| `Stream` | depth: from a trickle over stones to a deep river |
| `Fire` | crackle: how much it spits |
| `Thunder` | distance, in metres from 100 to 15,000: far thunder is duller and rumbles for longer |
| `Machine` | load: how hard it works. Its pitch is the last number of `new Machine` |
| `Vent` | narrow: from an open grille to a thin gap |

`Thunder` strikes by itself, as often as its strength says. To follow a flash
that your game draws, leave the strength at 0 and call `strike(distance)`. Its
sound starts then, so call it about 3 seconds after the flash for each kilometre.
A strike further off than the last one is not heard while that one is still
louder.

### A battle far away

`Battle` has no sound of its own. It plays sounds from your bank in bursts,
each from its own place near the spot you name. Tell it which sounds, and how
many metres from the spot a burst can be. Then call `play` before each `mix`:

<!-- nish:ok -->
```ts
import { Battle } from "nish/sound/ambience"
import { SOUND_RATE, SoundWorld } from "nish/sound/mixer"
import { Decay, multiplyInto, Noise } from "nish/sound/parts"

export const main = (): i32 => {
  const world = new SoundWorld()
  const shot = new Array<f32>(9600)
  const curve = new Array<f32>(9600)
  const fade = new Decay(SOUND_RATE, 0.1)
  new Noise(SOUND_RATE, 1).brown(shot)
  fade.strike(1.0)
  fade.fill(curve)
  multiplyInto(shot, curve)

  const battle = new Battle(1, [world.add(shot)], 150.0)
  battle.set(0.7, 0.5) // busy, with bursts of a middling length
  const out = new Float32Array(1600)
  let most: i32 = 0
  for (let step: i32 = 0; step < 600; step++) {
    battle.play(world, 800.0, 0.0, -300.0, 300.0, 800)
    world.mix(out, 800)
    most = Math.max(most, world.voiceCount())
  }
  console.log(`shots were fired: ${most > 0}`)
  return 0
}
```

```
shots were fired: true
```

A shot far away takes time to arrive, about 3 seconds for each kilometre, and
holds one of the world's 256 voices until it has been heard. While 128 are in use, a battle
leaves its shots out, so the other half stays free for your game.

All eight at full strength take under half of one percent of a core to make on a
server processor. The [`nish/sound/ambience` reference](../../reference/sound/ambience.md)
gives every range.

## Licences

`nish/sound` is part of Nish, under the MIT licence. We claim no rights in the
sounds and music your game makes with it: they are yours to sell, publish and
record.

One module holds other people's work. A game that imports
`nish/sound/ears-measured` must ship two things with it, in its credits or in a
file beside it:

- the text of the Apache License 2.0, which is `std/sound/LICENSE-sadie2` in the
  Nish package;
- this notice, which also says that the data was changed:

```
This product includes data developed at The Audio Lab, University of York, UK
(Cal Armstrong, Lewis Thresh, Gavin Kearney) as part of the SADIE Project.
https://doi.org/10.3390/app8112029
Copyright 2018, University of York. The data was modified for Nish.
```

No other module of `nish/sound` asks for a notice of its own.
