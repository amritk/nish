// What nish/gfx/bloom declares, records and refuses (WP113 S6), without a
// device: what tests/gfx/checks/bloom.js reads. It stands in for the runner,
// so it runs wherever a native program does. Every line is one rule: what the
// calls the rule allows answered, then what each call it refuses did. A
// recorded call's answer is the target it gave, or -1, and whether the frame
// was still ready after it. The program prints and compares nothing.
import { gfxBloom, gfxBloomSetup } from "nish/gfx/bloom"
import {
  GFX_FORMAT_DEPTH24,
  GFX_FORMAT_NONE,
  GFX_FORMAT_RGBA8,
  GFX_FORMAT_RGBA16F,
  GFX_LOAD_CLEAR,
  GFX_MAX_SHADER_BYTES,
  GFX_MAX_SHADERS,
  GFX_PASS_BYTES_AT,
  GFX_PASS_DRAWS_AT,
  GFX_PASS_SHADERS_AT,
  GFX_PASS_STATE,
  GFX_PASS_TARGETS,
  GFX_PASS_TARGETS_AT,
  GFX_PASS_UNIFORMS,
  GFX_TARGET_SCENE,
  GFX_TARGET_WINDOW,
  gfxBind,
  gfxDraw,
  gfxPass,
  gfxPassBeginFrame,
  gfxPassesReady,
  gfxPassReset,
  gfxPassSceneFormat,
  gfxPassSceneSize,
  gfxPassShaderBuilt,
  gfxPassWindow,
  gfxShader,
  gfxTarget,
  gfxTargetDepth,
  gfxTargetScaled,
  gfxTargetWith,
  GfxTargetDesc,
  gfxUniform,
} from "nish/gfx/pass"
import { setRenderDivisor } from "nish/gfx/scale"

const WGSL: string = "// nish/gfx reads no WGSL: any text declares"
// Spelled here rather than imported, so one that moves fails a check instead
// of moving the test with it.
/** The numbers a target keeps: its width, its height and its divisor first. */
const TARGET_FLOATS: i32 = 7
/** The numbers of one draw's uniform block. */
const SLOT_FLOATS: i32 = 64
const NAN: f64 = 0.0 / 0.0

/** "1" for true and "0" for false. */
const digit = (answer: boolean): string => (answer ? "1" : "0")

/** The targets and the shaders the app has declared. */
const declared = (): string => `${GFX_PASS_STATE[GFX_PASS_TARGETS_AT]}t${GFX_PASS_STATE[GFX_PASS_SHADERS_AT]}s`

/** Forgets every target and shader, and stands in for a runner with a 64 by 36 scene. */
const fresh = (): void => {
  gfxPassReset()
  gfxPassSceneFormat(GFX_FORMAT_RGBA8)
  gfxPassSceneSize(64, 36)
  gfxPassWindow(100, 50, 0)
}

/** `count` shaders of the program's own. */
const shaders = (count: i32): void => {
  for (let i: i32 = 0; i < count; i++) {
    gfxShader(WGSL, GFX_FORMAT_RGBA8)
  }
}

/** `count` targets of the program's own. */
const targets = (count: i32): void => {
  for (let i: i32 = 0; i < count; i++) {
    gfxTarget(8, 8, GFX_FORMAT_RGBA8)
  }
}

/** Answers for the device that every shader built. */
const build = (): void => {
  for (let i: i32 = 0; i < GFX_MAX_SHADERS; i++) {
    gfxPassShaderBuilt(i, true, [])
  }
}

/** Blooms `source` in a new frame: the target it answered, and whether the frame is ready. */
const bloomed = (source: i32, threshold: f64): string => {
  gfxPassBeginFrame(1.0)
  const glow: i32 = gfxBloom(source, threshold)
  return `${glow}:${digit(gfxPassesReady())}`
}

/** An app with a source to bloom and `levels` levels, built. */
const app = (levels: i32): i32 => {
  fresh()
  const source: i32 = gfxTargetScaled(1, GFX_FORMAT_RGBA16F)
  gfxBloomSetup(levels)
  build()
  return source
}

/** Whether a new app's setup takes `levels`. */
const takes = (levels: i32): string => {
  fresh()
  return digit(gfxBloomSetup(levels))
}

const setups = (): void => {
  console.log(`levels ${takes(1)} ${takes(5)} ${takes(0)} ${takes(6)} ${takes(-1)}`)

  const made: string[] = []
  for (let levels: i32 = 1; levels <= 5; levels++) {
    const source: i32 = app(levels)
    const answer: string = bloomed(source, 1.0)
    made.push(`${declared()}${GFX_PASS_STATE[GFX_PASS_DRAWS_AT]}d ${answer}`)
  }
  console.log(`declares ${made.join(" ")}`)

  app(3)
  console.log(`second setup ${digit(gfxBloomSetup(2))} ${declared()}`)

  fresh()
  targets(3)
  const fits: string = digit(gfxBloomSetup(5))
  fresh()
  targets(4)
  const over: string = `${digit(gfxBloomSetup(5))} ${declared()}`
  console.log(`targets left ${fits} ${over} ${digit(gfxBloomSetup(4))} ${declared()}`)

  fresh()
  shaders(30)
  const last: string = digit(gfxBloomSetup(1))
  fresh()
  shaders(31)
  console.log(`shaders left ${last} ${digit(gfxBloomSetup(1))} ${declared()}`)
}

/**
 * What a setup answers and declares in an app whose own shader, made of `long`,
 * has left `left` of the bytes WGSL is kept in, and what a bloom does after it.
 */
const withBytes = (long: string, left: f64): string => {
  fresh()
  const source: i32 = gfxTarget(8, 8, GFX_FORMAT_RGBA16F)
  gfxShader(long.substring(0, toI32(toF64(GFX_MAX_SHADER_BYTES) - left)), GFX_FORMAT_RGBA8)
  const answer: string = digit(gfxBloomSetup(1))
  build()
  return `${answer} ${declared()} ${bloomed(source, 1.0)}`
}

/** With just room for the bloom's two shaders, with a byte less, which the first alone fits, and with next to none. */
const bytes = (): void => {
  const lines: string[] = []
  for (let i: i32 = 0; i < 1024; i++) {
    lines.push("// 64 bytes of a comment, so that 1024 of them are all there is\n")
  }
  const long: string = lines.join("")
  fresh()
  gfxBloomSetup(1)
  const both: f64 = GFX_PASS_STATE[GFX_PASS_BYTES_AT]
  build()
  console.log(`bytes left ${withBytes(long, both)}, ${withBytes(long, both - 1.0)}, ${withBytes(long, 64.0)}`)
}

const sources = (): void => {
  fresh()
  const alone: i32 = gfxTarget(8, 8, GFX_FORMAT_RGBA16F)
  console.log(`no setup ${bloomed(alone, 1.0)}`)

  const source: i32 = app(3)
  const desc = new GfxTargetDesc()
  desc.format = GFX_FORMAT_NONE
  desc.depthFormat = GFX_FORMAT_DEPTH24
  const deep: i32 = gfxTargetWith(desc)
  const lit: i32 = gfxTargetDepth(8, 8, GFX_FORMAT_RGBA8)
  console.log(`source ${bloomed(source, 1.0)} ${bloomed(lit, 1.0)} ${bloomed(GFX_TARGET_SCENE, 1.0)}`)
  console.log(`source of its own ${bloomed(1, 1.0)} ${bloomed(3, 1.0)}`)
  console.log(`source unknown ${bloomed(-1, 1.0)} ${bloomed(7, 1.0)} ${bloomed(deep, 1.0)} ${bloomed(GFX_TARGET_WINDOW, 1.0)}`)
  console.log(`threshold ${bloomed(source, 0.0)} ${bloomed(source, 65504.0)} ${bloomed(source, -0.5)} ${bloomed(source, 65505.0)} ${bloomed(source, NAN)}`)
}

/** Blooms with five levels after `before` draws of the program's own. */
const after = (before: i32): string => {
  const source: i32 = app(5)
  const own: i32 = gfxShader(WGSL, GFX_FORMAT_RGBA8)
  build()
  gfxPassBeginFrame(1.0)
  gfxPass(GFX_TARGET_SCENE, GFX_LOAD_CLEAR, 0.0, 0.0, 0.0, 1.0)
  for (let i: i32 = 0; i < before; i++) {
    gfxDraw(own, 3)
  }
  const glow: i32 = gfxBloom(source, 1.0)
  return `${glow}:${digit(gfxPassesReady())}`
}

/** Number `index` of recorded draw `draw`'s uniform block. */
const recorded = (draw: i32, index: i32): f64 => {
  if (draw < 0 || draw >= 64 || index < 0 || index >= SLOT_FLOATS) {
    return -1.0
  }
  const at: i32 = draw * SLOT_FLOATS + index
  return at >= 0 && at < toI32(GFX_PASS_UNIFORMS.length) ? toF64(GFX_PASS_UNIFORMS[at]) : -1.0
}

const draws = (): void => {
  console.log(`draws left ${after(55)} ${after(56)}`)

  // The program's own numbers, set before the bloom, reach the draw after it,
  // and each level's threshold is its own draw's.
  const source: i32 = app(2)
  const own: i32 = gfxShader(WGSL, GFX_FORMAT_RGBA8)
  build()
  gfxPassBeginFrame(1.0)
  gfxUniform(0, 11.0)
  gfxUniform(4, 12.0)
  const glow: i32 = gfxBloom(source, 3.0)
  gfxPass(GFX_TARGET_SCENE, GFX_LOAD_CLEAR, 0.0, 0.0, 0.0, 1.0)
  gfxBind(1, glow)
  gfxDraw(own, 3)
  console.log(`uniforms ${toI32(recorded(3, 0))} ${toI32(recorded(3, 4))} thresholds ${toI32(recorded(0, 4))} ${toI32(recorded(1, 4))} ${toI32(recorded(2, 4))}`)
}

/** A second bloom in one frame: the target each answers, and the source and threshold the first level reads for each. */
const twice = (): void => {
  const source: i32 = app(1)
  gfxPassBeginFrame(1.0)
  const one: i32 = gfxBloom(source, 1.0)
  const two: i32 = gfxBloom(GFX_TARGET_SCENE, 2.0)
  console.log(`twice ${one} ${two} thresholds ${recorded(0, 4)} ${recorded(1, 4)} ready ${digit(gfxPassesReady())}`)
}

const apps = (): void => {
  app(3)
  fresh()
  const source: i32 = gfxTargetScaled(1, GFX_FORMAT_RGBA16F)
  const before: string = bloomed(source, 1.0)
  // Shaders of the program's own under the ids the last app's bloom had.
  shaders(2)
  build()
  const others: string = bloomed(source, 1.0)
  const again: string = digit(gfxBloomSetup(2))
  build()
  console.log(`second app ${before} ${others} ${again} ${bloomed(source, 1.0)}`)
}

/** Number `index` of target `id`: its width, its height or its divisor. */
const sized = (id: i32, index: i32): f64 => {
  if (id < 0 || id >= 8 || index < 0 || index >= TARGET_FLOATS) {
    return 1.0
  }
  const at: i32 = id * TARGET_FLOATS + index
  return at >= 0 && at < toI32(GFX_PASS_TARGETS.length) ? toF64(GFX_PASS_TARGETS[at]) : 1.0
}

/** The texels of target `id`'s side that a frame of `active` scene pixels draws. */
const drawn = (id: i32, side: i32, active: f64): f64 =>
  Math.min(Math.max(Math.ceil(active / sized(id, 2)), 1.0), sized(id, side))

/**
 * Whether the last texel each draw may read is one the frame drew, over scene
 * sizes, every scale the runner takes and every render divisor, with the scale
 * the page gives a frame and the one a native window does: how many draws
 * read past it, and how many stop short of it by more than the scene's shape
 * allows, or before the first texel. At full size a draw that stops short at
 * all is counted.
 */
const clamps = (): void => {
  const source: i32 = app(5)
  let past: f64 = 0.0
  let short: f64 = 0.0
  let whole: f64 = 0.0
  let read: f64 = 0.0
  for (let run: i32 = 0; run < 8; run++) {
    const page: boolean = run >= 4
    const divisor: i32 = page ? run - 3 : run + 1
    setRenderDivisor(divisor)
    const d: f64 = toF64(divisor)
    for (let width: i32 = 16; width <= 330; width += 7) {
      for (let height: i32 = 1; height <= 200; height += 11) {
        gfxPassSceneSize(width, height)
        for (let sixteenths: i32 = 1; sixteenths <= 16; sixteenths++) {
          // The sides the scale leaves, and then the divisor's share of them,
          // which the page gives as the scale only after rounding it up.
          const scale: f64 = toF64(sixteenths) / 16.0
          const side: f64 = Math.max(Math.floor(toF64(width) * scale), 1.0) / d
          const across: f64 = Math.ceil(side)
          const down: f64 = Math.ceil(Math.max(Math.floor(toF64(height) * scale), 1.0) / d)
          gfxPassBeginFrame((page ? across : side) / toF64(width))
          gfxBloom(source, 1.0)
          for (let draw: i32 = 0; draw < 9; draw++) {
            // Down reads the source and levels 1 to 4; up reads 5 back to 2.
            const from: i32 = draw < 5 ? draw : 10 - draw
            const pastX: f64 = Math.round(recorded(draw, 2) * sized(from, 0) + 0.5) - drawn(from, 0, across)
            const pastY: f64 = Math.round(recorded(draw, 3) * sized(from, 1) + 0.5) - drawn(from, 1, down)
            const slack: f64 = Math.ceil((1.0 + toF64(height) / toF64(width)) / sized(from, 2))
            read += 1.0
            past += pastX > 0.0 || pastY > 0.0 ? 1.0 : 0.0
            const none: boolean = recorded(draw, 2) < 0.0 || recorded(draw, 3) < 0.0
            short += none || pastX < 0.0 || pastY < -slack ? 1.0 : 0.0
            const full: boolean = sixteenths === 16 && divisor === 1
            whole += full && (pastX !== 0.0 || pastY !== 0.0) ? 1.0 : 0.0
          }
        }
      }
    }
  }
  setRenderDivisor(1)
  console.log(`clamp past ${toI32(past)} short ${toI32(short)} at full size ${toI32(whole)} of ${toI32(read)}`)
}

/** A source of a fixed size is drawn whole at every scale: the last texel read and the side it is spread over. */
const fixed = (): void => {
  fresh()
  const source: i32 = gfxTarget(8, 4, GFX_FORMAT_RGBA16F)
  gfxBloomSetup(1)
  build()
  gfxPassBeginFrame(0.5)
  gfxBloom(source, 1.0)
  console.log(`fixed source ${recorded(0, 0)} ${recorded(0, 1)} ${recorded(0, 2)} ${recorded(0, 3)}`)
}

/** The scene as the source, whose size is no target's: at half scale, the side it is spread over and a thousandth of the last texel read. */
const scene = (): void => {
  fresh()
  gfxBloomSetup(1)
  build()
  gfxPassBeginFrame(0.5)
  gfxBloom(GFX_TARGET_SCENE, 1.0)
  console.log(`scene source ${recorded(0, 0)} ${recorded(0, 1)} ${Math.round(recorded(0, 2) * 1000.0)} ${Math.round(recorded(0, 3) * 1000.0)}`)
}

export const main = (): i32 => {
  setups()
  bytes()
  sources()
  draws()
  twice()
  apps()
  clamps()
  fixed()
  scene()
  return 0
}
