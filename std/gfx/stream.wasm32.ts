// stream.ts for a page. The wasm32 build compiles this file in its place, and
// it queues blocks in GFX_STREAM_RING for runtime/page-gfx-stream.mjs, which
// plays them and counts the underruns.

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

/** The highest sum the output's limit takes. */
const SUM_MAX: f64 = 4.0

/** A sample as -4 to 4; NaN is 0. */
const heldSample = (v: f64): f64 => {
  // biome-ignore lint/suspicious/noSelfCompare: NaN is the only value that is not itself; Nish has no Number.isNaN
  if (!(v === v)) {
    return 0.0
  }
  return Math.min(Math.max(v, -SUM_MAX), SUM_MAX)
}

/** The frames queued: the ones the page has yet to take, and the ones it holds. */
const queuedFrames = (): i32 => toI32(GFX_STREAM[0] - GFX_STREAM[1] + GFX_STREAM[2])

/** Copies `frames` frames into the ring; whether they fitted. */
const queueFrames = (samples: readonly f32[], frames: i32): boolean => {
  const first: i32 = toI32(GFX_STREAM[0] % toF64(GFX_STREAM_QUEUE_MAX))
  if (first < 0 || first >= GFX_STREAM_QUEUE_MAX || frames < 1 || frames > GFX_STREAM_QUEUE_MAX) {
    return false
  }
  let to: i32 = first * 2
  for (let i: i32 = 0; i < frames * 2; i++) {
    if (to >= 0 && to < 16384 && i < toI32(samples.length)) {
      GFX_STREAM_RING[to] = toF32(heldSample(toF64(samples[i])))
    }
    to = to >= 0 && to < 16383 ? to + 1 : 0
  }
  const pushed: f64 = GFX_STREAM[0] + toF64(frames)
  GFX_STREAM[0] = pushed
  return true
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
export const gfxStreamPush = (samples: readonly f32[], frames: i32): i32 => {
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
  GFX_STREAM[1] = GFX_STREAM[0]
  GFX_STREAM[2] = 0.0
}
