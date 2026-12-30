// When the notes start: every one on its own frame, however the game's frames fall.
import { Drum, drumKit, drumNote, Instrument, Timbre } from "nish/sound/instruments"
import { SOUND_NOW, SoundWorld } from "nish/sound/mixer"
import { Bar, Music, Pattern, REST, Song } from "nish/sound/music"
import { Suite } from "nish/testing"
import { clickSize, peakOf } from "../sound_measure"
import { apart, heard, loudest } from "./listen"
import { frameOf, Twin, USUAL } from "./twin"

const TEN_MINUTES: f64 = 28800000.0

/** A world with a kit in it that plays one section of `bars` bars. */
const drumming = (tempo: f64, bars: i32, text: string, swing: f64): Twin => {
  const world = new SoundWorld(480000)
  const kit = drumKit()
  kit.renderAll(world)
  const song = new Song(tempo)
  song.swing(swing)
  const made = song.track("kit", kit, "drums").isOk() && song.section("a", bars).isOk() && song.part("a", "kit", text).isOk()
  return new Twin(world, made ? song : new Song(tempo))
}

/** Ten minutes of two bars that start again and again, in frames of 128 to 2,933 samples. */
const tenMinutes = (t: Suite): void => {
  const twin = drumming(112.0, 2, "k . r . s! . . t | k k . r? s . l .", 0.0)
  // The same two bars again, by the eighth each note falls on.
  const eighths: i32[] = [0, 2, 4, 7, 8, 9, 11, 12, 14]
  const drums = [
    Drum.Kick,
    Drum.Ride,
    Drum.Snare,
    Drum.HighTom,
    Drum.Kick,
    Drum.Kick,
    Drum.Ride,
    Drum.Snare,
    Drum.LowTom
  ]
  const levels: f64[] = [USUAL, USUAL, 1.0, USUAL, USUAL, USUAL, 0.45, USUAL, USUAL]
  let count: f64 = 0.0
  // 140 pairs of bars of 16 eighths are ten minutes at 112.
  for (let round: i32 = 0; round < 140; round++) {
    for (let i: i32 = 0; i < toI32(eighths.length); i++) {
      if (i < toI32(drums.length) && i < toI32(levels.length)) {
        twin.expect(frameOf((toF64(round) * 16.0 + toF64(eighths[i])) * 24.0, 112.0), drums[i], levels[i])
        count += 1.0
      }
    }
  }
  t.ok("a song plays", twin.music.play("a"))
  twin.run(TEN_MINUTES)
  t.ok("ten minutes of notes start on their exact sample", twin.same() && count === 1260.0)
  t.ok("the place in the song is known", twin.music.section() === "a" && twin.music.bar() === 1)
  t.nearF64("and the place in the bar", twin.music.beat(), 4.0, 0.001)
}

const swinging = (t: Suite): void => {
  const twin = drumming(100.0, 1, "k r s r k r s r", 1.0)
  for (let beat: i32 = 0; beat < 8; beat++) {
    twin.expect(frameOf(toF64(beat) * 48.0, 100.0), beat % 2 === 0 ? Drum.Kick : Drum.Snare, USUAL)
    twin.expect(frameOf(toF64(beat) * 48.0 + 32.0, 100.0), Drum.Ride, USUAL)
  }
  twin.music.play("a")
  twin.run(230000.0)
  t.ok("full swing plays the second eighth on the last triplet", twin.same())
}

/** Updates that do not come: their notes are left out, and the others keep their place. */
const missing = (t: Suite): void => {
  const twin = drumming(120.0, 1, "k r s r", 0.0)
  twin.expect(0.0, Drum.Kick, USUAL)
  twin.expect(72000.0, Drum.Ride, USUAL)
  twin.expect(96000.0, Drum.Kick, USUAL)
  twin.music.play("a")
  twin.run(10000.0)
  twin.run(60000.0, false)
  twin.run(110000.0)
  t.ok("notes nobody asked for in time are left out, and the song keeps its place", twin.same())
}

/** A song that is started again while it plays, and stopped. */
const starting = (t: Suite): void => {
  const twin = drumming(120.0, 1, "k . . .", 0.0)
  t.ok("nothing plays before play", twin.music.section() === "" && twin.music.bar() === -1 && twin.music.beat() === 0.0)
  twin.run(1234.0)
  twin.expect(1234.0, Drum.Kick, USUAL)
  twin.expect(97234.0, Drum.Kick, USUAL)
  twin.music.play("a")
  twin.run(150000.0)
  t.ok("a song starts on the frame it is asked for", twin.same())
  t.ok("a section that is not there changes nothing", !twin.music.play("b") && twin.music.section() === "a")
  twin.expect(150000.0, Drum.Kick, USUAL)
  twin.music.play("a")
  twin.run(200000.0)
  t.ok("play starts again from the first bar", twin.same() && twin.music.bar() === 0)
  twin.music.stop()
  heard(twin.world, 1024)
  twin.music.update(128)
  t.ok("stop leaves silence", peakOf(heard(twin.world, 96000)) === 0.0 && twin.music.section() === "")
}

/**
 * What `text` sounds like on `instrument`, one bar at 120, mixed 128 frames at
 * a time. From the frame `from` up to `to` no update comes.
 */
const playedBy = (instrument: Instrument, text: string, frames: f64, from: f64 = 0.0, to: f64 = 0.0): f32[] => {
  const world = new SoundWorld(960000)
  instrument.renderAll(world)
  const song = new Song(120.0)
  const made = song.track("x", instrument, "l").isOk() && song.section("a", 2).isOk() && song.part("a", "x", text).isOk()
  const music = new Music(world, song)
  const out: f32[] = []
  if (made && music.play("a")) {
    while (world.now() < frames) {
      if (world.now() < from || world.now() >= to) {
        music.update(128)
      }
      for (const x of heard(world, 128)) {
        out.push(x)
      }
    }
  }
  return out
}

const cutting = (t: Suite): void => {
  // A rest at the second beat, frame 24000. A stop takes 240 frames, and starts within 128 of its place.
  const chords = (): Instrument => new Instrument(Timbre.Pad, 57, 64, 3.0)
  const long = playedBy(chords(), "A3+C4+E4 . . .", 48000.0)
  const cut = playedBy(chords(), "A3+C4+E4 - . .", 48000.0)
  t.ok("a dot lets the notes ring", loudest(long, 24500, 48000) > 0.1)
  t.ok("a rest does not reach back", apart(long, cut, 0, 24000) === 0.0)
  t.ok("a rest silences every note of a chord", loudest(cut, 24400, 48000) === 0.0)
  t.ok("and does not click", clickSize(cut, 23000, 25000) <= clickSize(long, 10000, 40000) * 1.5)

  const bass = (): Instrument => new Instrument(Timbre.Bass, 33, 45, 3.0)
  const two = playedBy(bass(), "A1 A2 . .", 48000.0)
  const second = playedBy(bass(), ". A2 . .", 48000.0)
  t.ok("a bass plays one note at a time", apart(two, second, 24400, 48000) === 0.0 && peakOf(second) > 0.1)
  const lead = (): Instrument => new Instrument(Timbre.Lead, 57, 69, 3.0)
  const leads = playedBy(lead(), "A3 A4 . .", 48000.0)
  t.ok("and so does a lead", apart(leads, playedBy(lead(), ". A4 . .", 48000.0), 24400, 48000) === 0.0 && peakOf(leads) > 0.1)
  // No update comes from before the second beat until after it.
  const rest = playedBy(chords(), "A3+C4+E4 - . .", 48000.0, 20000.0, 30000.0)
  t.ok("a rest that was missed ends the notes late", loudest(rest, 24500, 30000) > 0.1 && loudest(rest, 30400, 48000) === 0.0)
  const skipped = playedBy(bass(), "A1 A2 . .", 48000.0, 20000.0, 30000.0)
  t.ok("and so does a bass note that was missed", loudest(skipped, 24500, 30000) > 0.05 && loudest(skipped, 30400, 48000) === 0.0)
  const pads = playedBy(chords(), "A3 E4 . .", 48000.0)
  const alone = playedBy(chords(), ". E4 . .", 48000.0)
  const both = playedBy(bass(), "A1+A2 . . .", 48000.0)
  const upper = playedBy(bass(), "A2 . . .", 48000.0)
  t.ok("the notes of one step on a bass sound together", apart(both, upper, 9600, 24000) > 0.05)
  t.ok("a pad plays as many as are written", apart(pads, alone, 24400, 48000) > 0.05)

  const open = playedBy(drumKit(), "o k . . . . . .", 24000.0)
  const closed = playedBy(drumKit(), "o h . . . . . .", 24000.0)
  const hat = playedBy(drumKit(), ". h . . . . . .", 24000.0)
  t.ok("a closed hat ends an open one", apart(closed, hat, 12400, 24000) === 0.0 && peakOf(hat) > 0.05)
  const kick = playedBy(drumKit(), ". k . . . . . .", 24000.0)
  t.ok("another drum does not", apart(open, kick, 12400, 24000) > 0.001)
}

/** One bar of sixteen times `step`, for more notes than a hand has fingers. */
const sixteen = (step: string): string => {
  let text = step
  for (let i: i32 = 1; i < 16; i++) {
    text = `${text} ${step}`
  }
  return text
}

/** Tracks that have started far more notes than ring in a usual song. */
const crowds = (t: Suite): void => {
  const pad = new Instrument(Timbre.Pad, 57, 64, 8.0)
  const world = new SoundWorld(960000)
  pad.renderAll(world)
  const song = new Song(120.0)
  const made =
    song.track("p", pad, "l").isOk() &&
    song.section("a", 2).isOk() &&
    song.part("a", "p", `${sixteen("A3+E4")} | - . . .`).isOk() &&
    song.section("b", 1).isOk() &&
    song.part("b", "p", ".").isOk()
  const music = new Music(world, song)
  music.play("a")
  for (let i: i32 = 0; i < 90000; i += 128) {
    music.update(128)
    heard(world, 128)
  }
  t.ok("32 notes of one track ring at once", made && world.voiceCount() === 32)
  music.stop()
  heard(world, 1024)
  t.ok("stop ends every one of 32 notes", world.voiceCount() === 0)

  music.play("a")
  for (let i: i32 = 0; i < 97024; i += 128) {
    music.update(128)
    heard(world, 128)
  }
  t.ok("a rest ends every one of 32 notes", world.voiceCount() === 0)

  music.play("a")
  music.update(90000)
  heard(world, 90000)
  music.play("b")
  heard(world, 1024)
  t.ok("play ends every one of 32 notes", world.voiceCount() === 0)

  // Ten bars of notes that end by themselves, more of them than the world has voices.
  const short = new Instrument(Timbre.Pad, 57, 64, 1.0)
  short.renderAll(world)
  const long = new Song(120.0)
  const looped = long.track("p", short, "l").isOk() && long.section("a", 1).isOk() && long.part("a", "p", sixteen("A3+E4")).isOk()
  const round = new Music(world, long)
  round.play("a")
  for (let i: i32 = 0; i < 960000; i += 128) {
    round.update(128)
    heard(world, 128)
  }
  const rang = world.voiceCount()
  round.stop()
  heard(world, 1024)
  t.ok("stop ends the notes of a song that has played 320", looped && rang > 8 && world.voiceCount() === 0)

  // The whole bar is asked for at once, so nothing can end before it is mixed.
  const bass = new Instrument(Timbre.Bass, 33, 45, 1.0)
  const other = new SoundWorld(960000)
  bass.renderAll(other)
  const low = new Song(120.0)
  const written = low.track("b", bass, "l").isOk() && low.section("a", 2).isOk() && low.part("a", "b", sixteen("A1")).isOk()
  const line = new Music(other, low)
  line.play("a")
  line.update(192000)
  t.ok("the first of 32 bass notes started at once still sounds", written && peakOf(heard(other, 5000)) > 0.1)
}

/** Notes a program writes as the song plays, into bars it uses again. */
const placing = (t: Suite): void => {
  const world = new SoundWorld(480000)
  const kit = drumKit()
  kit.renderAll(world)
  const song = new Song(120.0)
  const bars = [new Bar(4), new Bar(4)]
  const made = song.track("kit", kit, "l").isOk() && song.section("a", 2).isOk() && song.place("a", "kit", new Pattern(bars)).isOk()
  t.ok("a pattern that is not text is placed", made)
  const twin = new Twin(world, song)
  const kick = drumNote(Drum.Kick)
  twin.music.play("a")
  for (let n: i32 = 0; n < 8; n++) {
    // While bar n plays, the other one is written: a kick on another sixteenth each time.
    const at = (n % 4) * 12
    const i = n % 2
    if (i >= 0 && i < toI32(bars.length)) {
      const bar = bars[i]
      bar.clear()
      bar.add(at, kick, 0.5)
      bar.add(192, kick, 1.0)
    }
    const from = toF64(n) * 96000.0
    twin.expect(from + toF64(at) * 500.0, Drum.Kick, 0.5)
    twin.run(n === 0 ? 48000.0 : from + 48000.0)
  }
  t.ok("a bar written while the other plays is heard, and nothing past its end is", twin.same())
}

/** Instruments that were not rendered, and a world with no voice left. */
const silences = (t: Suite): void => {
  const world = new SoundWorld(480000)
  const song = new Song(120.0)
  const made = song.track("x", drumKit(), "l").isOk() && song.section("a", 1).isOk() && song.part("a", "x", "k k k k").isOk()
  const music = new Music(world, song)
  music.play("a")
  music.update(96000)
  t.ok("an instrument that is not rendered is silent", made && world.voiceCount() === 0 && REST === -1)
  world.mix(new Array<f32>(256), 128)
  const kit = drumKit()
  kit.renderAll(world)
  while (world.playNote(kit.soundOf(0), 0, SOUND_NOW, 0.01, 0.0, 0.0) >= 0) {}
  const full = new Song(120.0)
  const again = full.track("x", kit, "l").isOk() && full.section("a", 1).isOk() && full.part("a", "x", "k h o h").isOk()
  const other = new Music(world, full)
  other.play("a")
  const before = world.refused()
  other.update(96000)
  t.ok("a world with no voice left refuses the notes and counts them", again && before === 1 && world.refused() === 5)
}

export const sequencer = (t: Suite): void => {
  tenMinutes(t)
  swinging(t)
  missing(t)
  starting(t)
  cutting(t)
  crowds(t)
  placing(t)
  silences(t)
}
