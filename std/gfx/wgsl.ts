/**
 * `nish/gfx/wgsl` — WGSL functions a program joins in front of its own shader.
 *
 *     import { WGSL_LIGHT, WGSL_TONE } from "nish/gfx/wgsl"
 *
 *     const shader = gfxShader(WGSL_LIGHT + WGSL_TONE + MY_SHADER, GFX_FORMAT_SCENE)
 *
 * Each string holds functions and nothing else: no bindings, no entry points
 * and no settings, so a texture or a sampler is a parameter. Every name in
 * them starts `gfx`. A string stands alone and needs none of the others, and
 * a string joined twice declares its functions twice, which WGSL refuses.
 *
 * A program carries the strings it names and none of the others. The ones it
 * does name count against `nish/gfx/pass`'s `GFX_MAX_SHADER_BYTES`, so what
 * would be a comment in the WGSL is said here instead.
 */

/**
 * Tone mapping: light of any strength into the 0 to 1 a screen shows. The
 * answer is still linear; encoding it for the screen is `WGSL_SRGB`'s, or the
 * target's own when its format is sRGB.
 *
 * - `gfxToneAces(c: vec3<f32>) -> vec3<f32>`: the filmic curve of the ACES
 *   reference, as Krzysztof Narkowicz fitted it (2015). It darkens the
 *   shadows a little and reaches 1 at a strength of about 7.
 * - `gfxToneReinhard(c: vec3<f32>, white: f32) -> vec3<f32>`: `c / (1 + c)`,
 *   stretched so that a strength of `white`, above 0, is 1 (Reinhard and
 *   others, "Photographic Tone Reproduction for Digital Images", 2002,
 *   equation 4). It is worked on each channel, not on the luminance, so no
 *   channel passes 1 while another is dim.
 *
 * A strength below 0 is read as 0.
 */
export const WGSL_TONE: string = `
fn gfxToneAces(c: vec3<f32>) -> vec3<f32> {
  let x = max(c, vec3<f32>(0.0));
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), vec3<f32>(0.0), vec3<f32>(1.0));
}
fn gfxToneReinhard(c: vec3<f32>, white: f32) -> vec3<f32> {
  let x = max(c, vec3<f32>(0.0));
  return min(x * (1.0 + x / (white * white)) / (1.0 + x), vec3<f32>(1.0));
}
`

/**
 * The sRGB transfer function of IEC 61966-2-1, both ways, a channel at a time.
 *
 * - `gfxToSrgb(c: vec3<f32>) -> vec3<f32>`: linear light to the value a screen
 *   takes.
 * - `gfxFromSrgb(c: vec3<f32>) -> vec3<f32>`: a picture's value to linear light.
 *
 * A target or texture whose format is sRGB does this itself, and doing it
 * twice washes the picture out. A value below 0 is read as 0.
 */
export const WGSL_SRGB: string = `
fn gfxToSrgb(c: vec3<f32>) -> vec3<f32> {
  let x = max(c, vec3<f32>(0.0));
  return select(1.055 * pow(x, vec3<f32>(1.0 / 2.4)) - 0.055, 12.92 * x, x <= vec3<f32>(0.0031308));
}
fn gfxFromSrgb(c: vec3<f32>) -> vec3<f32> {
  let x = max(c, vec3<f32>(0.0));
  return select(pow((x + 0.055) / 1.055, vec3<f32>(2.4)), x / 12.92, x <= vec3<f32>(0.04045));
}
`

/**
 * Value noise: a random number at every whole place, and a smooth blend
 * between them. Every answer is from 0 to 1.
 *
 * - `gfxHash2(p: vec2<f32>) -> f32`: the random number of the unit square `p`
 *   is in, the same at every place in it and always below 1.
 * - `gfxNoise2(p: vec2<f32>) -> f32` and `gfxNoise3(p: vec3<f32>) -> f32`:
 *   smooth noise with one bump a unit, so scale `p` to size it. The third
 *   number of `gfxNoise3` can be a time.
 * - `gfxFbm2(p: vec2<f32>, octaves: i32) -> f32`: `gfxNoise2` summed over
 *   `octaves` layers, each twice as fine and half as strong as the last.
 *   `octaves` is read as 1 below 1 and as 8 above 8.
 *
 * The random numbers are worked in whole numbers (the finalizer of Austin
 * Appleby's MurmurHash3), not from the usual sine, whose low digits differ
 * from one GPU to the next: a pattern is the same on every one. The string
 * also declares `gfxHashMix` and `gfxHash3`, which these call.
 */
export const WGSL_NOISE: string = `
fn gfxHashMix(n: u32) -> u32 {
  var h = n;
  h = (h ^ (h >> 16u)) * 0x85ebca6bu;
  h = (h ^ (h >> 13u)) * 0xc2b2ae35u;
  return h ^ (h >> 16u);
}
fn gfxHash3(p: vec3<f32>) -> f32 {
  let c = bitcast<vec3<u32>>(vec3<i32>(floor(p)));
  let h = gfxHashMix(c.x ^ gfxHashMix(c.y ^ gfxHashMix(c.z + 0x9e3779b9u)));
  return f32(h >> 8u) / 16777216.0;
}
fn gfxHash2(p: vec2<f32>) -> f32 {
  return gfxHash3(vec3<f32>(p, 0.0));
}
fn gfxNoise2(p: vec2<f32>) -> f32 {
  let i = floor(p);
  let f = p - i;
  let s = f * f * (3.0 - 2.0 * f);
  let near = mix(gfxHash2(i), gfxHash2(i + vec2<f32>(1.0, 0.0)), s.x);
  let far = mix(gfxHash2(i + vec2<f32>(0.0, 1.0)), gfxHash2(i + vec2<f32>(1.0, 1.0)), s.x);
  return mix(near, far, s.y);
}
fn gfxNoise3(p: vec3<f32>) -> f32 {
  let i = floor(p);
  let f = p - i;
  let s = f * f * (3.0 - 2.0 * f);
  var level = array<f32, 2>(0.0, 0.0);
  for (var k = 0; k < 2; k++) {
    let z = f32(k);
    let near = mix(gfxHash3(i + vec3<f32>(0.0, 0.0, z)), gfxHash3(i + vec3<f32>(1.0, 0.0, z)), s.x);
    let far = mix(gfxHash3(i + vec3<f32>(0.0, 1.0, z)), gfxHash3(i + vec3<f32>(1.0, 1.0, z)), s.x);
    level[k] = mix(near, far, s.y);
  }
  return mix(level[0], level[1], s.z);
}
fn gfxFbm2(p: vec2<f32>, octaves: i32) -> f32 {
  var place = p;
  var strength = 1.0;
  var sum = 0.0;
  var most = 0.0;
  for (var k = 0; k < clamp(octaves, 1, 8); k++) {
    sum += gfxNoise2(place) * strength;
    most += strength;
    place = place * 2.0 + vec2<f32>(17.0, 31.0);
    strength *= 0.5;
  }
  return sum / most;
}
`

/**
 * What one light does to a surface.
 *
 * - `gfxLight(normal: vec3<f32>, toEye: vec3<f32>, toLight: vec3<f32>, colour:
 *   vec3<f32>, roughness: f32, metal: f32) -> vec3<f32>`: the share of the
 *   light arriving from `toLight` that leaves toward `toEye`. Multiply it by
 *   the light's colour, and by `gfxShadowSoft`'s answer when there is a
 *   shadow; add the lights up.
 *
 * The three directions are unit vectors that point away from the surface.
 * `colour` is linear. `roughness` is 0 for a polished surface to 1 for a chalky
 * one, and below 0.08 is read as 0.08, which keeps a highlight inside what a
 * 16-bit float target holds unless the surface is seen edge on. `metal` is 0
 * for anything that is not a metal and 1 for one.
 *
 * A surface never gives back more than it receives, and a rough one spreads it
 * in every direction, so a rough white one that faces a light of strength 1 is
 * about 0.3 bright: a light of strength 3.5 makes it white. A surface that
 * faces away from the light, or from the eye, answers 0.
 *
 * The highlight is the GGX distribution (Walter and others, "Microfacet Models
 * for Refraction through Rough Surfaces", 2007), with the height-correlated
 * Smith shadowing of Heitz ("Understanding the Masking-Shadowing Function in
 * Microfacet-Based BRDFs", 2014) and Schlick's Fresnel approximation (1994).
 * The rest is a matte surface under a clear coat: what the coat mirrors on
 * the way in, and again on the way out, does not reach the colour.
 */
export const WGSL_LIGHT: string = `
fn gfxLight(normal: vec3<f32>, toEye: vec3<f32>, toLight: vec3<f32>, colour: vec3<f32>, roughness: f32, metal: f32) -> vec3<f32> {
  let between = toEye + toLight;
  let nl = min(dot(normal, toLight), 1.0);
  let nv = min(dot(normal, toEye), 1.0);
  if (nl <= 0.0 || nv <= 0.0 || dot(between, between) < 1e-8) {
    return vec3<f32>(0.0);
  }
  let h = normalize(between);
  let rough = clamp(roughness, 0.08, 1.0);
  let a = rough * rough;
  let a2 = a * a;
  let nh = dot(normal, h);
  let off = cross(normal, h);
  let d = dot(off, off) + a2 * nh * nh;
  let spread = a2 / (3.14159265 * d * d);
  let seen = 0.5 / (nl * sqrt(nv * nv * (1.0 - a2) + a2) + nv * sqrt(nl * nl * (1.0 - a2) + a2));
  let head = mix(vec3<f32>(0.04), colour, metal);
  let mirrored = head + (1.0 - head) * pow(clamp(1.0 - dot(toLight, h), 0.0, 1.0), 5.0);
  let through = (1.0 - head) * (1.0 - pow(1.0 - nl, 5.0)) * (1.0 - head) * (1.0 - pow(1.0 - nv, 5.0));
  let matte = colour * (1.0 - metal) * through / 3.14159265;
  return (matte + mirrored * spread * seen) * nl;
}
`

/**
 * A normal map on a surface that carries no tangents.
 *
 * - `gfxBump(normal: vec3<f32>, place: vec3<f32>, uv: vec2<f32>, texel:
 *   vec3<f32>) -> vec3<f32>`: `normal` tilted as `texel`, the normal map's
 *   colour at `uv`, says. `normal` is a unit vector, or the tilt comes out too
 *   strong or too weak. `place` is where the surface is, in the space `normal`
 *   is in, and the answer is a unit vector in that space.
 *
 * It calls `dpdx` and `dpdy`, so **it is for a fragment entry only**, and
 * belongs at the top of one: a browser refuses a shader that calls it where only
 * some pixels get to, such as inside an `if` on a value of the pixel. A native
 * build does not refuse it.
 *
 * The map is the usual kind: red tilts toward `+u`, green up the picture,
 * against `v`, which runs down it, and `(0.5, 0.5, 1)` is flat and leaves
 * `normal` as it is. `texel` is the map's numbers as they are stored, with no
 * sRGB decoding. For a map whose green runs down the picture, pass
 * `1.0 - texel.g`. Where `uv` does not change across the surface there is no
 * direction to tilt in, and the answer is `normal`.
 *
 * The directions of `u` and `v` come from how `place` and `uv` change from a
 * pixel to the next, the method of Christian Schüler ("Normal Mapping without
 * Precomputed Tangents", ShaderX5, 2006).
 */
export const WGSL_BUMP: string = `
fn gfxBump(normal: vec3<f32>, place: vec3<f32>, uv: vec2<f32>, texel: vec3<f32>) -> vec3<f32> {
  let right = dpdx(place);
  let down = dpdy(place);
  let uvRight = dpdx(uv);
  let uvDown = dpdy(uv);
  let acrossDown = cross(down, normal);
  let acrossRight = cross(normal, right);
  let turn = sign(dot(right, acrossDown));
  let alongU = (acrossDown * uvRight.x + acrossRight * uvDown.x) * turn;
  let alongV = (acrossDown * uvRight.y + acrossRight * uvDown.y) * turn;
  let most = max(dot(alongU, alongU), dot(alongV, alongV));
  if (most <= 0.0) {
    return normalize(normal);
  }
  let tilt = texel * 2.0 - 1.0;
  return normalize((alongU * tilt.x - alongV * tilt.y) * inverseSqrt(most) + normal * tilt.z);
}
`

/**
 * A shadow with a soft edge, from a shadow map.
 *
 * - `gfxShadowSoft(map: texture_depth_2d, nearer: sampler_comparison, place:
 *   vec3<f32>, radius: f32) -> f32`: how much of the light reaches a surface,
 *   0 in the middle of a shadow to 1 outside it. `map` and `nearer` are what
 *   `gfxBindDepth` binds, at 8 and 9. `place` is the surface as the light sees
 *   it: x and y from 0 to 1 across the map, y down, and the depth in it, less
 *   a small bias. `radius` is how far to each side the comparisons reach, in
 *   the map's texels. Each blends over a texel, so the edge spreads half a
 *   texel more than that, and is one texel wide at 0.
 *
 * It is percentage-closer filtering (Reeves and others, "Rendering Antialiased
 * Shadows with Depth Maps", 1987): 25 comparisons over a square, averaged, so
 * the edge is as soft everywhere and does not widen with the distance from
 * what casts it. A radius up to 2 is a smooth ramp;
 * past that the edge is five steps, which show more as it grows.
 *
 * A place off the map, or outside its depths, is lit. Nearer to the light is the
 * smaller depth, in the map and in `place`: over a map drawn with reversed
 * depth the answer is the wrong way round.
 */
export const WGSL_SHADOW: string = `
fn gfxShadowSoft(map: texture_depth_2d, nearer: sampler_comparison, place: vec3<f32>, radius: f32) -> f32 {
  if (any(place < vec3<f32>(0.0)) || any(place > vec3<f32>(1.0))) {
    return 1.0;
  }
  let step = 0.5 * radius / vec2<f32>(textureDimensions(map));
  var lit = 0.0;
  for (var y = -2; y <= 2; y++) {
    for (var x = -2; x <= 2; x++) {
      lit += textureSampleCompareLevel(map, nearer, place.xy + vec2<f32>(f32(x), f32(y)) * step, place.z);
    }
  }
  return lit / 25.0;
}
`
