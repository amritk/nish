// What a game changes while the music plays: the section, the layers, and a
// stinger over the top. Each is checked to land on its beat, and not to click.
import { Drum, drumKit, Instrument, Timbre } from "nish/sound/instruments"
import { SOUND_HEARD, SOUND_NOW, SoundWorld } from "nish/sound/mixer"
import { Music, Song } from "nish/sound/music"
import { Suite } from "nish/testing"
import { clickSize, peakOf } from "../sound_measure"
import { apart, heard, loudest } from "./listen"
import { frameOf, Twin, USUAL } from "./twin"

/** At 120 a beat is 24,000 frames and a bar 96,000. */
const BEAT: f64 = 24000.0
const ZERO: f64 = 0.0

/** Three sections of kicks, snares and rides, and a stinger of two toms. */
const roads = (): Twin => {
  const world = new SoundWorld(480000)
  const kit = drumKit()
  kit.renderAll(world)
  const song = new Song(120.0)
  const made =
    song.track("kit", kit, "drums").isOk() &&
    song.section("a", 4).isOk() &&
    song.section("b", 1).isOk() &&
    song.section("c", 1).isOk() &&
    song.part("a", "kit", "k . . .").isOk() &&
    song.part("b", "kit", "s . . .").isOk() &&
    song.part("c", "kit", "r . . .").isOk() &&
    song.stinger("win", kit, "drums", "t l . .").isOk()
  return new Twin(world, made ? song : new Song(120.0))
}

const sections = (t: Suite): void => {
  const twin = roads()
  const { music } = twin
  t.ok("going to a section when nothing plays starts it", music.goTo("a") && music.section() === "a")
  twin.expect(0.0, Drum.Kick, USUAL)
  twin.run(10000.0)
  t.ok("a section that is not there is refused", !music.goTo("z"))
  music.goTo("c")
  music.goTo("b")
  twin.expect(4.0 * BEAT, Drum.Snare, USUAL)
  twin.expect(8.0 * BEAT, Drum.Snare, USUAL)
  twin.run(4.0 * BEAT - 5000.0)
  t.ok("the section stays to the end of its bar", music.section() === "a")
  twin.run(8.0 * BEAT + 1.0)
  t.ok("the last section asked for starts on the next bar, and goes on", twin.same() && music.section() === "b")
  // A change asked for just before the bar still makes it.
  twin.run(12.0 * BEAT - 1.0)
  music.goTo("c")
  twin.expect(12.0 * BEAT, Drum.Ride, USUAL)
  twin.run(13.0 * BEAT)
  t.ok("a change asked for one frame before the bar makes it", twin.same() && music.section() === "c")

  const same = roads()
  same.music.play("a")
  same.expect(0.0, Drum.Kick, USUAL)
  same.run(5.0 * BEAT)
  same.music.goTo("a")
  same.run(8.0 * BEAT + 1.0)
  t.ok("going to the section that plays starts it from its first bar", same.music.bar() === 0)
}

const following = (t: Suite): void => {
  const world = new SoundWorld(480000)
  const kit = drumKit()
  kit.renderAll(world)
  const song = new Song(120.0, 1)
  const made =
    song.track("kit", kit, "drums").isOk() &&
    song.section("intro", 1).isOk() &&
    song.section("loop", 2).isOk() &&
    song.part("intro", "kit", "s").isOk() &&
    song.part("loop", "kit", "k | r").isOk() &&
    song.follow("intro", "loop").isOk()
  const twin = new Twin(world, song)
  twin.music.play("intro")
  const order = [Drum.Snare, Drum.Kick, Drum.Ride, Drum.Kick, Drum.Ride]
  let at: f64 = 0.0
  for (const drum of order) {
    twin.expect(at, drum, USUAL)
    at += BEAT
  }
  twin.run(at - 1.0)
  t.ok("a section goes on to the one that follows it, which goes round", made && twin.same() && twin.music.bar() === 1)
}

const stingers = (t: Suite): void => {
  const twin = roads()
  const { music } = twin
  t.ok("a stinger that is not there is refused", !music.sting("lose"))
  music.sting("win")
  twin.expect(0.0, Drum.HighTom, USUAL)
  twin.expect(BEAT, Drum.LowTom, USUAL)
  twin.run(3.0 * BEAT)
  t.ok("a stinger plays now when no section does, and once", twin.same() && music.section() === "")

  const over = roads()
  over.music.play("a")
  over.expect(0.0, Drum.Kick, USUAL)
  over.run(BEAT + 100.0)
  over.music.sting("win")
  over.expect(2.0 * BEAT, Drum.HighTom, USUAL)
  over.expect(3.0 * BEAT, Drum.LowTom, USUAL)
  over.expect(4.0 * BEAT, Drum.Kick, USUAL)
  over.run(6.0 * BEAT)
  t.ok("a stinger plays over the top from the next beat", over.same())
}

/** A stinger with no section to keep time with, and a section that starts while it sounds. */
const stingingAlone = (t: Suite): void => {
  const between: f64 = 1234.0
  const alone = roads()
  alone.run(between)
  alone.music.sting("win")
  alone.expect(between, Drum.HighTom, USUAL)
  alone.expect(between + BEAT, Drum.LowTom, USUAL)
  alone.run(3.0 * BEAT)
  t.ok("a stinger with no section does not wait for a beat", alone.same())

  const before = roads()
  before.run(between)
  before.music.sting("win")
  before.music.goTo("b")
  before.expect(between, Drum.HighTom, USUAL)
  before.expect(between, Drum.Snare, USUAL)
  before.expect(between + BEAT, Drum.LowTom, USUAL)
  before.expect(between + 4.0 * BEAT, Drum.Snare, USUAL)
  before.run(between + 5.0 * BEAT)
  t.ok("a stinger asked for just before the first section is heard", before.same())

  const during = roads()
  during.music.sting("win")
  during.expect(0.0, Drum.HighTom, USUAL)
  during.run(between)
  during.music.play("b")
  during.expect(between, Drum.Snare, USUAL)
  during.expect(BEAT, Drum.LowTom, USUAL)
  during.expect(between + 4.0 * BEAT, Drum.Snare, USUAL)
  during.run(between + 5.0 * BEAT)
  t.ok("a stinger that sounds plays on as a section starts", during.same())
}

/** One bar of a kick, and a stinger over it. */
const stung = (tune: string, tempo: f64 = 120.0): Twin => {
  const world = new SoundWorld(480000)
  const kit = drumKit()
  kit.renderAll(world)
  const song = new Song(tempo)
  const made =
    song.track("kit", kit, "drums").isOk() &&
    song.section("a", 1).isOk() &&
    song.part("a", "kit", "k . . .").isOk() &&
    song.stinger("win", kit, "drums", tune).isOk()
  return new Twin(world, made ? song : new Song(tempo))
}

/** At 112 a beat is 25,714 2/7 frames, so notes counted from the start of the stinger round to other frames. */
const stingingInTime = (t: Suite): void => {
  const beat = (n: f64): f64 => frameOf(n * 48.0, 112.0)
  const twin = stung("t l . .", 112.0)
  const { music } = twin
  music.play("a")
  twin.expect(beat(0.0), Drum.Kick, USUAL)
  twin.run(100.0)
  music.sting("win")
  twin.expect(beat(1.0), Drum.HighTom, USUAL)
  twin.expect(beat(2.0), Drum.LowTom, USUAL)
  twin.expect(beat(4.0), Drum.Kick, USUAL)
  twin.run(beat(5.0) + 100.0)
  music.sting("win")
  twin.expect(beat(6.0), Drum.HighTom, USUAL)
  twin.expect(beat(7.0), Drum.LowTom, USUAL)
  twin.run(beat(7.0) + 100.0)
  // This one waits for the one that sounds.
  music.sting("win")
  twin.expect(beat(8.0), Drum.Kick, USUAL)
  twin.expect(beat(8.0), Drum.HighTom, USUAL)
  twin.expect(beat(9.0), Drum.LowTom, USUAL)
  twin.run(beat(11.0))
  t.ok("a stinger's notes fall on the same samples as the song's", twin.same() && beat(2.0) === 51429.0)
}

/** A stinger asked for again while it plays, and one that is stopped. */
const stingingAgain = (t: Suite): void => {
  const short = "t l r s . . . ."
  const twin = stung(short)
  const { music } = twin
  music.play("a")
  twin.expect(0.0, Drum.Kick, USUAL)
  twin.run(100.0)
  music.sting("win")
  twin.expect(BEAT, Drum.HighTom, USUAL)
  twin.run(BEAT + 100.0)
  // The second half of this beat is still the first time round.
  music.sting("win")
  twin.run(BEAT + 5000.0)
  music.sting("win")
  twin.expect(1.5 * BEAT, Drum.LowTom, USUAL)
  twin.expect(2.0 * BEAT, Drum.HighTom, USUAL)
  twin.expect(2.5 * BEAT, Drum.LowTom, USUAL)
  twin.expect(3.0 * BEAT, Drum.Ride, USUAL)
  twin.expect(3.5 * BEAT, Drum.Snare, USUAL)
  twin.expect(4.0 * BEAT, Drum.Kick, USUAL)
  twin.run(7.0 * BEAT)
  t.ok("a stinger asked for again plays on to the beat it starts again on", twin.same())

  // One slow frame that holds the last note of the first time round and the beat it starts again on.
  let late = "t"
  for (let i: i32 = 1; i < 96; i++) {
    late = `${late} ${i === 23 ? "l" : "."}`
  }
  const slow = stung(late)
  slow.music.play("a")
  slow.expect(0.0, Drum.Kick, USUAL)
  slow.run(100.0)
  slow.music.sting("win")
  slow.expect(BEAT, Drum.HighTom, USUAL)
  slow.run(BEAT + 100.0)
  slow.music.sting("win")
  slow.run(2.0 * BEAT - 2000.0)
  slow.expect(2.0 * BEAT - 1000.0, Drum.LowTom, USUAL)
  slow.expect(2.0 * BEAT, Drum.HighTom, USUAL)
  slow.step(4000)
  slow.expect(3.0 * BEAT - 1000.0, Drum.LowTom, USUAL)
  slow.expect(4.0 * BEAT, Drum.Kick, USUAL)
  slow.run(5.0 * BEAT)
  t.ok("a stinger keeps its last note in the frame it starts again in", slow.same())

  const ended = stung(short)
  ended.music.sting("win")
  ended.run(100.0)
  ended.music.sting("win")
  ended.music.stop()
  ended.run(1200.0)
  ended.peak = 0.0
  ended.run(4.0 * BEAT)
  t.ok("stop ends a stinger, and one that waits to start again", ended.peak === 0.0)
}

/** A drum layer brought in over two beats: silent before, then exactly as if it had always been in. */
const layers = (t: Suite): void => {
  const twin = roads()
  const { music } = twin
  t.ok("a layer that is not there is refused", !music.fade("strings", 1.0, 1.0))
  t.ok("a layer changes at once when nothing plays", music.fade("drums", 0.0, 0.0))
  music.play("b")
  twin.expect(0.0, Drum.Snare, USUAL)
  twin.expect(4.0 * BEAT, Drum.Snare, USUAL)
  twin.run(4.0 * BEAT + 3000.0)
  t.ok("a layer at 0 is silent", twin.peak === 0.0)
  // Two beats from here end inside the seventh beat, so the layer is there when the eighth starts.
  music.fade("drums", 1.0, 2.0)
  twin.expect(8.0 * BEAT, Drum.Snare, USUAL)
  twin.run(7.0 * BEAT)
  t.ok("a layer comes in", twin.peak > 0.0)
  twin.far = 0.0
  twin.run(10.0 * BEAT)
  t.ok("a layer has reached its gain on the beat", twin.same())
  music.fade("drums", ZERO / ZERO, ZERO / ZERO)
  twin.run(11.0 * BEAT)
  twin.peak = 0.0
  twin.run(14.0 * BEAT)
  t.ok("a gain and a time that are no numbers are 0", twin.peak === 0.0)
}

/**
 * How far a held pad that `Music.fade` turns down in `beats` from the frame
 * `from` is from one that `fadeLayer` turns down in `frames`, or 1,000 when it
 * does not go down.
 */
const unlike = (from: i32, beats: f64, frames: f64, section: boolean): f64 => {
  const sounds: f32[][] = []
  for (const byHand of [false, true]) {
    const world = new SoundWorld(480000)
    const pad = new Instrument(Timbre.Pad, 57, 57, 6.0)
    pad.renderAll(world)
    const song = new Song(120.0)
    const made =
      song.track("p", pad, "l").isOk() &&
      song.section("a", 4).isOk() &&
      song.part("a", "p", "A3 | . | . | .").isOk() &&
      song.stinger("s", pad, "l", "A3 | . | . | .").isOk()
    const music = new Music(world, song)
    if (!made || !(section ? music.play("a") : music.sting("s"))) {
      return 1000.0
    }
    music.update(200000)
    heard(world, from)
    if (byHand) {
      world.fadeLayer(0, 0.1, frames)
    } else {
      music.fade("l", 0.1, beats)
    }
    sounds.push(heard(world, 90112))
  }
  if (toI32(sounds.length) < 2) {
    return 1000.0
  }
  const down = loudest(sounds[0], 0, 4800) > 4.0 * loudest(sounds[0], 85312, 90112)
  return down ? apart(sounds[0], sounds[1], 0, 90112) : 1000.0
}

/** Where a fade ends, against one of the length that takes, in frames. The mixer mixes 128 at a time. */
const landing = (t: Suite): void => {
  const inside: i32 = 774 * 128
  const from = toF64(inside)
  t.ok("a fade of two beats ends on the first beat after them", unlike(inside, 2.0, 7.0 * BEAT - from, true) === 0.0)
  t.ok("a fade of half a beat does too", unlike(inside, 0.5, 5.0 * BEAT - from, true) === 0.0)
  t.ok("a fade of no beats ends on the next beat", unlike(inside, 0.0, 5.0 * BEAT - from, true) === 0.0)
  t.ok("or on the one after when that is under 20 ms away", unlike(95872, 0.0, 5.0 * BEAT - 95872.0, true) === 0.0)
  t.ok("a fade of one beat from a beat takes just that", unlike(96000, 1.0, BEAT, true) === 0.0)
  t.ok("a fade with no section takes its own time", unlike(inside, 0.5, 0.5 * BEAT, false) === 0.0)
  t.ok("and is at once in no beats, though a stinger sounds", unlike(inside, 0.0, 0.0, false) === 0.0)
}

/** How large the largest click is as a layer with one held pad goes from `a` to `b`. */
const step = (a: f64, b: f64, beats: f64): f64 => {
  const world = new SoundWorld(480000)
  const pad = new Instrument(Timbre.Pad, 57, 57, 6.0)
  pad.renderAll(world)
  const song = new Song(120.0)
  const made = song.track("p", pad, "l").isOk() && song.section("a", 4).isOk() && song.part("a", "p", "A3 | . | . | .").isOk()
  const music = new Music(world, song)
  music.fade("l", a, 0.0)
  music.play("a")
  music.update(200000)
  // 128 frames before the beat at 96,000, which is too near to fade to.
  heard(world, 95872)
  music.fade("l", b, beats)
  const xs = heard(world, 60000)
  return made && peakOf(xs) > 0.1 ? clickSize(xs, 0, 59000) : 1000.0
}

const clicks = (t: Suite): void => {
  const still = step(1.0, 1.0, 1.0)
  t.ok("a layer comes in with no click", step(0.0, 1.0, 1.0) <= still * 1.2)
  t.ok("a layer goes out in no beats with no click", step(1.0, 0.0, 0.0) <= still * 1.2)
}

/** Two songs in one world, each in layers of its own. */
const shifting = (t: Suite): void => {
  const world = new SoundWorld(480000)
  const kit = drumKit()
  kit.renderAll(world)
  const song = new Song(120.0)
  const made =
    song.track("a", kit, "one").isOk() &&
    song.track("b", kit, "two").isOk() &&
    song.section("s", 1).isOk() &&
    song.part("s", "b", "k").isOk() &&
    song.stinger("hit", kit, "two", "k").isOk()
  // The song's second layer is the world's fourth, and the last there is for the second player.
  const music = new Music(world, song, 2)
  world.fadeLayer(3, 0.0, 0.0)
  music.play("s")
  music.update(24000)
  t.ok("a song's layers start at the one asked for", made && peakOf(heard(world, 24000)) === 0.0)
  music.stop()
  heard(world, 1024)
  music.sting("hit")
  music.update(24000)
  t.ok("a stinger's layer is counted from there too", peakOf(heard(world, 24000)) === 0.0)
  world.fadeLayer(3, 1.0, 0.0)
  music.fade("two", 0.0, 0.0)
  music.play("s")
  music.update(24000)
  t.ok("and so is the layer that fade changes", peakOf(heard(world, 24000)) === 0.0)
  music.stop()
  heard(world, 1024)
  const last = new Music(world, song, 99)
  world.fadeLayer(15, 0.0, 0.0)
  last.play("s")
  last.update(24000)
  t.ok("layers past the last are held to the last", peakOf(heard(world, 24000)) === 0.0)
  t.ok("and the world still plays", world.playNote(kit.soundOf(0), 0, SOUND_NOW, 1.0, 1.0, 0.0) >= 0)
}

/** A track and a stinger that are not in the middle, nor at the usual loudness. */
const placed = (t: Suite): void => {
  const world = new SoundWorld(480000)
  const kit = drumKit()
  kit.renderAll(world)
  const song = new Song(120.0)
  const made =
    song.track("kit", kit, "drums", 0.5, -1.0).isOk() &&
    song.section("a", 1).isOk() &&
    song.part("a", "kit", "k . . .").isOk() &&
    song.stinger("win", kit, "drums", "t", 0.8, 0.6).isOk()
  const twin = new Twin(world, song)
  twin.music.play("a")
  twin.expect(0.0, Drum.Kick, 0.5 * USUAL, -1.0)
  twin.run(100.0)
  twin.music.sting("win")
  twin.expect(BEAT, Drum.HighTom, 0.8 * USUAL, 0.6)
  twin.run(3.0 * BEAT)
  t.ok("a track and a stinger are as loud, and where, as they are written", made && twin.same())
}

/** What a world gives with every voice it can sound taken by an effect twice as loud as the song's kick. */
const fight = (song: boolean): f32[] => {
  const world = new SoundWorld(480000)
  const kit = drumKit()
  kit.renderAll(world)
  const hum: f32[] = []
  for (let i: i32 = 0; i < 480; i++) {
    hum.push(toF32(i < 240 ? toF64(i) / 120.0 - 1.0 : 3.0 - toF64(i) / 120.0))
  }
  const loop = world.addLoop(hum, 0)
  for (let i: i32 = 0; i < SOUND_HEARD; i++) {
    world.playNote(loop, 9, SOUND_NOW, 1.0 + 0.01 * toF64(i), 0.02, 0.0)
  }
  const tune = new Song(120.0)
  const made =
    tune.track("kit", kit, "drums", 0.01).isOk() && tune.section("a", 1).isOk() && tune.part("a", "kit", "k").isOk()
  const music = new Music(world, tune)
  heard(world, 1024)
  if (made && song) {
    music.play("a")
    music.update(4800)
  }
  return heard(world, 4800)
}

const crowded = (t: Suite): void => {
  const without = fight(false)
  const having = fight(true)
  t.ok("a quiet note is heard among 64 louder effects", apart(having, without, 0, 4800) > 0.002)
}

export const changes = (t: Suite): void => {
  sections(t)
  following(t)
  stingers(t)
  stingingAlone(t)
  stingingInTime(t)
  stingingAgain(t)
  layers(t)
  landing(t)
  clicks(t)
  shifting(t)
  placed(t)
  crowded(t)
}
