// The player: what a composer writes, heard bar after bar. What it should
// sound like is a song of the same bars, written beforehand and played by
// `nish/sound/music`.
import { Band, Composer, EndlessMusic, fullBand, Mood, Score } from "nish/sound/compose"
import { Instrument } from "nish/sound/instruments"
import { SoundWorld } from "nish/sound/mixer"
import { Bar, Music, Pattern, Song } from "nish/sound/music"
import { Suite } from "nish/testing"
import { badSamples, sampleAt } from "../sound_measure"
import { textFrom, writeBars } from "./reading"

/** 240 beats a minute: a bar of four beats is one second. */
const FAST: f64 = 240.0
const SECOND: i32 = 48000
/** The most that rounding makes two sums of one set of notes differ by. */
const ROUNDING: f64 = 0.00001

/** A band in a world of its own. */
class Stage {
  readonly world: SoundWorld = new SoundWorld()
  readonly band: Band = fullBand()
  readonly rendered: boolean

  constructor() {
    this.rendered = this.band.renderAll(this.world)
  }
}

/** Mix the next `part` frames, and add the left ear's samples to `out`. */
const collect = (world: SoundWorld, block: f32[], part: i32, out: f32[]): void => {
  world.mix(block, part)
  for (let i: i32 = 0; i < 192000 && i < toI32(block.length) && i / 2 < part; i += 2) {
    out.push(block[i])
  }
}

/** Mix `frames`, in frames of `size`, and give the left ear's samples. */
const listen = (world: SoundWorld, music: EndlessMusic, frames: i32, size: i32): f32[] => {
  const out: f32[] = []
  const block = new Array<f32>(192000)
  while (toI32(out.length) < frames) {
    const left = toF64(frames) - toF64(out.length)
    const part = left < toF64(size) ? toI32(left) : size
    music.update(part)
    collect(world, block, part, out)
  }
  return out
}

/** How far two sounds are from each other. */
const apart = (a: f32[], b: f32[]): f64 => {
  let far: f64 = a.length === b.length ? 0.0 : 9.0
  for (let i: i32 = 0; i < toI32(a.length); i++) {
    far = Math.max(far, Math.abs(sampleAt(a, i) - sampleAt(b, i)))
  }
  return far
}

/** The loudest sample from `from` to the end. */
const loudest = (a: f32[], from: i32): f64 => {
  let most: f64 = 0.0
  for (let i = from; i < toI32(a.length); i++) {
    most = Math.max(most, Math.abs(sampleAt(a, i)))
  }
  return most
}

/** Add a player to `song` with its part, or with no gain at all when it is the one called `quiet`. */
const track = (song: Song, name: string, instrument: Instrument, gain: f64, pan: f64, bars: Bar[], quiet: string): boolean =>
  song.track(name, instrument, name, name === quiet ? 0.0 : gain, pan).isOk() && song.place("all", name, new Pattern(bars)).isOk()

/**
 * What these bars sound like as a song. A note that is cut stops at the next
 * update, so the song has its updates where the music it is held against has
 * them: `size` frames apart, and one at every multiple of `piece`. The player
 * called `quiet` is not heard.
 */
const asSong = (scores: Score[], beats: i32, tempo: f64, frames: i32, piece: i32, size: i32, quiet: string = ""): f32[] => {
  const { world, band } = new Stage()
  const song = new Song(tempo, beats)
  const bass: Bar[] = []
  const pads: Bar[] = []
  const pulse: Bar[] = []
  const tune: Bar[] = []
  const drums: Bar[] = []
  for (const score of scores) {
    bass.push(score.bass)
    pads.push(score.pads)
    pulse.push(score.pulse)
    tune.push(score.tune)
    drums.push(score.drums)
  }
  const out: f32[] = []
  if (
    !song.section("all", toI32(scores.length)).isOk() ||
    !track(song, "bass", band.bass, 0.8, 0.0, bass, quiet) ||
    !track(song, "pads", band.pads, 0.3, -0.2, pads, quiet) ||
    !track(song, "pulse", band.pulse, 0.4, 0.35, pulse, quiet) ||
    !track(song, "tune", band.tune, 0.4, 0.1, tune, quiet) ||
    !track(song, "drums", band.drums, 0.7, 0.0, drums, quiet)
  ) {
    return out
  }
  const music = new Music(world, song)
  music.play("all")
  const block = new Array<f32>(192000)
  let left: f64 = 0.0
  while (toI32(out.length) < frames) {
    left = left > 0.0 ? left : toF64(piece)
    const part = left < toF64(size) ? toI32(left) : size
    music.update(part)
    collect(world, block, part, out)
    left -= toF64(part)
  }
  return out
}

const follows = (t: Suite): void => {
  const twin = new Composer(fullBand(), Mood.Action, 9, 4)
  const scores: Score[] = []
  const levels: f64[] = [0.2, 1.0, 0.6, 0.0, 0.8, 0.9]
  for (const level of levels) {
    twin.setTension(level)
    for (const score of writeBars(twin, 1)) {
      scores.push(score)
    }
  }
  const frames: i32 = 6 * SECOND
  let heard: f64 = 0.0
  for (const size of [128, 800, 1601, 8000]) {
    const wanted = asSong(scores, 4, FAST, frames, SECOND / 2, size)
    heard = loudest(wanted, 5 * SECOND) + toF64(badSamples(wanted))
    const stage = new Stage()
    const composer = new Composer(stage.band, Mood.Action, 9, 4)
    const music = new EndlessMusic(stage.world, composer, FAST)
    composer.setTension(0.2)
    music.play()
    const got: f32[] = []
    for (let i: i32 = 0; i < 6; i++) {
      // Half a bar on, the next bar's tension.
      for (const sample of listen(stage.world, music, SECOND / 2, size)) {
        got.push(sample)
      }
      composer.setTension(i + 1 < toI32(levels.length) && i >= 0 ? levels[i + 1] : 0.0)
      for (const sample of listen(stage.world, music, SECOND / 2, size)) {
        got.push(sample)
      }
    }
    t.nearF64(`in frames of ${size} each bar has the tension from before it`, apart(got, wanted), 0.0, ROUNDING)
  }
  t.ok("and there is something to hear", heard > 0.05 && heard < 1.0)
}

/** The music `long` plays, in bars of one beat. */
const victory = (band: Band, tension: f64): Composer => {
  const composer = new Composer(band, Mood.Victory, 2, 6, 1)
  composer.setTension(tension)
  return composer
}

/** How far that music, in updates of `size` frames, is from a song of its first `bars` bars. */
const drift = (tension: f64, bars: i32, frames: i32, size: i32): f64 => {
  const wanted = asSong(writeBars(victory(fullBand(), tension), bars), 1, 347.0, frames, frames, size)
  const { world, band } = new Stage()
  const music = new EndlessMusic(world, victory(band, tension), 347.0)
  music.play()
  return apart(listen(world, music, frames, size), wanted)
}

/** A bar that is no whole number of frames, over two hundred times, and an update longer than many bars. */
const long = (t: Suite): void => {
  t.nearF64("two hundred bars later it is still on the beat", drift(0.7, 250, 42 * SECOND, 799), 0.0, ROUNDING)
  // Every frame ends an update, so a bar has to be ready on the very one it starts.
  t.nearF64("in updates of one frame no bar is late", drift(0.7, 6, 36000, 1), 0.0, ROUNDING)
  t.nearF64("one update can pass many bars", drift(0.3, 20, 2 * SECOND, 2 * SECOND), 0.0, ROUNDING)
}

const controls = (t: Suite): void => {
  const { world, band, rendered } = new Stage()
  t.ok("the usual band fits in the usual world", rendered)
  const composer = new Composer(band, Mood.Dark, 0, 2)
  composer.setTension(1.0)
  const music = new EndlessMusic(world, composer, FAST)
  t.ok("it is silent until it is played", !music.playing() && loudest(listen(world, music, 4800, 800), 0) === 0.0)
  t.eqF64("and on no beat", music.beat(), 0.0)
  music.play()
  t.ok("it plays from then", music.playing())
  listen(world, music, 30000, 800)
  t.nearF64("it says which beat it is on", music.beat(), 2.5, 0.001)
  music.stop()
  t.ok("it stops", !music.playing() && loudest(listen(world, music, 4800, 800), 480) === 0.0)
  t.ok("and stays so", !music.playing() && loudest(listen(world, music, 2 * SECOND, 800), 0) === 0.0)
  music.play()
  const again = listen(world, music, 4800, 800)
  t.ok("it can be played again, at once", loudest(again, 0) > 0.05 && Math.abs(music.beat() - 0.4) < 0.001)
  let known = true
  for (const name of ["bass", "pads", "pulse", "tune", "drums"]) {
    known = music.fade(name, 0.0, 0.0) && known
  }
  t.ok("each player is a layer", known && !music.fade("choir", 0.0, 0.0))
  // A fade ends on a beat, and the next is under 12,000 frames off.
  t.ok("that can be faded", loudest(listen(world, music, SECOND, 800), 12800) === 0.0 && music.playing())
}

/** Fade each player out by its name, and hold what is left against a song without that player. */
const fades = (t: Suite): void => {
  const frames: i32 = 2 * SECOND
  const full = new Composer(fullBand(), Mood.Dark, 0, 2)
  full.setTension(1.0)
  const scores = writeBars(full, 2)
  const all = asSong(scores, 4, FAST, frames, frames, 800)
  for (const name of ["bass", "pads", "pulse", "tune", "drums"]) {
    const { world, band } = new Stage()
    const composer = new Composer(band, Mood.Dark, 0, 2)
    composer.setTension(1.0)
    const music = new EndlessMusic(world, composer, FAST)
    // Before it plays there is no beat to wait for.
    music.fade(name, 0.0, 0.0)
    music.play()
    const got = listen(world, music, frames, 800)
    const left = apart(got, asSong(scores, 4, FAST, frames, frames, 800, name))
    t.ok(`${name} fades that player and no other`, left < ROUNDING && apart(got, all) > 0.01)
  }
}

const gaps = (t: Suite): void => {
  const { world, band } = new Stage()
  const composer = new Composer(band, Mood.Action, 0, 2)
  composer.setTension(1.0)
  const music = new EndlessMusic(world, composer, FAST)
  music.play()
  listen(world, music, 24000, 800)
  const block = new Array<f32>(96000)
  world.mix(block, 4800)
  listen(world, music, 800, 800)
  t.nearF64("a short pause of the game changes nothing", music.beat(), 29600.0 / 12000.0, 0.001)
  world.mix(block, 30000)
  const after = listen(world, music, 800, 800)
  t.nearF64("after a long one the next bar starts at once", music.beat(), 800.0 / 12000.0, 0.001)
  t.ok("and is heard", loudest(after, 0) > 0.05)
  music.stop()
  world.mix(block, 30000)
  music.update(800)
  t.ok("a stopped one stays stopped", !music.playing())
}

const tempos = (t: Suite): void => {
  const { world, band } = new Stage()
  const calm = new Composer(band, Mood.Calm, 0, 2)
  const none: f64[] = [0.0, -5.0, 0.0 / 0.0]
  for (const tempo of none) {
    const music = new EndlessMusic(world, calm, tempo)
    music.play()
    listen(world, music, SECOND, 800)
    t.nearF64(`with a tempo of ${tempo} it takes the mood's`, music.beat(), 76.0 / 60.0, 0.001)
    music.stop()
  }
  const slow = new EndlessMusic(world, calm, 1.0, 11)
  slow.play()
  listen(world, slow, SECOND, 800)
  t.nearF64("no tempo is under 20", slow.beat(), 20.0 / 60.0, 0.001)
  slow.stop()
  const fast = new EndlessMusic(world, calm, 1.0 / 0.0, 2147483647)
  fast.play()
  listen(world, fast, 6000, 800)
  t.nearF64("or over 400", fast.beat(), 400.0 / 480.0, 0.001)
  fast.stop()
  const low = new EndlessMusic(world, calm, 0.0, -2147483648)
  low.play()
  low.update(-5)
  low.update(2147483647)
  t.ok("an update of any length is safe", low.playing())
}

/** How loud a band's music is, on layers from `first`, with one of the world's layers turned down. */
const without = (first: i32, layer: i32): f64 => {
  const { world, band } = new Stage()
  const composer = new Composer(band, Mood.Dark, 0, 2)
  composer.setTension(1.0)
  const music = new EndlessMusic(world, composer, FAST, first)
  world.fadeLayer(layer, 0.0, 0.0)
  music.play()
  return loudest(listen(world, music, SECOND, 800), 0)
}

const firstLayers = (t: Suite): void => {
  let own = true
  let other = true
  const all = without(3, 0)
  for (let layer: i32 = 0; layer < 16; layer++) {
    const heard = without(3, layer)
    own = own && (layer < 3 || layer > 7 || heard !== all)
    other = other && ((layer >= 3 && layer <= 7) || heard === all)
  }
  t.ok("the players are on five layers from the first one", own)
  t.ok("and on no other", other && all > 0.05)
  let held = true
  for (let layer: i32 = 0; layer < 16; layer++) {
    held = held && without(2147483647, layer) === without(11, layer)
    held = held && without(-2147483648, layer) === without(0, layer)
  }
  t.ok("a first layer too high or too low is the nearest with room for all", held && without(11, 15) !== all && without(0, 0) !== all)
}

/** Whether updates that end on the frame the second bar starts on, which have none of it in them, write one bar. */
const waits = (beats: i32, tempo: f64, frames: i32, size: i32): boolean => {
  const { world, band } = new Stage()
  const composer = new Composer(band, Mood.Bright, 0, 2, beats)
  const twin = new Composer(band, Mood.Bright, 0, 2, beats)
  const music = new EndlessMusic(world, composer, tempo)
  music.play()
  listen(world, music, frames, size)
  writeBars(twin, 1)
  return textFrom(composer, 3) === textFrom(twin, 3)
}

const inTime = (t: Suite): void => {
  const { world, band } = new Stage()
  const composer = new Composer(band, Mood.Bright, 0, 2)
  const twin = new Composer(band, Mood.Bright, 0, 2)
  const music = new EndlessMusic(world, composer, FAST)
  music.play()
  listen(world, music, SECOND - 800, 800)
  writeBars(twin, 1)
  t.ok("no bar is written before it is needed", textFrom(composer, 3) === textFrom(twin, 3))
  t.ok("nor by an update that ends where a bar of 4 starts", waits(4, FAST, SECOND, 800))
  // At 347 beats a minute a bar of one beat is 8,299.7 frames, so it starts on frame 8,300.
  t.ok("nor by an update that ends where a bar of 1 starts", waits(1, 347.0, 8300, 100))
  // Started between an update and its mix, a bar begins where the update ended.
  const second = new Composer(band, Mood.Bright, 0, 2)
  const other = new Composer(band, Mood.Bright, 0, 2)
  const again = new EndlessMusic(world, second, FAST)
  again.play()
  again.update(SECOND / 2)
  again.play()
  again.update(SECOND + 800)
  writeBars(other, 2)
  t.ok("not even when it starts over in the middle of one", textFrom(second, 3) === textFrom(other, 3))
}

export const playing = (t: Suite): void => {
  follows(t)
  long(t)
  controls(t)
  fades(t)
  gaps(t)
  tempos(t)
  firstLayers(t)
  inTime(t)
}
