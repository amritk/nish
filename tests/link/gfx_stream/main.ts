// WP112 S2: the parts of nish/gfx/stream that need no device, on the page's
// half of it. The program plays the page itself: it takes frames, holds them
// and counts an underrun by writing GFX_STREAM as runtime/page-gfx-stream.mjs
// does. The file is imported by its path because the harness runs a native
// build, where nish/gfx/stream is the half that needs SDL.
import {
  GFX_STREAM,
  GFX_STREAM_BLOCK,
  GFX_STREAM_LEAD_MAX,
  GFX_STREAM_LEAD_MIN,
  GFX_STREAM_LEAD_STEP,
  GFX_STREAM_QUEUE_MAX,
  GFX_STREAM_RATE,
  GFX_STREAM_RING,
  gfxStreamClose,
  gfxStreamLead,
  gfxStreamNeeds,
  gfxStreamPush,
  gfxStreamRefused,
  gfxStreamUnderruns,
} from "../../../std/gfx/stream.wasm32"

// At module level, where a game keeps the block it fills each step.
const block = new Float32Array(16386) // one frame more than GFX_STREAM_QUEUE_MAX

const check = (name: string, got: f64, want: f64): void => {
  console.log(got === want ? `ok ${name}` : `FAIL ${name}: got ${got}, want ${want}`)
}

const count = (name: string, got: i32, want: i32): void => check(name, toF64(got), toF64(want))

export const main = (): i32 => {
  // The lead: 20 to 33 ms at first, a step an underrun, never past 100 ms.
  count("first lead", gfxStreamLead(), GFX_STREAM_LEAD_MIN)
  check("first lead is 32 ms", (toF64(gfxStreamLead()) * 1000.0) / toF64(GFX_STREAM_RATE), 32.0)
  count("needs the whole lead", gfxStreamNeeds(), GFX_STREAM_LEAD_MIN)
  for (let i: i32 = 1; i <= 6; i++) {
    GFX_STREAM[4] = toF64(i)
    count(`lead after ${i}`, gfxStreamLead(), GFX_STREAM_LEAD_MIN + i * GFX_STREAM_LEAD_STEP)
  }
  GFX_STREAM[4] = 7.0
  count("lead at its limit", gfxStreamLead(), GFX_STREAM_LEAD_MAX)
  count("needs at the limit", gfxStreamNeeds(), GFX_STREAM_LEAD_MAX)
  GFX_STREAM[4] = 1000000.0
  count("lead stays there", gfxStreamLead(), GFX_STREAM_LEAD_MAX)
  count("underruns read back", gfxStreamUnderruns(), 1000000)
  GFX_STREAM[4] = 0.0

  // Refusals queue nothing and are counted.
  count("no frames", gfxStreamPush(block, 0), 0)
  count("negative frames", gfxStreamPush(block, -1), 0)
  count("past the samples", gfxStreamPush([toF32(1.0), toF32(1.0), toF32(1.0)], 2), 0)
  count("past the queue", gfxStreamPush(block, GFX_STREAM_QUEUE_MAX + 1), 0)
  count("refused", gfxStreamRefused(), 4)
  check("nothing queued", GFX_STREAM[0], 0.0)

  // A bad sample is held, not passed on.
  const zero: f64 = 0.0
  const bad: f32[] = [toF32(zero / zero), toF32(1.0 / zero), toF32(-1.0 / zero), toF32(9.0), toF32(-4.5), toF32(0.25)]
  count("three frames", gfxStreamPush(bad, 3), 3)
  const held: f64[] = [0.0, 4.0, -4.0, 4.0, -4.0, 0.25]
  for (let i: i32 = 0; i < toI32(held.length); i++) {
    if (i >= 0 && i < 16384) {
      check(`sample ${i}`, toF64(GFX_STREAM_RING[i]), held[i])
    }
  }

  // The lead's arithmetic: whole blocks, less what is queued and held.
  count("needs a whole block", gfxStreamNeeds(), GFX_STREAM_LEAD_MIN)
  GFX_STREAM[1] = GFX_STREAM[0]
  GFX_STREAM[2] = toF64(GFX_STREAM_LEAD_MIN - 1)
  count("needs one block for one frame", gfxStreamNeeds(), GFX_STREAM_BLOCK)
  GFX_STREAM[2] = toF64(GFX_STREAM_LEAD_MIN)
  count("needs none", gfxStreamNeeds(), 0)

  // A full queue refuses the next frame, and the ring wraps.
  count("fills the queue", gfxStreamPush(block, GFX_STREAM_QUEUE_MAX - GFX_STREAM_LEAD_MIN), GFX_STREAM_QUEUE_MAX - GFX_STREAM_LEAD_MIN)
  count("one frame more", gfxStreamPush(block, 1), 0)
  GFX_STREAM[1] = 8190.0
  GFX_STREAM[0] = 8190.0
  GFX_STREAM[2] = 0.0
  const ramp: f32[] = [toF32(0.125), toF32(0.25), toF32(0.375), toF32(0.5), toF32(0.625), toF32(0.75)]
  count("wraps", gfxStreamPush(ramp, 3), 3)
  check("last of the ring", toF64(GFX_STREAM_RING[16383]), 0.5)
  check("first of the ring", toF64(GFX_STREAM_RING[0]), 0.625)
  check("second of the ring", toF64(GFX_STREAM_RING[1]), 0.75)

  // A close drops the queue and counts no underrun.
  check("running", GFX_STREAM[3], 1.0)
  GFX_STREAM[2] = 100.0
  gfxStreamClose()
  check("stopped", GFX_STREAM[3], 0.0)
  check("closed once", GFX_STREAM[6], 1.0)
  check("all taken", GFX_STREAM[1], 8193.0)
  check("none held", GFX_STREAM[2], 0.0)
  count("needs the lead again", gfxStreamNeeds(), GFX_STREAM_LEAD_MIN)
  count("no underrun", gfxStreamUnderruns(), 0)
  return 0
}
