# Shader functions for gfx

`nish/gfx/wgsl` holds WGSL functions for what most lit scenes need: tone
mapping, sRGB, noise, one light on a surface, normal maps and soft shadows.
Each string constant is a few functions. Your program joins the ones it wants
in front of its own shader and calls them from there. `nish/gfx/bloom` adds
[a glow around bright parts](#a-glow-around-bright-parts), in two calls.

| You need | Join | And call |
| --- | --- | --- |
| bright light brought into what a screen shows | [`WGSL_TONE`](#from-light-to-the-screen) | `gfxToneAces`, `gfxToneReinhard` |
| linear light to a screen's values, and back | [`WGSL_SRGB`](#from-light-to-the-screen) | `gfxToSrgb`, `gfxFromSrgb` |
| a pattern that looks random | [`WGSL_NOISE`](#noise) | `gfxHash2`, `gfxNoise2`, `gfxNoise3`, `gfxFbm2` |
| what a light does to a surface | [`WGSL_LIGHT`](#a-light) | `gfxLight` |
| a normal map | [`WGSL_BUMP`](#a-normal-map) | `gfxBump` |
| a shadow with a soft edge | [`WGSL_SHADOW`](#a-soft-shadow) | `gfxShadowSoft` |

`WGSL_SKIN`, which moves a mesh with a skeleton, is in
[Characters that move on a skeleton](gfx-characters.md).

The [`nish/gfx/wgsl` reference](../../reference/gfx/wgsl.md) gives every
function's parameters. How a program declares a shader and draws with it is in
[Your own shaders](gfx-games.md#your-own-shaders).

## Joining the strings

The strings are plain text, so `+` joins them:

```ts
const shader = gfxShader(WGSL_LIGHT + WGSL_TONE + MY_SHADER, GFX_FORMAT_SCENE)
```

- The strings need nothing from each other, so join them in any order.
- Join each one once. WGSL refuses a shader that declares a function twice, and
  `gfxShaderError` then says which.
- Every name in them starts with `gfx`, so start none of your own that way.
- They call WGSL's own functions, such as `mix`, `max` and `sign`. Do not declare
  a function of your own with such a name: it takes the place of WGSL's
  inside them too. The shader is then refused, or, where your function takes the
  same parameters, draws the wrong thing without an error.
- They hold functions only. A texture or a sampler is a parameter, and you
  declare its binding.
- A program carries the strings it names and none of the others. The ones you
  join count toward the shader text a program may declare, `GFX_MAX_SHADER_BYTES`.

## A lit scene with a shadow

This program lights two boxes on a floor with one lamp, softens the edge of
their shadows, and brings the result into what a screen shows. It draws the
boxes twice: from the lamp into a shadow map, then from the eye.

<!-- nish:ok -->
```ts
import { App, runApp } from "nish/gfx"
import { GfxShaderDesc, gfxShaderFrom } from "nish/gfx/mesh"
import { GFX_BLEND_NONE, GFX_COMPARE_LESS, GFX_DEPTH_TEST_WRITE, GFX_FORMAT_DEPTH24, GFX_FORMAT_DEPTH32F, GFX_FORMAT_NONE, GFX_FORMAT_WINDOW, GFX_LOAD_CLEAR, GFX_TARGET_WINDOW, GfxTargetDesc, gfxBindDepth, gfxDrawInstanced, gfxPass, gfxShaderDepth, gfxTargetWith, gfxUniform } from "nish/gfx/pass"
import { WGSL_LIGHT, WGSL_SHADOW, WGSL_SRGB, WGSL_TONE } from "nish/gfx/wgsl"

/** The boxes, and how a point of the world looks from the eye or the lamp. */
const SCENE: string = `
const EYE = vec3<f32>(0.0, 3.2, 4.4);
const LAMP = vec3<f32>(-4.0, 6.0, 2.0);

struct Corner { place: vec3<f32>, normal: vec3<f32>, colour: vec3<f32> }

// Vertex i of 36 of box n of 3: the floor, a red box and a blue one.
fn corner(i: u32, n: u32) -> Corner {
  var middle = array<vec3<f32>, 3>(vec3<f32>(0.0, -0.1, 0.0), vec3<f32>(-1.2, 0.6, 0.0), vec3<f32>(1.2, 0.4, 0.6));
  var half = array<vec3<f32>, 3>(vec3<f32>(3.5, 0.1, 3.0), vec3<f32>(0.5, 0.6, 0.5), vec3<f32>(0.6, 0.4, 0.4));
  var colour = array<vec3<f32>, 3>(vec3<f32>(0.6, 0.6, 0.55), vec3<f32>(0.8, 0.1, 0.05), vec3<f32>(0.05, 0.2, 0.8));
  var side = array<vec2<f32>, 6>(vec2<f32>(-1.0, -1.0), vec2<f32>(1.0, -1.0), vec2<f32>(1.0, 1.0),
    vec2<f32>(-1.0, -1.0), vec2<f32>(1.0, 1.0), vec2<f32>(-1.0, 1.0));
  let face = i / 6u;
  var normal = vec3<f32>(0.0);
  normal[face / 2u] = f32(face % 2u) * 2.0 - 1.0;
  let at = normal + normal.yzx * side[i % 6u].x + normal.zxy * side[i % 6u].y;
  return Corner(middle[n] + at * half[n], normal, colour[n]);
}

// What someone at eye sees of p, looking at the middle of the scene, from 1 to 12 away.
fn seen(eye: vec3<f32>, p: vec3<f32>) -> vec4<f32> {
  let ahead = normalize(-eye);
  let right = normalize(cross(ahead, vec3<f32>(0.0, 1.0, 0.0)));
  let away = dot(p - eye, ahead);
  return vec4<f32>(1.5 * dot(p - eye, right), 1.5 * dot(p - eye, cross(right, ahead)), (away - 1.0) * 12.0 / 11.0, away);
}
`

/** From the lamp, for the shadow map: depth alone. */
const CASTER: string = `
@vertex fn vs(@builtin(vertex_index) i: u32, @builtin(instance_index) n: u32) -> @builtin(position) vec4<f32> {
  return seen(LAMP, corner(i, n).place);
}
`

/** From the eye. */
const LIT: string = `
@group(0) @binding(4) var<uniform> u: array<vec4<f32>, 4>;
@group(0) @binding(8) var map: texture_depth_2d;
@group(0) @binding(9) var nearer: sampler_comparison;

struct Out {
  @builtin(position) at: vec4<f32>,
  @location(0) place: vec3<f32>,
  @location(1) normal: vec3<f32>,
  @location(2) colour: vec3<f32>,
}
@vertex fn vs(@builtin(vertex_index) i: u32, @builtin(instance_index) n: u32) -> Out {
  let c = corner(i, n);
  return Out(seen(EYE, c.place) * vec4<f32>(0.5625, 1.0, 1.0, 1.0), c.place, c.normal, c.colour);
}
@fragment fn fs(in: Out) -> @location(0) vec4<f32> {
  let normal = normalize(in.normal);
  // Where the lamp sees this surface, and how much of its light gets there.
  let s = seen(LAMP, in.place);
  let spot = vec3<f32>(0.5 + 0.5 * s.x / s.w, 0.5 - 0.5 * s.y / s.w, s.z / s.w - 0.002);
  let reaches = gfxShadowSoft(map, nearer, spot, 3.0);

  let share = gfxLight(normal, normalize(EYE - in.place), normalize(LAMP - in.place), in.colour, 0.4, 0.0);
  let lamp = vec3<f32>(6.0, 5.6, 5.0);
  let sky = vec3<f32>(0.05, 0.06, 0.08);
  let toned = gfxToneAces(share * lamp * reaches + in.colour * sky);
  // u[0].x is 1 where the GPU encodes sRGB as it writes this.
  return vec4<f32>(select(gfxToSrgb(toned), toned, u[0].x == 1.0), 1.0);
}
`

const VERTICES: i32 = 36
const BOXES: i32 = 3
const BLACK: f64 = 0.0
const FULL: f64 = 1.0
/** The shadow map, its shader, and the window's shader. */
const IDS = new Int32Array(3)
/** 1 when the GPU encodes sRGB for the window, 0 when the shader has to. */
const ENCODES = new Float64Array(1)

export const draw = (alpha: f64): void => {}

export const setup = (): void => {
  const map = new GfxTargetDesc()
  map.width = 1024
  map.height = 1024
  map.format = GFX_FORMAT_NONE
  map.depthFormat = GFX_FORMAT_DEPTH32F
  map.sampled = true
  IDS[0] = gfxTargetWith(map)

  const caster = new GfxShaderDesc(SCENE + CASTER)
  caster.fragment = ""
  caster.format = GFX_FORMAT_NONE
  caster.depthFormat = GFX_FORMAT_DEPTH32F
  caster.depthCompare = GFX_COMPARE_LESS
  caster.depthWrite = true
  IDS[1] = gfxShaderFrom(caster)

  const lit: string = WGSL_LIGHT + WGSL_SHADOW + WGSL_TONE + WGSL_SRGB + SCENE + LIT
  IDS[2] = gfxShaderDepth(lit, GFX_FORMAT_WINDOW, GFX_BLEND_NONE, GFX_DEPTH_TEST_WRITE)
}

export const post = (alpha: f64): void => {
  gfxPass(IDS[0], GFX_LOAD_CLEAR, BLACK, BLACK, BLACK, FULL)
  gfxDrawInstanced(IDS[1], VERTICES, BOXES)
  gfxPass(GFX_TARGET_WINDOW, GFX_LOAD_CLEAR, BLACK, BLACK, BLACK, FULL)
  gfxBindDepth(IDS[0])
  gfxUniform(0, ENCODES[0])
  gfxDrawInstanced(IDS[2], VERTICES, BOXES)
}

export const start = (): i32 => {
  const app = new App(draw)
  app.windowDepth = GFX_FORMAT_DEPTH24
  app.windowSrgb = true // the GPU encodes, where it can
  ENCODES[0] = 1.0 // a browser's always can, and calls `post` itself
  app.setup = setup
  app.post = (alpha: f64): void => {
    ENCODES[0] = app.windowSrgb ? 1.0 : 0.0 // what this window's GPU can do
    post(alpha)
  }
  return runApp(app)
}

export const main = (): i32 => start()
```

It exports `start` and its hooks, so the same file runs
[in a browser](gfx-games.md#in-a-browser). The sections below take its calls in
turn.

## A light

`gfxLight(normal, toEye, toLight, colour, roughness, metal)` answers the share
of a light that leaves a surface toward the eye, a red, green and blue. Multiply
it by the light's colour and strength, and add the lights up:

```wgsl
let share = gfxLight(normal, toEye, toLight, colour, 0.4, 0.0);
let light = share * lamp * reaches + colour * sky;
```

- The three directions are unit vectors that point away from the surface.
- `colour` is linear light, so a colour from a picture goes through
  `gfxFromSrgb` first, unless its texture's format is sRGB.
- `roughness` runs from 0, polished, to 1, chalky. `metal` is 1 for a metal and
  0 for anything else.

A surface does not give back more light than it receives, and a rough one
spreads it in every direction. A rough white surface facing a light of strength
1 is therefore about 0.3 bright, and a strength of about 3.5 makes it white. A
polished one is much brighter in its highlight. `gfxLight` knows the lights you
give it and nothing of the light that comes from everywhere else, so a scene
adds a little of its own, `colour * sky` above, or its shadows are black.

## A soft shadow

`gfxShadowSoft(map, nearer, place, radius)` answers how much of the light gets
past what is in the shadow map: 0 in the middle of a shadow, 1 outside it.
`map` and `nearer` are the two bindings `gfxBindDepth` fills, and `place` is the
surface as the light sees it: x and y from 0 to 1 across the map, with y down,
and its depth. [Shadows and an antialiased
window](gfx-games.md#shadows-and-an-antialiased-window) describes the map.

- `radius` is how far the edge spreads to each side, in texels of the map, and
  half a texel more: at 0 it is still one texel wide. Up to 2 the edge is a
  smooth ramp. Past that it is made of five steps, which show more as the radius
  grows; a map of more texels hides them.
- Take a small number from the depth, as the program does with `0.002`. Without
  it a lit surface shades itself in stripes. A larger radius needs a larger one,
  because it compares the surface with places farther along its slope.
- Outside the map, and nearer or farther than it reaches, there is no shadow.
- The edge is as soft everywhere. It does not widen with the distance from what
  casts the shadow.

## From light to the screen

Lights add up past 1, and a screen shows 0 to 1. Tone mapping brings the one
into the other, once, after the last light:

- `gfxToneAces(c)` is a curve like film's. It adds contrast, and reaches full
  white at a strength of about 7.
- `gfxToneReinhard(c, white)` is a gentler one, and `white` is the strength that
  becomes full white.

Both take and answer linear light, and a screen wants sRGB. Something has to
encode the colour, once: encoded twice the picture is washed out, and not at all
it is too dark. In a shader for the window, the GPU does it where it can when
[`windowSrgb`](gfx-games.md#shadows-and-an-antialiased-window) is set, and
`gfxToSrgb` does it elsewhere. `app.windowSrgb` says which once `setup` has run,
so the program's hook reads it each frame, and `post` hands it to the shader. A
browser calls `post` itself, and its GPU always encodes when asked.

`windowSrgb` changes nothing about a target. One of `GFX_FORMAT_SCENE` encodes
what is drawn into it on some windows and not on others, so do not finish a
picture there. Draw linear light into a `GFX_FORMAT_RGBA16F` target, and tone
map and encode in a last pass on `GFX_TARGET_WINDOW`.

## Noise

`gfxNoise2(p)` and `gfxNoise3(p)` are smooth patterns from 0 to 1, with about one
bump a unit: multiply `p` to make them finer, and pass a time as the third
number to make one move. `gfxFbm2(p, octaves)` adds finer layers on top, for
clouds, rock and dirt. `gfxHash2(p)` is one random number for each unit square.

```wgsl
let dirt = gfxFbm2(in.place.xz * 3.0, 5);
let colour = mix(in.colour, in.colour * 0.4, dirt);
```

## A normal map

`gfxBump(normal, place, uv, texel)` tilts a surface's normal by a normal map's
colour, with no tangents in the mesh. `place` is the surface's place in the
world, and `texel` is what the map holds at `uv`. A shader reads
[the targets `gfxBind` names](gfx-games.md#your-own-shaders), so draw the map
into a target first, with a shader of its own, and bind it:

```wgsl
@group(0) @binding(0) var smoothly: sampler;
@group(0) @binding(1) var bumps: texture_2d<f32>;
```

```wgsl
let texel = textureSample(bumps, smoothly, in.uv).xyz;
let normal = gfxBump(normalize(in.normal), in.place, in.uv, texel);
```

It is for a fragment entry only. It compares a pixel with the ones next to it,
so call it at the top of the entry. A browser refuses a shader that calls it
where only some pixels get to, such as inside an `if` on a value of the pixel. A
native build does not, so try the page too.

The map's green points up the picture, and a flat map is `(0.5, 0.5, 1)`. For one
whose green points down, pass `1.0 - texel.g` as the green.


## A glow around bright parts

`nish/gfx/bloom` makes what is brighter than white glow. Unlike the strings
above it draws passes of its own, so there is nothing to join:

- `gfxBloomSetup(levels)`, once in `setup`, declares its targets and shaders. It
  answers false when the program has too few left for it.
- `gfxBloom(source, threshold)`, in a frame, draws the glow of `source` and
  answers the target that holds it, at half the scene's size.

This program draws three lamps of strength 0.8, 4 and 16. The first is under the
threshold and has no glow, and the last has the brightest one.

<!-- nish:ok -->
```ts
import { App, runApp } from "nish/gfx"
import { gfxBloom, gfxBloomSetup } from "nish/gfx/bloom"
import { GFX_FORMAT_RGBA16F, GFX_FORMAT_WINDOW, GFX_LOAD_CLEAR, GFX_TARGET_WINDOW, gfxBind, gfxDraw, gfxPass, gfxPassHeight, gfxPassWidth, gfxShader, gfxTargetScaled, gfxUniform } from "nish/gfx/pass"
import { WGSL_SRGB, WGSL_TONE } from "nish/gfx/wgsl"

/** One triangle over the whole target. `uv` is 0 to 1 across it and down it. */
const SCREEN: string = `
@group(0) @binding(4) var<uniform> u: array<vec4<f32>, 4>;
struct Out { @builtin(position) at: vec4<f32>, @location(0) uv: vec2<f32> }

@vertex fn vs(@builtin(vertex_index) i: u32) -> Out {
  let uv = vec2<f32>(f32((i << 1u) & 2u), f32(i & 2u));
  return Out(vec4<f32>(uv.x * 2.0 - 1.0, 1.0 - uv.y * 2.0, 0.0, 1.0), uv);
}
`

/** Three lamps in linear light. `u[0].x` is the target's width over its height. */
const LAMPS: string = `
@fragment fn fs(in: Out) -> @location(0) vec4<f32> {
  let p = (in.uv - 0.5) * vec2<f32>(u[0].x, 1.0);
  var light = vec3<f32>(0.01, 0.012, 0.02);
  light += step(length(p - vec2<f32>(-0.5, 0.0)), 0.07) * 0.8 * vec3<f32>(1.0, 0.6, 0.3);
  light += step(length(p), 0.07) * 4.0 * vec3<f32>(1.0, 0.6, 0.3);
  light += step(length(p - vec2<f32>(0.5, 0.0)), 0.07) * 16.0 * vec3<f32>(1.0, 0.6, 0.3);
  return vec4<f32>(light, 1.0);
}
`

/** The lamps and a fifth of their glow, tone mapped. `u[0].x` is 1 when the GPU encodes sRGB. */
const LAST: string = `
@group(0) @binding(0) var smoothly: sampler;
@group(0) @binding(1) var lamps: texture_2d<f32>;
@group(0) @binding(2) var glow: texture_2d<f32>;

@fragment fn fs(in: Out) -> @location(0) vec4<f32> {
  let light = textureSample(lamps, smoothly, in.uv).rgb + 0.2 * textureSample(glow, smoothly, in.uv).rgb;
  let toned = gfxToneAces(light);
  return vec4<f32>(select(gfxToSrgb(toned), toned, u[0].x == 1.0), 1.0);
}
`

const LEVELS: i32 = 5
const THRESHOLD: f64 = 1.0
const BLACK: f64 = 0.0
const FULL: f64 = 1.0
/** The lamps' target, their shader, and the last pass's shader. */
const IDS = new Int32Array(3)
/** 1 when the GPU encodes sRGB for the window, 0 when the shader has to. */
const ENCODES = new Float64Array(1)

export const draw = (alpha: f64): void => {}

export const setup = (): void => {
  IDS[0] = gfxTargetScaled(1, GFX_FORMAT_RGBA16F) // holds light above 1
  IDS[1] = gfxShader(SCREEN + LAMPS, GFX_FORMAT_RGBA16F)
  IDS[2] = gfxShader(WGSL_TONE + WGSL_SRGB + SCREEN + LAST, GFX_FORMAT_WINDOW)
  gfxBloomSetup(LEVELS)
}

export const post = (alpha: f64): void => {
  gfxPass(IDS[0], GFX_LOAD_CLEAR, BLACK, BLACK, BLACK, FULL)
  gfxUniform(0, toF64(gfxPassWidth()) / toF64(gfxPassHeight()))
  gfxDraw(IDS[1], 3)

  const glow = gfxBloom(IDS[0], THRESHOLD)

  gfxPass(GFX_TARGET_WINDOW, GFX_LOAD_CLEAR, BLACK, BLACK, BLACK, FULL)
  gfxBind(1, IDS[0])
  gfxBind(2, glow) // after gfxPass, which clears the binds
  gfxUniform(0, ENCODES[0])
  gfxDraw(IDS[2], 3)
}

export const start = (): i32 => {
  const app = new App(draw)
  app.windowSrgb = true // the GPU encodes, where it can
  ENCODES[0] = 1.0 // a browser's always can, and calls `post` itself
  app.setup = setup
  app.post = (alpha: f64): void => {
    ENCODES[0] = app.windowSrgb ? 1.0 : 0.0 // what this window's GPU can do
    post(alpha)
  }
  return runApp(app)
}

export const main = (): i32 => start()
```

- Draw the source into a `GFX_FORMAT_RGBA16F` target, in linear light. A target
  of 8 bits a colour holds nothing above 1, so with a threshold of 1 nothing in
  it glows.
- The threshold is a luminance, where 1 is white. It is compared with the average
  of a few pixels, so one bright pixel alone may have to be several times
  brighter than the threshold to glow.
- How strongly to add the glow is up to your shader: this one adds a fifth of
  it. Add it before the tone mapping, while both are still linear light.
- `gfxBloom` opens passes of its own. Call it between two of yours, and open
  your next pass, with its binds, after it. Your uniforms stay as you set them.
- A program has one glow at a time. Call `gfxBloom` twice in a frame and the
  second draws over the first, so draw with the first before that.
- In a program with no bloom, because no call to `gfxBloomSetup` answered true,
  `gfxBloom` answers -1 and the frame draws none of its passes.
- With `app.dynamicResolution` on, a frame draws only part of each scaled target,
  the glow's included, so your last shader has to
  [read only that part](gfx-games.md#your-own-shaders). The bloom itself already
  does.

More levels make the glow wider and brighter, and cost more of what a program
may have, 8 targets, 32 shaders and 512 draws a frame:

| Levels | Targets | Targets left | Shaders | Draws a frame | Draws left |
| --- | --- | --- | --- | --- | --- |
| 1 | 1 | 7 | 2 | 1 | 511 |
| 2 | 2 | 6 | 2 | 3 | 509 |
| 3 | 3 | 5 | 2 | 5 | 507 |
| 4 | 4 | 4 | 2 | 7 | 505 |
| 5 | 5 | 3 | 2 | 9 | 503 |

Your own source is one target more, and your own shaders and draws come out of
what is left. The first level's target is half the scene's width and height, and
each one after it half of the one before. The shaders' text counts toward
`GFX_MAX_SHADER_BYTES` too, a little over 2 KB of its 64. A program has one
bloom: a second `gfxBloomSetup` answers false and changes nothing.

The [`nish/gfx/bloom` reference](../../reference/gfx/bloom.md) gives both
functions in full, and [the neon trails demo](gfx-games.md#neon-trails-through-hdr-bloom)
uses them in a game.

## All of it in one scene

`examples/gfx/demos/courtyard.ts` draws a stone courtyard at dusk with all six
strings, the glow, and the shapes, culling and picking of
[`nish/gfx` maths](gfx-math.md). It loads no picture: brick, tile and stone, and
the bumps on them, are made from noise at start.

`courtyard-scene.ts` draws a frame in four steps:

1. **The shadow map.** Every object but the paving, drawn from the sun into a
   depth target of 2048 by 1024.
2. **The scene, in linear light.** `frustumSpheres4` picks the objects the
   camera may see, and one draw a shape draws those of its kind into an
   `RGBA16F` target. The shader calls `gfxBump` for the normal, `gfxLight` for
   the sun and the lamps within ten metres, and `gfxShadowSoft` for the sun's
   shadow. A surface reads its own pictures one to four times, more the steeper
   the slant, at a level the shader works out. The sky is one triangle behind
   it all, with clouds from `gfxFbm2`.
3. **The glow.** `gfxBloom` with a threshold of 1.2, over five levels.
4. **The picture.** The scene and 0.24 of the glow, through `gfxToneAces` and,
   where the target does not do it itself, `gfxToSrgb`. A little of `gfxHash2`
   hides the steps between two dark shades. The scene's target has one sample a
   pixel, so this pass also smooths edges: where the pixels around one differ in
   brightness, it mixes in two reads along the edge. In a browser that draws on
   the processor that is cheaper than a target of four samples.

`gfxBloom` answers -1 when it cannot draw, and -1 names no target to read. The
last pass then binds the scene in the place of the glow and adds none of it.

The page sets `app.dynamicResolution`, so on a slow device a frame draws only
the top left of the scene's target. The last pass reads no further than that
part: it takes the share drawn from `gfxPassScale()`, and keeps each read half a
pixel inside.

Drag with the mouse or one finger to go round, and use the wheel or two fingers
to come closer. Click or tap a metal sphere to light it, and again to put it
out. The camera goes round by itself from the start, and again once the
courtyard has been left alone for three seconds. F1 shows or hides the frame time
and how many of the 844 objects were drawn.

Besides the harness's flags, the demo takes these:

| Flag | What |
| --- | --- |
| `--cull-off` | Draws every object, seen or not. |
| `--play LIST` | Pushes input as the frames go by: up to 80 events of five numbers, `frame,kind,finger,x,y`. Kinds 0 to 2 press, move and release the mouse, 3 turns the wheel, 4 to 6 put down, move and lift a finger, and 7 gains or loses the focus. A list it cannot read exits 2. |
| `--frame-ms MS` | Steps each frame by MS milliseconds, more than 0 and up to 1000. Any other value exits 2. |
| `--scale S` | Draws at S of the picture's width and height, from 0.5 to 1, and spreads that over all of it. S is rounded down to a sixteenth, so `--scale 0.73` draws at 0.6875. Any other value exits 2. It is 1 without the flag, however slow the frames. |
| `--held` | Prints the objects drawn, the camera's pose, and the spheres' glow and places on the screen. |
| `--held-each` | Prints that line after every frame too, with `each ` before it. |
| `--grid` | Prints the last offscreen frame as 64 by 36 cells. |
| `--rgba` | Prints the last offscreen frame's RGBA bytes as hex. |

```sh
NISH_GFX_PREFIX=$PWD/build/gfx/linux-x86_64 nish examples/gfx/demos/courtyard.ts --link courtyard
./courtyard --windowed
./courtyard --offscreen --size 320x180 --time 0 --frames 1 --grid
```

The gfx tests pin the first frame as a grid. They also build copies of the demo,
each with one thing taken out: the images, the bumps, the light, the shadow, the
culling, the glow or the easing. Each copy must fail the test of the thing it
lacks.
