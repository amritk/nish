/**
 * `nish/gfx/stream` — live stereo sound a `nish/gfx` game computes while it
 * runs. Each step the game asks `gfxStreamNeeds` how many frames to make,
 * mixes that many and hands them over with `gfxStreamPush`; they play one
 * after another with no gap. A game that pushes what it is asked for is about
 * 32 ms ahead, and never more than about 100.
 *
 * A frame is a left and a right sample, and a second is `GFX_STREAM_RATE`
 * frames. The stream shares `nish/gfx/audio`'s output: `gfxMute`,
 * `gfxMasterVolume` and its limit apply to it as to the voices.
 *
 * What is queued ahead is the lead. It starts at `GFX_STREAM_LEAD_MIN` frames,
 * and each time the queue runs dry the player hears silence, the underrun is
 * counted and the lead grows by `GFX_STREAM_LEAD_STEP`, up to
 * `GFX_STREAM_LEAD_MAX`. A game that stops pushing runs dry too: call
 * `gfxStreamClose` to stop with no underrun counted, or push silence.
 *
 * With no audio device, and on a page before the first pointer, key or pad
 * press, blocks are dropped in the time they would have taken to play, so a
 * game makes the same ones. Nothing here allocates.
 */
import { GFX_AUDIO } from "nish/gfx/audio"

/** Frames in a second of the stream. */
export const GFX_STREAM_RATE: i32 = 48000
/** Frames in a block: `gfxStreamNeeds` answers a multiple of it. */
export const GFX_STREAM_BLOCK: i32 = 128
/** The lead a run starts with, in frames: 32 ms. */
export const GFX_STREAM_LEAD_MIN: i32 = 1536
/** Frames each underrun adds to the lead. */
export const GFX_STREAM_LEAD_STEP: i32 = 512
/** The longest lead, in frames: 98.7 ms. */
export const GFX_STREAM_LEAD_MAX: i32 = 4736
/** The most frames queued at once: a push past it is refused. */
export const GFX_STREAM_QUEUE_MAX: i32 = 8192

/**
 * The stream's counts: [pushed, taken, held, running, underruns, refused,
 * closes]. A page reads the pushed frames from `GFX_STREAM_RING` and writes
 * `taken`, the frames it has read, and `held`, the ones it has yet to play.
 */
export const GFX_STREAM = new Float64Array(7)
/** The frames a page has yet to take, left then right; native code leaves it empty. */
export const GFX_STREAM_RING = new Float32Array(16384) // 2 * GFX_STREAM_QUEUE_MAX

/** nish-gfx.c's: opens the stream once and sets the device to `gain`; 1 when it reaches a device. */
// biome-ignore lint/style/useNamingConvention: the C symbol's own name
declare function nishgfx_stream_open(gain: f64): i32
/** nish-gfx.c's: queues `frames` frames of `samples`; answers `frames`, or 0. */
// biome-ignore lint/style/useNamingConvention: the C symbol's own name
declare function nishgfx_stream_push(samples: Float32Array, count: u64, frames: i32): i32
/** nish-gfx.c's: the frames pushed and not yet played. */
// biome-ignore lint/style/useNamingConvention: the C symbol's own name
declare function nishgfx_stream_queued(): i32
/** nish-gfx.c's: drops what is queued. */
// biome-ignore lint/style/useNamingConvention: the C symbol's own name
declare function nishgfx_stream_close(): void

/** The frames queued, counting an underrun the first time a running stream has none. */
const queuedFrames = (): i32 => {
  const ahead: i32 = nishgfx_stream_queued()
  if (ahead < 1 && GFX_STREAM[3] !== 0.0) {
    GFX_STREAM[3] = 0.0
    GFX_STREAM[4] += 1.0
  }
  return ahead
}

/** Hands `frames` frames to the device; whether it took them. */
const queueFrames = (samples: Float32Array, frames: i32): boolean => {
  // The runner sets the device's volume after the turn, which this block may not wait for.
  nishgfx_stream_open(GFX_AUDIO[2] !== 0.0 ? 0.0 : 1.0 - GFX_AUDIO[8])
  return nishgfx_stream_push(samples, toU64(samples.length), frames) === frames
}

/** The lead after `underruns` of them. */
const leadOf = (underruns: f64): i32 => {
  const steps: i32 = toI32(Math.min(Math.max(underruns, 0.0), 16.0))
  if (steps < 0 || steps > 16) {
    return GFX_STREAM_LEAD_MAX
  }
  return Math.min(GFX_STREAM_LEAD_MIN + steps * GFX_STREAM_LEAD_STEP, GFX_STREAM_LEAD_MAX)
}

/**
 * How many frames to make and push now to keep the lead.
 *
 * @returns a multiple of `GFX_STREAM_BLOCK`, 0 when enough is queued
 */
export const gfxStreamNeeds = (): i32 => {
  // Read first: finding the queue dry is what grows the lead.
  const ahead: i32 = queuedFrames()
  const lead: i32 = leadOf(GFX_STREAM[4])
  if (ahead < 0 || lead > GFX_STREAM_LEAD_MAX || ahead >= lead) {
    return 0
  }
  return ((lead - ahead + GFX_STREAM_BLOCK - 1) / GFX_STREAM_BLOCK) * GFX_STREAM_BLOCK
}

/**
 * Queues `frames` frames to play after what is already queued. Each sample is
 * held to -4 to 4, which the output's limit bends to within -1 to 1, and a NaN
 * is played as 0.
 *
 * @param samples the frames, left then right: at least `2 * frames` samples
 * @param frames how many of them to queue; any count, not only whole blocks
 * @returns `frames`, or 0 with nothing queued for fewer than one frame, more
 *   than `samples` holds or more than `GFX_STREAM_QUEUE_MAX` has room for
 */
export const gfxStreamPush = (samples: Float32Array, frames: i32): i32 => {
  const ahead: i32 = queuedFrames()
  if (
    frames < 1 ||
    frames > GFX_STREAM_QUEUE_MAX ||
    ahead < 0 ||
    ahead > GFX_STREAM_QUEUE_MAX ||
    frames > GFX_STREAM_QUEUE_MAX - ahead ||
    toI32(samples.length) / 2 < frames ||
    !queueFrames(samples, frames)
  ) {
    GFX_STREAM[5] += 1.0
    return 0
  }
  GFX_STREAM[3] = 1.0
  return frames
}

/**
 * How far ahead the stream keeps itself.
 *
 * @returns frames, `GFX_STREAM_LEAD_MIN` to `GFX_STREAM_LEAD_MAX`
 */
export const gfxStreamLead = (): i32 => {
  queuedFrames()
  return leadOf(GFX_STREAM[4])
}

/**
 * How many times the stream has run dry since the program started.
 *
 * @returns the count, one for each silence however long it lasted
 */
export const gfxStreamUnderruns = (): i32 => {
  queuedFrames()
  return toI32(GFX_STREAM[4])
}

/**
 * How many pushes `gfxStreamPush` refused.
 *
 * @returns the count since the program started
 */
export const gfxStreamRefused = (): i32 => toI32(GFX_STREAM[5])

/**
 * Stops the stream at once and drops what is queued, counting no underrun; the
 * next push starts it again with the same lead. Fade to 0 first, or the cut
 * may click.
 */
export const gfxStreamClose = (): void => {
  GFX_STREAM[3] = 0.0
  GFX_STREAM[6] += 1.0
  nishgfx_stream_close()
}
