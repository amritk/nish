// The neon arena's drawing: the floor and its lights as passes into the
// scene, then the ship, enemies, shots and sparks as sprites of one atlas,
// then the HUD over them. Nothing here steps the game: a frame reads the
// last two steps' places in arena-game.ts and blends them by the step
// fraction, and the camera's follow and shake ease by the frame's measured
// time, so a frame rate that is not the step rate still moves smoothly.
//
// The atlas (`arenaDrawSetup`) is the vector shapes drawn once at start-up,
// each texel the mean of 4 samples of a shape's signed distance, in cells of
// CELL texels that the sprites show at scale 1 or less, so their edges stay
// sharp at the window's own size. The HUD's text is hud.ts's bitmap font at a
// whole number of window pixels a font pixel, placed on whole pixels.
//
// The floor's lights are one quad a light, blended with GFX_BLEND_ALPHA over
// the grid: a shot's light is its colour with a falloff as alpha. LIGHT_MAX
// keeps the frame's draws under GFX_MAX_DRAWS.
import { frameTimeMs } from "nish/gfx"
import { GFX_DEVICE_PAD, GFX_DEVICE_TOUCH } from "nish/gfx/actions"
import {
  GFX_BLEND_ALPHA,
  GFX_FORMAT_SCENE,
  GFX_LOAD_CLEAR,
  GFX_TARGET_SCENE,
  gfxDraw,
  gfxPass,
  gfxShader,
  gfxShaderBlend,
  gfxUniform,
} from "nish/gfx/pass"
import { Camera2D, Sprite, SpriteBatch } from "nish/gfx/sprite"
import { gfxAddTexture } from "nish/gfx/texture"
import {
  ARENA_H,
  ARENA_W,
  ENEMIES,
  ENEMY_MAX,
  ENEMY_WORDS,
  enemyRadius,
  KIND_DART,
  RUN,
  RUN_LIVES,
  RUN_OVER,
  RUN_SAFE,
  RUN_SCORE,
  RUN_SHAKE,
  RUN_WAVE,
  RUN_BEST,
  SHIP,
  SHIP_AX,
  SHIP_AY,
  SHIP_PX,
  SHIP_PY,
  SHIP_X,
  SHIP_Y,
  SHOT_MAX,
  SHOT_WORDS,
  SHOTS,
  SPARK_MAX,
  SPARK_WORDS,
  SPARKS,
} from "./arena-game.ts"

/** The most lights a frame draws: with the floor, under GFX_MAX_DRAWS. */
export const LIGHT_MAX: i32 = 40

// The atlas: COLUMNS by ROWS cells of CELL texels.
const CELL: i32 = 64

// The widest outlined world shape's radius, the square enemy's, and the most
// window pixels a world unit covers: that shape's 2 * 12 units then span at
// most CELL pixels, so the world's outlines draw at scale 1 or less at any
// window size. The glows, soft by design, and the HUD's sticks, sized in
// window pixels, are not held to it.
const SHAPE_RADIUS_MOST: f64 = 12.0
const ZOOM_MOST: f64 = toF64(CELL) / (2.0 * SHAPE_RADIUS_MOST)
const ATLAS_W: i32 = 256
const ATLAS_H: i32 = 192
// The cells, row by row.
const CELL_SHIP: i32 = 0
const CELL_DIAMOND: i32 = 1
const CELL_SQUARE: i32 = 2
const CELL_DART: i32 = 3
const CELL_SHOT: i32 = 4
const CELL_SPARK: i32 = 5
const CELL_RING: i32 = 6
const CELL_KNOB: i32 = 7
const CELL_GLOW: i32 = 8

// The shapes' corners in a cell's unit square, -1 to 1 with +x ahead.
const SHIP_SHAPE: readonly f64[] = [0.9, 0.0, -0.7, 0.65, -0.35, 0.0, -0.7, -0.65]
const DIAMOND_SHAPE: readonly f64[] = [0.8, 0.0, 0.0, 0.8, -0.8, 0.0, 0.0, -0.8]
const SQUARE_SHAPE: readonly f64[] = [0.7, 0.7, -0.7, 0.7, -0.7, -0.7, 0.7, -0.7]
const DART_SHAPE: readonly f64[] = [0.85, 0.0, -0.6, 0.55, -0.6, -0.55]

// An outline's half width, a fill's alpha and a glow's reach, in cell units.
const OUTLINE: f64 = 0.07
const FILL: f64 = 0.22
const GLOW: f64 = 0.1

// hud.ts's font: 16 glyphs a row of 6 by 8 texels in a 96 by 32 texture,
// bytes 32 to 95, with `?` for any other.
const FONT_CELL_W: f64 = 6.0
const FONT_CELL_H: f64 = 8.0
const FONT_FIRST: i32 = 32
const FONT_LAST: i32 = 95
const FONT_UNKNOWN: i32 = 63

// [ATLAS] the atlas's texture, [FONT] the font's, [FLOOR] and [LIGHT] the
// shaders, -1 before setup; the camera's place and zoom, the eased shake, the
// seconds drawn, the last frame's sprites, drops and lights, the zoom, the most
// sprites a frame drew and the lights the last frame dropped past LIGHT_MAX.
const DRAW = new Float64Array(15)
const D_ATLAS: i32 = 0
const D_FONT: i32 = 1
const D_FLOOR: i32 = 2
const D_LIGHT: i32 = 3
const D_CAM_X: i32 = 4
const D_CAM_Y: i32 = 5
const D_CAM_SET: i32 = 6
const D_SHAKE: i32 = 7
const D_TIME: i32 = 8
const D_SPRITES: i32 = 9
const D_DROPPED: i32 = 10
const D_LIGHTS: i32 = 11
const D_ZOOM: i32 = 12
const D_SPRITES_MOST: i32 = 13
const D_LIGHTS_DROPPED: i32 = 14

// The frame's lights, LIGHT_WORDS each: x, y, r, g, b, radius, strength.
const LIGHT_WORDS: i32 = 7
const LIGHTS = new Float64Array(280) // LIGHT_MAX * LIGHT_WORDS

/** What the HUD shows, which arena-run.ts sets before each frame. */
export const ARENA_HUD = new Float64Array(16)
/** The device whose prompts the HUD shows: a GFX_DEVICE_* of nish/gfx/actions. */
export const HUD_DEVICE: i32 = 0
/** 1 while paused. */
export const HUD_PAUSED: i32 = 1
/** 1 while muted. */
export const HUD_MUTED: i32 = 2
/** 1 while the attract-mode bot plays. */
export const HUD_BOT: i32 = 3
/** The left stick: 1 while shown, then its ring's x and y, knob's x and y, and radius, in window pixels. */
export const HUD_LEFT: i32 = 4
/** The right stick, as HUD_LEFT. */
export const HUD_RIGHT: i32 = 10

/** The speaker box's side in window pixels at a font scale of 1; a tap in it mutes. */
export const MUTE_BOX: f64 = 12.0

/**
 * The window pixels a font pixel covers in a window this size: whole, at
 * least 1, and no more than a 320 by 180 HUD fits a wide window, or a 240 by
 * 320 one a tall window, so a phone held upright reads it at the size it
 * would held flat. A prompt wider than the window wraps onto two lines.
 */
export const arenaHudUnit = (width: f64, height: f64): f64 =>
  height > width
    ? Math.max(Math.floor(Math.min(width / 240.0, height / 320.0)), 1.0)
    : Math.max(Math.floor(Math.min(width / 320.0, height / 180.0)), 1.0)

/** The speaker box's left edge in window pixels, at the top right of a window this wide. */
export const arenaMuteLeft = (width: f64, height: f64): f64 => {
  const unit: f64 = arenaHudUnit(width, height)
  return Math.floor(width - (MUTE_BOX + 4.0) * unit)
}

/** The distance from (px, py) to the segment (ax, ay)-(bx, by). */
const segment = (px: f64, py: f64, ax: f64, ay: f64, bx: f64, by: f64): f64 => {
  const dx: f64 = bx - ax
  const dy: f64 = by - ay
  const len: f64 = dx * dx + dy * dy
  let t: f64 = len > 0.0 ? ((px - ax) * dx + (py - ay) * dy) / len : 0.0
  t = Math.min(Math.max(t, 0.0), 1.0)
  const ex: f64 = px - (ax + dx * t)
  const ey: f64 = py - (ay + dy * t)
  return Math.sqrt(ex * ex + ey * ey)
}

/** The signed distance from (px, py) to a closed polygon: negative inside. */
const polygon = (corners: readonly f64[], px: f64, py: f64): f64 => {
  let best: f64 = 1.0e9
  let inside: boolean = false
  for (let a: i32 = 0; a < corners.length; a++) {
    // A corner a pair; the last joins the first.
    let b: i32 = 0
    if (a < corners.length - 2) {
      b = a + 2
    }
    if ((a & 1) === 0 && a + 1 < corners.length && b < corners.length && b + 1 < corners.length) {
      const ax: f64 = corners[a]
      const ay: f64 = corners[a + 1]
      const bx: f64 = corners[b]
      const by: f64 = corners[b + 1]
      best = Math.min(best, segment(px, py, ax, ay, bx, by))
      if (ay > py !== by > py && px < ((bx - ax) * (py - ay)) / (by - ay) + ax) {
        inside = !inside
      }
    }
  }
  return inside ? -best : best
}

/** A cell's signed distance at (px, py), in its unit square. */
const shapeDistance = (cell: i32, px: f64, py: f64): f64 => {
  if (cell === CELL_SHIP) {
    return polygon(SHIP_SHAPE, px, py)
  }
  if (cell === CELL_DIAMOND) {
    return polygon(DIAMOND_SHAPE, px, py)
  }
  if (cell === CELL_SQUARE) {
    return polygon(SQUARE_SHAPE, px, py)
  }
  if (cell === CELL_DART) {
    return polygon(DART_SHAPE, px, py)
  }
  if (cell === CELL_SHOT) {
    return segment(px, py, -0.6, 0.0, 0.6, 0.0) - 0.25
  }
  const r: f64 = Math.sqrt(px * px + py * py)
  if (cell === CELL_RING) {
    return Math.abs(r - 0.85) - 0.06
  }
  return r - 0.7
}

/** A sample's alpha: the outline, a faint fill inside and a short glow outside. */
const coverage = (cell: i32, px: f64, py: f64): f64 => {
  const r: f64 = Math.sqrt(px * px + py * py)
  if (cell === CELL_GLOW) {
    // The light's falloff: 1 at the middle, 0 at the cell's edge.
    const f: f64 = Math.max(1.0 - r, 0.0)
    return f * f
  }
  const d: f64 = shapeDistance(cell, px, py)
  if (cell === CELL_SPARK || cell === CELL_KNOB || cell === CELL_SHOT || cell === CELL_RING) {
    // Solid shapes: their whole inside.
    if (d <= 0.0) {
      return 1.0
    }
    return d < GLOW ? 0.4 * (1.0 - d / GLOW) : 0.0
  }
  if (Math.abs(d) <= OUTLINE) {
    return 1.0
  }
  if (d < 0.0) {
    return FILL
  }
  const glow: f64 = d - OUTLINE
  return glow < GLOW ? 0.45 * (1.0 - glow / GLOW) : 0.0
}

/** Draws the atlas: 4 samples a texel, white, the mean coverage as alpha. */
const drawAtlas = (): i32 => {
  // ATLAS_W * ATLAS_H * 4 bytes: the prover reads a literal length.
  const texels = new Array<u8>(196608)
  for (let i: i32 = 0; i < texels.length; i++) {
    texels[i] = 0
  }
  for (let cell: i32 = 0; cell <= CELL_GLOW; cell++) {
    // ATLAS_W / CELL cells a row.
    const left: i32 = (cell & 3) * 64
    const top: i32 = (cell >> 2) * 64
    for (let ty: i32 = 0; ty < 64; ty++) {
      for (let tx: i32 = 0; tx < 64; tx++) {
        let sum: f64 = 0.0
        for (let s: i32 = 0; s < 4; s++) {
          const sx: f64 = toF64(tx) + ((s & 1) === 1 ? 0.75 : 0.25)
          const sy: f64 = toF64(ty) + ((s & 2) === 2 ? 0.75 : 0.25)
          sum = sum + coverage(cell, (sx / toF64(CELL)) * 2.0 - 1.0, (sy / toF64(CELL)) * 2.0 - 1.0)
        }
        const p: i32 = ((top + ty) * 256 + left + tx) * 4
        if (p >= 0 && p + 3 < texels.length) {
          texels[p] = 255
          texels[p + 1] = 255
          texels[p + 2] = 255
          texels[p + 3] = toU8(Math.min(Math.max(Math.floor((sum / 4.0) * 255.0 + 0.5), 0.0), 255.0))
        }
      }
    }
  }
  return gfxAddTexture(texels, ATLAS_W, ATLAS_H)
}

// The uniform block both shaders read: u[0] the camera's x, y, zoom and the
// seconds drawn; u[1] the view's width and height in window pixels, then the
// arena's (the floor) or the light's x and y; u[2] the light's colour and
// radius; u[3].x its strength.
const UNIFORM_HEAD: string = `
@group(0) @binding(4) var<uniform> u: array<vec4<f32>, 4>;
`

// The floor: a triangle over the window, a grid in world units, brighter on
// the arena's edge and dark outside it.
const FLOOR: string = `
struct Full { @builtin(position) p: vec4<f32>, @location(0) ndc: vec2<f32> }
@vertex fn vs(@builtin(vertex_index) i: u32) -> Full {
  let x = f32((i << 1u) & 2u); let y = f32(i & 2u);
  var o: Full;
  o.p = vec4<f32>(x * 2.0 - 1.0, 1.0 - y * 2.0, 0.0, 1.0);
  o.ndc = o.p.xy;
  return o;
}
@fragment fn fs(v: Full) -> @location(0) vec4<f32> {
  let w = vec2<f32>(u[0].x + v.ndc.x * 0.5 * u[1].x / u[0].z, u[0].y - v.ndc.y * 0.5 * u[1].y / u[0].z);
  let px = 1.0 / u[0].z;
  let cell = abs(fract(w / 50.0 + 0.5) - 0.5) * 50.0;
  let line = 1.0 - clamp(min(cell.x, cell.y) / px - 0.5, 0.0, 1.0);
  let inside = w.x >= 0.0 && w.y >= 0.0 && w.x <= u[1].z && w.y <= u[1].w;
  let edge = min(min(w.x, u[1].z - w.x), min(w.y, u[1].w - w.y));
  let rim = 1.0 - clamp(abs(edge) / (2.0 * px) - 0.5, 0.0, 1.0);
  var c = vec3<f32>(0.02, 0.015, 0.05);
  if (inside) { c = c + vec3<f32>(0.05, 0.08, 0.16) * line; } else { c = c * 0.5; }
  c = c + vec3<f32>(0.3, 0.2, 0.9) * rim;
  return vec4<f32>(c, 1.0);
}
`

// A light: a quad of 6 vertices around it, its colour with a falloff as alpha.
const LIGHT: string = `
struct Lit { @builtin(position) p: vec4<f32>, @location(0) q: vec2<f32> }
@vertex fn vs(@builtin(vertex_index) i: u32) -> Lit {
  var corners = array<vec2<f32>, 6>(vec2<f32>(-1.0, -1.0), vec2<f32>(1.0, -1.0), vec2<f32>(1.0, 1.0),
    vec2<f32>(-1.0, -1.0), vec2<f32>(1.0, 1.0), vec2<f32>(-1.0, 1.0));
  let q = corners[i];
  let w = u[1].zw + q * u[2].w;
  let s = (w - u[0].xy) * u[0].z;
  var o: Lit;
  o.p = vec4<f32>(s.x / (0.5 * u[1].x), -s.y / (0.5 * u[1].y), 0.0, 1.0);
  o.q = q;
  return o;
}
@fragment fn fs(v: Lit) -> @location(0) vec4<f32> {
  let f = max(1.0 - length(v.q), 0.0);
  return vec4<f32>(u[2].xyz, u[3].x * f * f);
}
`

/**
 * Makes the atlas and the floor's shaders: call it from the App's setup,
 * after hud.ts's `hudSetup`, with the font texture it made.
 *
 * @param font the HUD font's texture
 */
export const arenaDrawSetup = (font: i32): void => {
  DRAW[D_ATLAS] = toF64(drawAtlas())
  DRAW[D_FONT] = toF64(font)
  DRAW[D_FLOOR] = toF64(gfxShader(UNIFORM_HEAD + FLOOR, GFX_FORMAT_SCENE))
  DRAW[D_LIGHT] = toF64(gfxShaderBlend(UNIFORM_HEAD + LIGHT, GFX_FORMAT_SCENE, GFX_BLEND_ALPHA))
}

/** Forgets the camera, so the next frame starts on the ship: call it at a game's reset. */
export const arenaDrawReset = (): void => {
  DRAW[D_CAM_SET] = 0.0
  DRAW[D_SHAKE] = 0.0
  DRAW[D_TIME] = 0.0
  DRAW[D_SPRITES_MOST] = 0.0
  DRAW[D_LIGHTS_DROPPED] = 0.0
}

/** The most sprites any frame drew since the reset. */
export const arenaSpritesMost = (): f64 => DRAW[D_SPRITES_MOST]

/** The sprites the last frame's batch dropped. */
export const arenaDropped = (): f64 => DRAW[D_DROPPED]

/** The lights the last frame drew. */
export const arenaLights = (): f64 => DRAW[D_LIGHTS]

/** The lights the last frame asked for past LIGHT_MAX, which it did not draw. */
export const arenaLightsDropped = (): f64 => DRAW[D_LIGHTS_DROPPED]

/** The world x under window pixel x `px` of a window `width` wide, on the last frame's camera; the ship's x before a frame. */
export const arenaWorldX = (px: f64, width: f64): f64 =>
  DRAW[D_ZOOM] > 0.0 ? DRAW[D_CAM_X] + (px - width * 0.5) / DRAW[D_ZOOM] : SHIP[SHIP_X]

/** The world y under window pixel y `py` of a window `height` high, as arenaWorldX. */
export const arenaWorldY = (py: f64, height: f64): f64 =>
  DRAW[D_ZOOM] > 0.0 ? DRAW[D_CAM_Y] + (py - height * 0.5) / DRAW[D_ZOOM] : SHIP[SHIP_Y]

/** Adds a light, or past LIGHT_MAX counts it as dropped. */
const light = (x: f64, y: f64, r: f64, g: f64, b: f64, radius: f64, strength: f64): void => {
  const n: i32 = toI32(DRAW[D_LIGHTS])
  if (n < 0 || n >= LIGHT_MAX) {
    DRAW[D_LIGHTS_DROPPED] = DRAW[D_LIGHTS_DROPPED] + 1.0
    return
  }
  const at: i32 = n * LIGHT_WORDS
  if (at + 6 >= LIGHTS.length) {
    return
  }
  LIGHTS[at] = x
  LIGHTS[at + 1] = y
  LIGHTS[at + 2] = r
  LIGHTS[at + 3] = g
  LIGHTS[at + 4] = b
  LIGHTS[at + 5] = radius
  LIGHTS[at + 6] = strength
  DRAW[D_LIGHTS] = toF64(n + 1)
}

/**
 * Records the floor and its lights into the scene: the App's scene hook,
 * after the frame's sprites gathered the lights.
 *
 * @param _alpha the step fraction, which the lights already took
 */
export const arenaScene = (_alpha: f64): void => {
  gfxPass(GFX_TARGET_SCENE, GFX_LOAD_CLEAR, 0.0, 0.0, 0.0, 1.0)
  const zoom: f64 = DRAW[D_ZOOM] > 0.0 ? DRAW[D_ZOOM] : 1.0
  gfxUniform(0, DRAW[D_CAM_X])
  gfxUniform(1, DRAW[D_CAM_Y])
  gfxUniform(2, zoom)
  gfxUniform(3, DRAW[D_TIME])
  gfxUniform(4, VIEW[VIEW_W])
  gfxUniform(5, VIEW[VIEW_H])
  gfxUniform(6, ARENA_W)
  gfxUniform(7, ARENA_H)
  gfxDraw(toI32(DRAW[D_FLOOR]), 3)
  const n: i32 = toI32(DRAW[D_LIGHTS])
  for (let i: i32 = 0; i < n && i < LIGHT_MAX; i++) {
    const at: i32 = i * LIGHT_WORDS
    if (at + 6 < LIGHTS.length) {
      gfxUniform(6, LIGHTS[at])
      gfxUniform(7, LIGHTS[at + 1])
      gfxUniform(8, LIGHTS[at + 2])
      gfxUniform(9, LIGHTS[at + 3])
      gfxUniform(10, LIGHTS[at + 4])
      gfxUniform(11, LIGHTS[at + 5])
      gfxUniform(12, LIGHTS[at + 6])
      gfxDraw(toI32(DRAW[D_LIGHT]), 6)
    }
  }
}

// The view a frame draws: its width and height in window pixels.
const VIEW = new Float64Array(2)
const VIEW_W: i32 = 0
const VIEW_H: i32 = 1

/** Points `s` at atlas cell `cell`, half a texel in from its edges. */
const cellOf = (s: Sprite, cell: i32): void => {
  // ATLAS_W / CELL cells a row.
  const left: f64 = toF64(cell & 3) * toF64(CELL)
  const top: f64 = toF64(cell >> 2) * toF64(CELL)
  s.u0 = (left + 0.5) / toF64(ATLAS_W)
  s.v0 = (top + 0.5) / toF64(ATLAS_H)
  s.u1 = (left + toF64(CELL) - 0.5) / toF64(ATLAS_W)
  s.v1 = (top + toF64(CELL) - 0.5) / toF64(ATLAS_H)
}

/** Draws atlas cell `cell` at (x, y), `radius` world units to its cell's edge. */
const shape = (
  batch: SpriteBatch,
  s: Sprite,
  cell: i32,
  x: f64,
  y: f64,
  radius: f64,
  turn: f64,
  r: f64,
  g: f64,
  b: f64,
  a: f64
): void => {
  cellOf(s, cell)
  s.x = x
  s.y = y
  s.width = radius * 2.0
  s.height = radius * 2.0
  s.rotation = turn
  s.r = r
  s.g = g
  s.b = b
  s.a = a
  batch.draw(s)
}

// Each enemy kind's red, green and blue: the diamond, the square, the dart.
const ENEMY_COLOURS: readonly f64[] = [1.0, 0.25, 0.85, 1.0, 0.55, 0.15, 0.55, 1.0, 0.25]

/** An enemy kind's colour, red, green, blue by `channel`. */
const enemyColour = (kind: i32, channel: i32): f64 => {
  if (kind < 0 || kind > 2 || channel < 0 || channel > 2) {
    return 1.0
  }
  return ENEMY_COLOURS[kind * 3 + channel]
}

/** Moves the camera toward the ship, eased by `dt` seconds, kept over the arena, and shakes it. */
const follow = (cam: Camera2D, zoom: f64, dt: f64, snap: boolean): void => {
  const halfW: f64 = cam.viewWidth / (2.0 * zoom)
  const halfH: f64 = cam.viewHeight / (2.0 * zoom)
  const pad: f64 = 24.0
  const tx: f64 =
    halfW * 2.0 >= ARENA_W + pad * 2.0
      ? ARENA_W / 2.0
      : Math.min(Math.max(SHIP[SHIP_X], halfW - pad), ARENA_W - halfW + pad)
  // A tall window holds the arena's whole height under the HUD's top lines,
  // and leaves the space below it to the touch sticks and the prompt.
  const tall: boolean = cam.viewHeight > cam.viewWidth
  const hudFoot: f64 = (4.0 + 3.0 * (FONT_CELL_H + 2.0) + 4.0) * arenaHudUnit(cam.viewWidth, cam.viewHeight)
  let ty: f64 =
    halfH * 2.0 >= ARENA_H + pad * 2.0
      ? ARENA_H / 2.0
      : Math.min(Math.max(SHIP[SHIP_Y], halfH - pad), ARENA_H - halfH + pad)
  if (tall && halfH * 2.0 >= ARENA_H + pad * 2.0 + hudFoot / zoom) {
    ty = halfH - pad - hudFoot / zoom
  }
  if (snap || DRAW[D_CAM_SET] === 0.0) {
    DRAW[D_CAM_X] = tx
    DRAW[D_CAM_Y] = ty
    DRAW[D_SHAKE] = RUN[RUN_SHAKE]
    DRAW[D_CAM_SET] = 1.0
  } else {
    const k: f64 = 1.0 - Math.exp(-5.0 * dt)
    DRAW[D_CAM_X] = DRAW[D_CAM_X] + (tx - DRAW[D_CAM_X]) * k
    DRAW[D_CAM_Y] = DRAW[D_CAM_Y] + (ty - DRAW[D_CAM_Y]) * k
    DRAW[D_SHAKE] = DRAW[D_SHAKE] + (RUN[RUN_SHAKE] - DRAW[D_SHAKE]) * (1.0 - Math.exp(-20.0 * dt))
  }
  const t: f64 = DRAW[D_TIME]
  const shake: f64 = DRAW[D_SHAKE] * 6.0
  cam.x = DRAW[D_CAM_X] + shake * Math.sin(t * 53.0)
  cam.y = DRAW[D_CAM_Y] + shake * Math.cos(t * 47.0)
  cam.zoom = zoom
}

// Where the HUD's text goes: the camera's view's left and top in world
// units, and world units a window pixel.
const PLACE = new Float64Array(3)
const PLACE_LEFT: i32 = 0
const PLACE_TOP: i32 = 1
const PLACE_UNIT: i32 = 2

/** Draws byte `code` with its top left at window pixel (px, py), `unit` pixels a font pixel; returns the next glyph's x. */
const drawGlyph = (batch: SpriteBatch, s: Sprite, code: i32, px: f64, py: f64, unit: f64): f64 => {
  let g: i32 = code >= 97 && code <= 122 ? code - 32 : code
  if (g < FONT_FIRST || g > FONT_LAST) {
    g = FONT_UNKNOWN
  }
  g = g - FONT_FIRST
  const col: f64 = toF64(g % 16)
  const row: f64 = toF64(g >> 4)
  s.u0 = (col * FONT_CELL_W) / 96.0
  s.v0 = (row * FONT_CELL_H) / 32.0
  s.u1 = ((col + 1.0) * FONT_CELL_W) / 96.0
  s.v1 = ((row + 1.0) * FONT_CELL_H) / 32.0
  s.x = PLACE[PLACE_LEFT] + px * PLACE[PLACE_UNIT]
  s.y = PLACE[PLACE_TOP] + py * PLACE[PLACE_UNIT]
  s.width = FONT_CELL_W * unit * PLACE[PLACE_UNIT]
  s.height = FONT_CELL_H * unit * PLACE[PLACE_UNIT]
  batch.draw(s)
  return px + FONT_CELL_W * unit
}

/** Draws `text` from window pixel (px, py); returns the x after it. */
const drawText = (batch: SpriteBatch, s: Sprite, words: string, px: f64, py: f64, unit: f64): f64 => {
  let x: f64 = Math.floor(px)
  for (let i: i32 = 0; i < words.length; i++) {
    x = drawGlyph(batch, s, toI32(words.charCodeAt(i)), x, Math.floor(py), unit)
  }
  return x
}

/** Draws a whole number from window pixel (px, py), digit by digit; returns the x after it. */
const drawNumber = (batch: SpriteBatch, s: Sprite, value: f64, px: f64, py: f64, unit: f64): f64 => {
  const whole: f64 = Math.min(Math.max(Math.floor(value), 0.0), 999999999.0)
  let place: f64 = 1.0
  while (place * 10.0 <= whole) {
    place = place * 10.0
  }
  let x: f64 = Math.floor(px)
  while (place >= 1.0) {
    x = drawGlyph(batch, s, toI32(48.0 + (Math.floor(whole / place) % 10.0)), x, Math.floor(py), unit)
    place = place / 10.0
  }
  return x
}

/** A box at window pixels (px, py), `w` by `h`. */
const drawBox = (
  batch: SpriteBatch,
  px: f64,
  py: f64,
  w: f64,
  h: f64,
  r: f64,
  g: f64,
  b: f64,
  a: f64
): void => {
  const u: f64 = PLACE[PLACE_UNIT]
  batch.rect(PLACE[PLACE_LEFT] + px * u, PLACE[PLACE_TOP] + py * u, w * u, h * u, r, g, b, a)
}

/** Draws a touch stick from ARENA_HUD at `at`, when it is shown: its ring and knob. */
const stick = (batch: SpriteBatch, s: Sprite, at: i32): void => {
  if (at < 0 || at > HUD_RIGHT || at + 5 >= ARENA_HUD.length || ARENA_HUD[at] === 0.0) {
    return
  }
  const u: f64 = PLACE[PLACE_UNIT]
  const radius: f64 = ARENA_HUD[at + 5] * u
  const ringX: f64 = PLACE[PLACE_LEFT] + ARENA_HUD[at + 1] * u
  const ringY: f64 = PLACE[PLACE_TOP] + ARENA_HUD[at + 2] * u
  shape(batch, s, CELL_RING, ringX, ringY, radius, 0.0, 0.5, 0.9, 1.0, 0.6)
  const knobX: f64 = PLACE[PLACE_LEFT] + ARENA_HUD[at + 3] * u
  const knobY: f64 = PLACE[PLACE_TOP] + ARENA_HUD[at + 4] * u
  shape(batch, s, CELL_KNOB, knobX, knobY, radius * 0.45, 0.0, 0.5, 0.9, 1.0, 0.7)
}

/** The prompt line for the last device used. */
const prompt = (): string => {
  const device: f64 = ARENA_HUD[HUD_DEVICE]
  if (device === toF64(GFX_DEVICE_PAD)) {
    return "L STICK MOVE  R STICK AIM  RT FIRE  START PAUSE"
  }
  if (device === toF64(GFX_DEVICE_TOUCH)) {
    return "DRAG LEFT MOVE  DRAG RIGHT AIM + FIRE"
  }
  return "WASD MOVE  MOUSE AIM  CLICK FIRE  P PAUSE  M MUTE"
}

/** Draws the HUD over the world: score, lives, wave, best, the prompt, the speaker box and the sticks. */
const hud = (batch: SpriteBatch, font: Sprite, atlas: Sprite): void => {
  batch.overlay()
  const cam = batch.camera
  const w: f64 = cam.viewWidth
  const h: f64 = cam.viewHeight
  PLACE[PLACE_LEFT] = cam.x - w / (2.0 * cam.zoom)
  PLACE[PLACE_TOP] = cam.y - h / (2.0 * cam.zoom)
  PLACE[PLACE_UNIT] = 1.0 / cam.zoom
  const unit: f64 = arenaHudUnit(w, h)
  const line: f64 = (FONT_CELL_H + 2.0) * unit
  const margin: f64 = 4.0 * unit
  font.r = 0.6
  font.g = 1.0
  font.b = 1.0
  let x: f64 = drawText(batch, font, "SCORE ", margin, margin, unit)
  drawNumber(batch, font, RUN[RUN_SCORE], x, margin, unit)
  x = drawText(batch, font, "WAVE ", margin, margin + line, unit)
  drawNumber(batch, font, RUN[RUN_WAVE], x, margin + line, unit)
  x = drawText(batch, font, "BEST ", margin, margin + line * 2.0, unit)
  drawNumber(batch, font, RUN[RUN_BEST], x, margin + line * 2.0, unit)
  // The lives: a ship a life, left of the speaker box.
  const muteLeft: f64 = arenaMuteLeft(w, h)
  const lives: i32 = toI32(Math.max(RUN[RUN_LIVES], 0.0))
  for (let i: i32 = 0; i < lives && i < 9; i++) {
    const lx: f64 = muteLeft - (toF64(i) + 1.0) * 10.0 * unit
    shape(
      batch,
      atlas,
      CELL_SHIP,
      PLACE[PLACE_LEFT] + (lx + 4.0 * unit) * PLACE[PLACE_UNIT],
      PLACE[PLACE_TOP] + (margin + 4.0 * unit) * PLACE[PLACE_UNIT],
      5.0 * unit * PLACE[PLACE_UNIT],
      -1.5707963267948966,
      0.4,
      1.0,
      1.0,
      1.0
    )
  }
  // The speaker box: a tap in it mutes; crossed while muted.
  const side: f64 = MUTE_BOX * unit
  drawBox(batch, muteLeft, margin, side, side, 0.4, 0.9, 1.0, 0.25)
  drawBox(batch, muteLeft + 3.0 * unit, margin + 4.0 * unit, 3.0 * unit, 4.0 * unit, 0.6, 1.0, 1.0, 1.0)
  drawBox(batch, muteLeft + 6.0 * unit, margin + 2.0 * unit, 2.0 * unit, 8.0 * unit, 0.6, 1.0, 1.0, 1.0)
  if (ARENA_HUD[HUD_MUTED] !== 0.0) {
    drawBox(batch, muteLeft, margin + side / 2.0 - unit, side, 2.0 * unit, 1.0, 0.3, 0.4, 1.0)
  }
  font.r = 0.5
  font.g = 0.6
  font.b = 0.9
  // A prompt wider than the window breaks at the double space nearest its middle.
  const words: string = prompt()
  const foot: f64 = h - margin - FONT_CELL_H * unit
  let cut: i32 = -1
  let rest: i32 = -1
  if (toF64(words.length) * FONT_CELL_W * unit > w - 2.0 * margin) {
    const mid: f64 = toF64(words.length) / 2.0
    for (let i: i32 = 2; i < words.length; i++) {
      const space: boolean = words.charCodeAt(i - 1) === 32 && words.charCodeAt(i) === 32
      if (space && (cut < 0 || Math.abs(toF64(i) - mid) < Math.abs(toF64(rest) - mid))) {
        cut = i - 1
        rest = i + 1
      }
    }
  }
  if (cut > 0 && rest > 0) {
    drawText(batch, font, words.substring(0, cut), margin, foot - line, unit)
    drawText(batch, font, words.substring(rest), margin, foot, unit)
  } else {
    drawText(batch, font, words, margin, foot, unit)
  }
  font.r = 1.0
  font.g = 1.0
  font.b = 0.5
  const middleY: f64 = Math.floor(h / 2.0 - FONT_CELL_H * unit)
  if (ARENA_HUD[HUD_PAUSED] !== 0.0) {
    drawText(batch, font, "PAUSED", Math.floor(w / 2.0 - 3.0 * FONT_CELL_W * unit * 2.0), middleY, unit * 2.0)
  } else if (RUN[RUN_OVER] !== 0.0) {
    drawText(
      batch,
      font,
      "GAME OVER",
      Math.floor(w / 2.0 - 4.5 * FONT_CELL_W * unit * 2.0),
      middleY,
      unit * 2.0
    )
  } else if (ARENA_HUD[HUD_BOT] !== 0.0) {
    drawText(
      batch,
      font,
      "DEMO - PRESS ANY KEY",
      Math.floor(w / 2.0 - 10.0 * FONT_CELL_W * unit),
      middleY,
      unit
    )
  }
  stick(batch, atlas, HUD_LEFT)
  stick(batch, atlas, HUD_RIGHT)
}

/**
 * Draws a frame's sprites into `batch`, whose camera it moves, and gathers
 * the floor's lights for `arenaScene`: the world, then the HUD as overlay.
 * Call `batch.end()` after it, and anything else over it before that.
 *
 * @param batch the frame's batch, its camera's view the window's size
 * @param alpha the step fraction to blend the last two steps by
 * @param fixed whether the clock is fixed (`--time`): the camera snaps and the held step is drawn whole, so a frame is the same each run and on each runner
 * @param driven whether `--drive` steps once a frame: the camera eases a 60th of a second a frame, not the frame's own time, since the drive aims the mouse through it
 */
export const arenaFrame = (batch: SpriteBatch, alpha: f64, fixed: boolean, driven: boolean): void => {
  const cam = batch.camera
  batch.sortByTexture = false
  VIEW[VIEW_W] = cam.viewWidth
  VIEW[VIEW_H] = cam.viewHeight
  // A driven run's mouse goes through this camera, so it eases by the step, never the wall clock.
  let dt: f64 = driven ? 1.0 / 60.0 : Math.min(Math.max(frameTimeMs(), 0.0) / 1000.0, 0.05)
  if (fixed) {
    dt = 0.0
  }
  DRAW[D_TIME] = DRAW[D_TIME] + dt
  // A wide window sees most of the arena; a tall one as wide a strip as the
  // arena is high, the camera following the ship across it.
  const fit: f64 =
    cam.viewHeight > cam.viewWidth
      ? cam.viewWidth / ARENA_H
      : Math.min(cam.viewWidth / ARENA_W, cam.viewHeight / ARENA_H) * 1.15
  const zoom: f64 = Math.min(fit, ZOOM_MOST)
  // follow eases DRAW's camera and shakes only the batch's, so the shake never feeds the easing.
  follow(cam, zoom > 0.0 ? zoom : 1.0, dt, fixed)
  DRAW[D_ZOOM] = cam.zoom
  DRAW[D_LIGHTS] = 0.0
  DRAW[D_LIGHTS_DROPPED] = 0.0
  // A fixed clock draws the held step itself, so a frame is the same on any runner.
  const a: f64 = fixed ? 1.0 : Math.min(Math.max(alpha, 0.0), 1.0)
  const s = new Sprite(toI32(DRAW[D_ATLAS]), 1.0, 1.0)
  // The ship: its light, its glow and its shape, blinking while safe.
  const sx: f64 = SHIP[SHIP_PX] + (SHIP[SHIP_X] - SHIP[SHIP_PX]) * a
  const sy: f64 = SHIP[SHIP_PY] + (SHIP[SHIP_Y] - SHIP[SHIP_PY]) * a
  const shown: boolean =
    RUN[RUN_OVER] === 0.0 && (RUN[RUN_SAFE] <= 0.0 || Math.floor(RUN[RUN_SAFE] / 6.0) % 2.0 === 0.0)
  if (shown) {
    light(sx, sy, 0.2, 0.9, 1.0, 110.0, 0.35)
  }
  // The shots' lights and glows first, so every shape draws over the glows.
  for (let i: i32 = 0; i < SHOT_MAX; i++) {
    const at: i32 = i * SHOT_WORDS
    if (at + 7 < SHOTS.length && SHOTS[at] !== 0.0) {
      const x: f64 = SHOTS[at + 3] + (SHOTS[at + 1] - SHOTS[at + 3]) * a
      const y: f64 = SHOTS[at + 4] + (SHOTS[at + 2] - SHOTS[at + 4]) * a
      light(x, y, 0.4, 1.0, 1.0, 70.0, 0.4)
      shape(batch, s, CELL_GLOW, x, y, 14.0, 0.0, 0.3, 0.9, 1.0, 0.5)
    }
  }
  for (let i: i32 = 0; i < ENEMY_MAX; i++) {
    const at: i32 = i * ENEMY_WORDS
    if (at + 9 < ENEMIES.length && ENEMIES[at] !== 0.0) {
      const kind: i32 = toI32(ENEMIES[at + 7])
      const x: f64 = ENEMIES[at + 3] + (ENEMIES[at + 1] - ENEMIES[at + 3]) * a
      const y: f64 = ENEMIES[at + 4] + (ENEMIES[at + 2] - ENEMIES[at + 4]) * a
      const r: f64 = enemyColour(kind, 0)
      const g: f64 = enemyColour(kind, 1)
      const b: f64 = enemyColour(kind, 2)
      light(x, y, r, g, b, 60.0, 0.2)
      shape(batch, s, CELL_GLOW, x, y, enemyRadius(kind) * 2.2, 0.0, r, g, b, 0.35)
    }
  }
  if (shown) {
    shape(batch, s, CELL_GLOW, sx, sy, 26.0, 0.0, 0.2, 0.9, 1.0, 0.45)
  }
  for (let i: i32 = 0; i < SPARK_MAX; i++) {
    const at: i32 = i * SPARK_WORDS
    if (at + 8 < SPARKS.length && SPARKS[at] !== 0.0) {
      const kind: i32 = toI32(SPARKS[at + 8])
      const x: f64 = SPARKS[at + 3] + (SPARKS[at + 1] - SPARKS[at + 3]) * a
      const y: f64 = SPARKS[at + 4] + (SPARKS[at + 2] - SPARKS[at + 4]) * a
      const fade: f64 = Math.min(SPARKS[at + 7] / 20.0, 1.0)
      const ship: boolean = kind === 3
      shape(
        batch,
        s,
        CELL_SPARK,
        x,
        y,
        2.5,
        0.0,
        ship ? 0.3 : enemyColour(kind, 0),
        ship ? 1.0 : enemyColour(kind, 1),
        ship ? 1.0 : enemyColour(kind, 2),
        fade
      )
    }
  }
  for (let i: i32 = 0; i < ENEMY_MAX; i++) {
    const at: i32 = i * ENEMY_WORDS
    if (at + 9 < ENEMIES.length && ENEMIES[at] !== 0.0) {
      const kind: i32 = toI32(ENEMIES[at + 7])
      const x: f64 = ENEMIES[at + 3] + (ENEMIES[at + 1] - ENEMIES[at + 3]) * a
      const y: f64 = ENEMIES[at + 4] + (ENEMIES[at + 2] - ENEMIES[at + 4]) * a
      const turn: f64 = kind === KIND_DART ? Math.atan2(ENEMIES[at + 6], ENEMIES[at + 5]) : ENEMIES[at + 9]
      // The atlas holds the enemy cells in the kinds' order.
      const cell: i32 = kind >= 0 && kind <= 2 ? CELL_DIAMOND + kind : CELL_DIAMOND
      shape(
        batch,
        s,
        cell,
        x,
        y,
        enemyRadius(kind),
        turn,
        enemyColour(kind, 0),
        enemyColour(kind, 1),
        enemyColour(kind, 2),
        1.0
      )
    }
  }
  for (let i: i32 = 0; i < SHOT_MAX; i++) {
    const at: i32 = i * SHOT_WORDS
    if (at + 7 < SHOTS.length && SHOTS[at] !== 0.0) {
      const x: f64 = SHOTS[at + 3] + (SHOTS[at + 1] - SHOTS[at + 3]) * a
      const y: f64 = SHOTS[at + 4] + (SHOTS[at + 2] - SHOTS[at + 4]) * a
      shape(batch, s, CELL_SHOT, x, y, 6.0, Math.atan2(SHOTS[at + 6], SHOTS[at + 5]), 0.8, 1.0, 1.0, 1.0)
    }
  }
  if (shown) {
    shape(batch, s, CELL_SHIP, sx, sy, 11.0, Math.atan2(SHIP[SHIP_AY], SHIP[SHIP_AX]), 0.3, 1.0, 1.0, 1.0)
  }
  const font = new Sprite(toI32(DRAW[D_FONT]), 1.0, 1.0)
  font.originX = 0.0
  font.originY = 0.0
  hud(batch, font, s)
  DRAW[D_SPRITES] = toF64(batch.count)
  DRAW[D_SPRITES_MOST] = Math.max(DRAW[D_SPRITES_MOST], toF64(batch.count))
  DRAW[D_DROPPED] = toF64(batch.dropped)
}
