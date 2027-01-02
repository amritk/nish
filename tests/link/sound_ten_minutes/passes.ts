// The two passes of ten minutes, and what is measured in each.
import { Band, Composer, EndlessMusic, fullBand, Mood, Score } from "nish/sound/compose"
import { Instrument } from "nish/sound/instruments"
import { SoundWorld } from "nish/sound/mixer"
import { Bar, Music, Pattern, Song } from "nish/sound/music"
import { DRUMS, fadedGain, fadedLayer, PULSE, PULSE_GAIN, setBar } from "./changes"
import { Side } from "./side"

/** Ten minutes at 48,000 frames a second. */
const TEN_MINUTES: f64 = 28800000.0
const TEMPO: f64 = 101.0
const BEATS: i32 = 4
/** The frames of a bar. No whole number, so the rounding of every note is tried. */
const BAR: f64 = (2880000.0 * 4.0) / 101.0
/** Ten minutes are 252.5 bars. A song holds 256. */
const BARS: i32 = 254
const KEY: i32 = 0
const SEED: i32 = 4
/** A layer fades every five half bars, over two beats. */
const FADE_HALVES: i32 = 5
const FADE_BEATS: f64 = 2.0

/** The most frames in one update. */
const LARGEST: i32 = 2933

/**
 * The frames of the update after one of `size`: a game's frames, and the
 * blocks of an audio device, are never all alike.
 */
const nextSize = (size: i32): i32 => {
  switch (size) {
    case 800:
      return 801
    case 801:
      return 367
    case 367:
      return 1600
    case 1600:
      return 128
    case 128:
      return LARGEST
    default:
      return 800
  }
}

/** What a pass measured. */
export class Heard {
  readonly left: Side = new Side()
  readonly right: Side = new Side()
  /** The furthest a sample was from the song's, on each side. */
  farLeft: f64 = 0.0
  farRight: f64 = 0.0
  /** The frames asked of the mixer, and the furthest its clock was from them. */
  asked: f64 = 0.0
  lost: f64 = 0.0
  /** The furthest `beat()` was from the beat that the clock alone gives. */
  drift: f64 = 0.0
  /** The sounds the mixers had no room for. */
  refused: f64 = 0.0
  /** Whether all that was asked for was there to be played. */
  ready: boolean = false
}

/** Add a player to `song`, at the gain and the place that `EndlessMusic` gives it. */
const addTrack = (song: Song, name: string, instrument: Instrument, gain: f64, pan: f64, bars: Bar[]): boolean =>
  song.track(name, instrument, name, gain, pan).isOk() && song.place("all", name, new Pattern(bars)).isOk()

/** Write the bars of the whole pass into `song`. False when one of its parts does not fit. */
const writeSong = (song: Song, band: Band): boolean => {
  const composer = new Composer(band, Mood.Calm, KEY, SEED, BEATS)
  const bass: Bar[] = []
  const pads: Bar[] = []
  const pulse: Bar[] = []
  const tune: Bar[] = []
  const drums: Bar[] = []
  for (let bar: i32 = 0; bar < BARS; bar++) {
    const score = new Score(BEATS)
    setBar(composer, bar)
    composer.write(score)
    bass.push(score.bass)
    pads.push(score.pads)
    pulse.push(score.pulse)
    tune.push(score.tune)
    drums.push(score.drums)
  }
  return (
    song.section("all", BARS).isOk() &&
    addTrack(song, "bass", band.bass, 0.8, 0.0, bass) &&
    addTrack(song, "pads", band.pads, 0.3, -0.2, pads) &&
    addTrack(song, "pulse", band.pulse, 0.4, 0.35, pulse) &&
    addTrack(song, "tune", band.tune, 0.4, 0.1, tune) &&
    addTrack(song, "drums", band.drums, 0.7, 0.0, drums)
  )
}

/**
 * The beat of the bar that the clock alone gives. A bar starts on the whole
 * frame nearest to its time, and until the mixer is past that frame the bar
 * before it is at its end.
 */
const beatAt = (now: f64): f64 => {
  const bar = Math.max(Math.floor((now - 0.5) / BAR), 0.0)
  return Math.min((now / BAR - bar) * toF64(BEATS), toF64(BEATS))
}

/** The larger of `most` and the distance from `a` to `b`. What is no number is far away. */
const further = (most: f64, a: f64, b: f64): f64 => {
  const far = Math.abs(a - b)
  return far <= most ? most : far >= 0.0 ? far : 9.0
}

/** Hear the first `frames` frames of `live`, and hold them against `song` when there is one. */
const hear = (heard: Heard, live: f32[], song: f32[], frames: i32, compared: boolean): void => {
  for (let i: i32 = 0; i < frames && i < LARGEST; i++) {
    const at = i * 2
    if (at >= 0 && at < toI32(live.length) - 1 && at < toI32(song.length) - 1) {
      const left = toF64(live[at])
      const right = toF64(live[at + 1])
      heard.left.hear(left)
      heard.right.hear(right)
      if (compared) {
        heard.farLeft = further(heard.farLeft, left, toF64(song[at]))
        heard.farRight = further(heard.farRight, right, toF64(song[at + 1]))
      }
    }
  }
}

/**
 * Play ten minutes of `EndlessMusic`.
 *
 * With drums, the same bars play as one song in a world of their own, in step
 * with it: a drum is a click, so there only the song says which clicks belong.
 * Without drums nothing in the music is sharp, and a click is heard as one.
 */
export const play = (withDrums: boolean): Heard => {
  const heard = new Heard()
  const world = new SoundWorld()
  const band = fullBand()
  const composer = new Composer(band, Mood.Calm, KEY, SEED, BEATS)
  const music = new EndlessMusic(world, composer, TEMPO)
  const songWorld = new SoundWorld()
  const songBand = fullBand()
  const song = new Song(TEMPO, BEATS)
  // Before it plays, a fade over no beats is at once.
  heard.ready = band.renderAll(world) && music.fade(PULSE, PULSE_GAIN, 0.0)
  if (withDrums) {
    heard.ready = songBand.renderAll(songWorld) && writeSong(song, songBand) && heard.ready
  } else {
    heard.ready = music.fade(DRUMS, 0.0, 0.0) && heard.ready
  }
  const player = new Music(songWorld, song)
  setBar(composer, 0)
  music.play()
  if (withDrums) {
    heard.ready = player.fade(PULSE, PULSE_GAIN, 0.0) && player.play("all") && heard.ready
  }

  // Two samples a frame of `LARGEST`: a literal, because a length has to be proven.
  const live = new Array<f32>(5866)
  const other = new Array<f32>(5866)
  let half: i32 = 1
  let size: i32 = 800
  while (heard.asked < TEN_MINUTES) {
    // Half a bar ahead of the bar that is to follow: the next bar is written
    // in the update that reaches it.
    if (heard.asked >= (toF64(half) * BAR) / 2.0 && half < 2 * BARS) {
      if (half % 2 !== 0) {
        setBar(composer, half / 2 + 1)
      }
      if (half % FADE_HALVES === 0) {
        const fade = half / FADE_HALVES - 1
        const layer = fadedLayer(fade)
        if (withDrums || layer !== DRUMS) {
          heard.ready = music.fade(layer, fadedGain(fade), FADE_BEATS) && heard.ready
        }
        if (withDrums) {
          heard.ready = player.fade(layer, fadedGain(fade), FADE_BEATS) && heard.ready
        }
      }
      half += 1
    }
    const frames = toI32(Math.min(toF64(size), TEN_MINUTES - heard.asked))
    size = nextSize(size)
    music.update(frames)
    world.mix(live, frames)
    if (withDrums) {
      player.update(frames)
      songWorld.mix(other, frames)
    }
    hear(heard, live, other, frames, withDrums)
    heard.asked += toF64(frames)
    heard.lost = further(heard.lost, world.now(), heard.asked)
    heard.drift = further(heard.drift, music.beat(), beatAt(world.now()))
  }
  heard.refused = toF64(world.refused()) + toF64(songWorld.refused())
  return heard
}
