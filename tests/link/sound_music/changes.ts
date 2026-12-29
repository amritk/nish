// What a game changes while the music plays: the section, the layers, and a
// stinger over the top. Each is checked to land on its beat, and not to click.
import { Drum, drumKit, Instrument, Timbre } from "nish/sound/instruments"
import { SOUND_HEARD, SOUND_NOW, SoundWorld } from "nish/sound/mixer"
import { Music, Song } from "nish/sound/music"
import { Suite } from "nish/testing"
import { clickSize, peakOf, sampleAt } from "../sound_measure"
import { heard } from "./listen"
import { Twin, USUAL } from "./twin"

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
    song.part("s", "b", "k").isOk()
  // The song's second layer is the world's fourth, and the last there is for the second player.
  const music = new Music(world, song, 2)
  world.fadeLayer(3, 0.0, 0.0)
  music.play("s")
  music.update(24000)
  t.ok("a song's layers start at the one asked for", made && peakOf(heard(world, 24000)) === 0.0)
  music.stop()
  heard(world, 1024)
  const last = new Music(world, song, 99)
  world.fadeLayer(15, 0.0, 0.0)
  last.play("s")
  last.update(24000)
  t.ok("layers past the last are held to the last", peakOf(heard(world, 24000)) === 0.0)
  t.ok("and the world still plays", world.playNote(kit.soundOf(0), 0, SOUND_NOW, 1.0, 1.0, 0.0) >= 0)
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
  let most: f64 = 0.0
  for (let i: i32 = 0; i < 4800; i++) {
    most = Math.max(most, Math.abs(sampleAt(having, i) - sampleAt(without, i)))
  }
  t.ok("a quiet note is heard among 64 louder effects", most > 0.002)
}

export const changes = (t: Suite): void => {
  sections(t)
  following(t)
  stingers(t)
  layers(t)
  clicks(t)
  shifting(t)
  crowded(t)
}
