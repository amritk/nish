/**
 * `nish/gfx/audio` — the sounds a `nish/gfx` game plays: made once with
 * `nish/synth` (or any samples from -1 to 1), added with `gfxAddSound` or
 * `gfxAddSound32`, and played by id with `gfxPlaySound` on one of
 * `GFX_VOICES` voices, each with its own volume and pan. `gfxPlaySoundWith`
 * also sets how fast the sound runs and a low-pass filter, for a pitch or a
 * sound behind a wall. The voices' sum is held within -1 to 1 by a soft limit that leaves one up to 0.8 as it
 * is, and `gfxMasterVolume` scales it before that limit.
 *
 * The module only writes requests into storage; the runner plays them after
 * each window turn, as it plays `gfxPadRumble`'s: natively through an SDL
 * audio device with one stream per voice, which SDL mixes, and on a page
 * (`nish/page/gfx`) through WebAudio, one `AudioBuffer` per sound and one
 * source per play. A browser starts its audio on the first pointer, key or
 * pad press; with no audio device, under SDL's `dummy` driver or before that
 * press, a play is counted and nothing is heard. `gfxMute` silences both.
 *
 * Every limit is fixed: `GFX_SOUND_MAX` sounds holding at most
 * `GFX_SOUND_SAMPLES_MAX` samples between them, at a rate from
 * `GFX_SOUND_RATE_MIN` to `GFX_SOUND_RATE_MAX`, and `GFX_VOICES` voices
 * playing at once. A sound past a limit is refused, and a play with every
 * voice busy answers `GFX_NO_VOICE`. The module is pure: no capability, no
 * I/O, no clock.
 */

/** How many sounds `gfxAddSound` takes; the next is refused. */
export const GFX_SOUND_MAX: i32 = 64

/** How many samples every sound added holds between them: about 21.8 s at 48 kHz. */
export const GFX_SOUND_SAMPLES_MAX: i32 = 1048576

/** The lowest sample rate `gfxAddSound` takes, in Hz. */
export const GFX_SOUND_RATE_MIN: i32 = 8000

/** The highest sample rate `gfxAddSound` takes, in Hz. */
export const GFX_SOUND_RATE_MAX: i32 = 96000

/** How many sounds play at once: one per voice. */
export const GFX_VOICES: i32 = 24

/** What `gfxAddSound` answers for a sound it refuses. */
export const GFX_NO_SOUND: i32 = -1

/** What `gfxPlaySound` answers when every voice is busy or the sound is unknown. */
export const GFX_NO_VOICE: i32 = -1

/** The words of a sound's record in `GFX_SOUND_TABLE`: [start, length, rate]. */
export const GFX_SOUND_WORDS: i32 = 3

/**
 * The words of a voice's record in `GFX_VOICE_TABLE`: [play, sound, volume,
 * pan, stopped, busy, played, ended, rate, cutoff]. `play` counts the voice's plays from 1;
 * `stopped` is the `play` a `gfxStopSound` ended; `busy` is 1 from a play
 * until the runner finds it done. `played` and `ended` are the runner's: the
 * last `play` it started and the last it stopped. `rate` is how many times its
 * own speed the sound runs at, and `cutoff` its low-pass filter's, in Hz.
 */
export const GFX_VOICE_WORDS: i32 = 10

/**
 * The words of `GFX_AUDIO`: [sounds, samples, muted, plays, stops, silent,
 * loaded, asked, lowered]. `sounds`, `samples`, `muted`, `asked` and `lowered`
 * are the module's: the sounds added, the samples they hold, the mute switch,
 * the stops `gfxStopSound` made since the runner's last turn, and 1 less the
 * master volume, so that storage starting at 0 is full volume. The rest are
 * the runner's: the plays it started, the stops it carried out, the plays nobody
 * heard (muted, no device, or no gesture yet), and the sounds it has taken in.
 */
export const GFX_AUDIO_WORDS: i32 = 9

/** Every sound's samples, end to end, as 32-bit floats from -1 to 1. */
export const GFX_SOUND_POOL = new Float32Array(1048576) // GFX_SOUND_SAMPLES_MAX

/** Each sound's [start, length, rate]: `GFX_SOUND_WORDS` words per sound. */
export const GFX_SOUND_TABLE = new Float64Array(192) // GFX_SOUND_MAX * GFX_SOUND_WORDS

/** Each voice's record: `GFX_VOICE_WORDS` words per voice. */
export const GFX_VOICE_TABLE = new Float64Array(240) // GFX_VOICES * GFX_VOICE_WORDS

/** The sound counts, the mute switch, the master volume and the runner's counters. */
export const GFX_AUDIO = new Float64Array(9) // GFX_AUDIO_WORDS

/** The cutoff in Hz that means no filter, and the highest one kept. */
const GFX_CUTOFF_OPEN: f64 = 20000.0

/** A sample as -1 to 1; NaN is 0. */
const gfxSample = (v: f64): f64 => {
  // biome-ignore lint/suspicious/noSelfCompare: NaN is the only value that is not itself; Nish has no Number.isNaN
  if (!(v === v)) {
    return 0.0
  }
  return Math.min(Math.max(v, -1.0), 1.0)
}

/**
 * Where in `GFX_SOUND_POOL` the next sound's `length` samples start, or
 * `GFX_NO_SOUND` when the module refuses it.
 */
const soundStart = (length: i32, rate: i32): i32 => {
  const id: i32 = toI32(GFX_AUDIO[0])
  const start: i32 = toI32(GFX_AUDIO[1])
  if (length < 1 || rate < GFX_SOUND_RATE_MIN || rate > GFX_SOUND_RATE_MAX) {
    return GFX_NO_SOUND
  }
  if (id < 0 || id >= GFX_SOUND_MAX || start < 0 || start > GFX_SOUND_SAMPLES_MAX) {
    return GFX_NO_SOUND
  }
  return length > GFX_SOUND_SAMPLES_MAX - start ? GFX_NO_SOUND : start
}

/** Records the sound whose samples were just written at `start`, and answers its id. */
const keepSound = (start: i32, length: i32, rate: i32): i32 => {
  const id: i32 = toI32(GFX_AUDIO[0])
  if (
    id < 0 ||
    id >= GFX_SOUND_MAX ||
    start < 0 ||
    start > GFX_SOUND_SAMPLES_MAX ||
    length > GFX_SOUND_SAMPLES_MAX
  ) {
    return GFX_NO_SOUND
  }
  const at: i32 = id * GFX_SOUND_WORDS
  if (at + 2 >= toI32(GFX_SOUND_TABLE.length)) {
    return GFX_NO_SOUND
  }
  GFX_SOUND_TABLE[at] = toF64(start)
  GFX_SOUND_TABLE[at + 1] = toF64(length)
  GFX_SOUND_TABLE[at + 2] = toF64(rate)
  GFX_AUDIO[0] = toF64(id + 1)
  GFX_AUDIO[1] = toF64(start + length)
  return id
}

/**
 * Adds a sound for `gfxPlaySound`: its samples are copied, held to -1 to 1
 * (NaN as 0), and kept for the rest of the run.
 *
 * @param samples the sound, one channel, as `synthTone` makes it
 * @param rate its sample rate in Hz, `GFX_SOUND_RATE_MIN` to `GFX_SOUND_RATE_MAX`
 * @returns the sound's id from 0, or `GFX_NO_SOUND` for no samples, a rate out
 *   of range, a `GFX_SOUND_MAX + 1`th sound or one past `GFX_SOUND_SAMPLES_MAX`
 */
export const gfxAddSound = (samples: readonly f64[], rate: i32): i32 => {
  const length: i32 = toI32(samples.length)
  const start: i32 = soundStart(length, rate)
  if (start < 0 || start > GFX_SOUND_SAMPLES_MAX || length > GFX_SOUND_SAMPLES_MAX) {
    return GFX_NO_SOUND
  }
  for (let i: i32 = 0; i < length; i++) {
    const to: i32 = start + i
    if (to >= 0 && to < GFX_SOUND_SAMPLES_MAX && i < toI32(samples.length)) {
      GFX_SOUND_POOL[to] = toF32(gfxSample(samples[i]))
    }
  }
  return keepSound(start, length, rate)
}

/**
 * `gfxAddSound` for 32-bit samples, which a `Float32Array` also is: the same
 * sound stores the same samples and is refused for the same reasons.
 *
 * @param samples the sound, one channel
 * @param rate its sample rate in Hz, `GFX_SOUND_RATE_MIN` to `GFX_SOUND_RATE_MAX`
 * @returns the sound's id from 0, or `GFX_NO_SOUND` for no samples, a rate out
 *   of range, a `GFX_SOUND_MAX + 1`th sound or one past `GFX_SOUND_SAMPLES_MAX`
 */
export const gfxAddSound32 = (samples: readonly f32[], rate: i32): i32 => {
  const length: i32 = toI32(samples.length)
  const start: i32 = soundStart(length, rate)
  if (start < 0 || start > GFX_SOUND_SAMPLES_MAX || length > GFX_SOUND_SAMPLES_MAX) {
    return GFX_NO_SOUND
  }
  for (let i: i32 = 0; i < length; i++) {
    const to: i32 = start + i
    if (to >= 0 && to < GFX_SOUND_SAMPLES_MAX && i < toI32(samples.length)) {
      GFX_SOUND_POOL[to] = toF32(gfxSample(toF64(samples[i])))
    }
  }
  return keepSound(start, length, rate)
}

/**
 * Plays a sound from the end of this step on a free voice, at its own speed
 * and with no filter. A voice is busy from its play until the sound ends or
 * `gfxStopSound` stops it.
 *
 * @param id a sound `gfxAddSound` answered
 * @param volume its loudness, 0 to 1; NaN is 0 and one past either end is held to it
 * @param pan where it sits, -1 left to 1 right; NaN is the middle
 * @returns the voice playing it, 0 to `GFX_VOICES - 1`, or `GFX_NO_VOICE`
 *   when every voice is busy or `id` names no sound
 */
export const gfxPlaySound = (id: i32, volume: f64, pan: f64): i32 =>
  gfxPlaySoundWith(id, volume, pan, 1.0, GFX_CUTOFF_OPEN)

/**
 * `gfxPlaySound` at a speed and through a low-pass filter: a low `volume` and
 * `cutoffHz` for a sound far off or behind a wall, a `rate` for its pitch.
 * All four are set when the sound starts and hold until it ends.
 *
 * @param id a sound `gfxAddSound` answered
 * @param volume its loudness, 0 to 1; NaN is 0 and one past either end is held to it
 * @param pan where it sits, -1 left to 1 right; NaN is the middle
 * @param rate how many times its own speed it runs at, 0.25 to 4: 2 is an
 *   octave up and half as long; NaN is 1 and one past either end is held to it
 * @param cutoffHz where the filter starts to cut, 20 to 20,000 Hz; 20,000, more
 *   or NaN is no filter
 * @returns the voice playing it, 0 to `GFX_VOICES - 1`, or `GFX_NO_VOICE`
 *   when every voice is busy or `id` names no sound
 */
export const gfxPlaySoundWith = (id: i32, volume: f64, pan: f64, rate: f64, cutoffHz: f64): i32 => {
  if (id < 0 || id >= toI32(GFX_AUDIO[0])) {
    return GFX_NO_VOICE
  }
  for (let voice: i32 = 0; voice < GFX_VOICES; voice++) {
    const at: i32 = voice * GFX_VOICE_WORDS
    if (at < 0 || at + 9 >= toI32(GFX_VOICE_TABLE.length)) {
      return GFX_NO_VOICE
    }
    if (GFX_VOICE_TABLE[at + 5] === 0.0) {
      GFX_VOICE_TABLE[at] = GFX_VOICE_TABLE[at] + 1.0
      GFX_VOICE_TABLE[at + 1] = toF64(id)
      GFX_VOICE_TABLE[at + 2] = volume > 0.0 ? Math.min(volume, 1.0) : 0.0
      // biome-ignore lint/suspicious/noSelfCompare: NaN is the only value that is not itself; Nish has no Number.isNaN
      GFX_VOICE_TABLE[at + 3] = pan === pan ? Math.min(Math.max(pan, -1.0), 1.0) : 0.0
      GFX_VOICE_TABLE[at + 5] = 1.0
      // biome-ignore lint/suspicious/noSelfCompare: NaN is the only value that is not itself; Nish has no Number.isNaN
      GFX_VOICE_TABLE[at + 8] = rate === rate ? Math.min(Math.max(rate, 0.25), 4.0) : 1.0
      GFX_VOICE_TABLE[at + 9] = cutoffHz < GFX_CUTOFF_OPEN ? Math.max(cutoffHz, 20.0) : GFX_CUTOFF_OPEN
      return voice
    }
  }
  return GFX_NO_VOICE
}

/**
 * Stops what a voice plays, from the end of this step, and frees it.
 *
 * @param voice a voice `gfxPlaySound` or `gfxPlaySoundWith` answered
 * @returns false for a voice out of range or one already free
 */
export const gfxStopSound = (voice: i32): boolean => {
  if (voice < 0 || voice >= GFX_VOICES) {
    return false
  }
  const at: i32 = voice * GFX_VOICE_WORDS
  if (at < 0 || at + 9 >= toI32(GFX_VOICE_TABLE.length) || GFX_VOICE_TABLE[at + 5] === 0.0) {
    return false
  }
  GFX_VOICE_TABLE[at + 4] = GFX_VOICE_TABLE[at]
  GFX_VOICE_TABLE[at + 5] = 0.0
  GFX_AUDIO[7] = GFX_AUDIO[7] + 1.0
  return true
}

/**
 * Mutes or unmutes every voice, from the end of this step. A play while
 * muted still takes its voice for the sound's length and is counted.
 *
 * @param on true to mute
 */
export const gfxMute = (on: boolean): void => {
  GFX_AUDIO[2] = on ? 1.0 : 0.0
}

/**
 * Sets how loud every voice together is, from the end of this step: those
 * already playing too. It is 1 until the first call.
 *
 * @param volume 0 to 1; NaN is 0 and one past either end is held to it
 */
export const gfxMasterVolume = (volume: f64): void => {
  const kept: f64 = volume > 0.0 ? Math.min(volume, 1.0) : 0.0
  GFX_AUDIO[8] = 1.0 - kept
}

/**
 * Whether `gfxMute` muted the game.
 *
 * @returns true while muted
 */
export const gfxMuted = (): boolean => GFX_AUDIO[2] !== 0.0

/**
 * How many plays the runner has started, heard or not: what a test reads
 * to see a play reach the device.
 *
 * @returns the plays started since the run began
 */
export const gfxSoundsPlayed = (): i32 => toI32(GFX_AUDIO[3])

/**
 * How many `gfxStopSound` calls that freed a voice the runner has carried
 * out, a stop followed by a play on the same voice in one step included.
 *
 * @returns the stops carried out since the run began
 */
export const gfxSoundsStopped = (): i32 => toI32(GFX_AUDIO[4])

/**
 * How many plays nobody heard: muted, with no audio device, or on a page
 * before its first press.
 *
 * @returns the silent plays since the run began
 */
export const gfxSoundsSilent = (): i32 => toI32(GFX_AUDIO[5])
