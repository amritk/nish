// The diorama scene (WP89 S18): a paper theatre on a table. The set is one
// raymarched slab of ground with a water-filled trench across it and a ridge
// of cliffs behind, lit by a low sun with soft shadows and ambient occlusion;
// the water ripples, reflects the set and the cards standing over it, and
// shows the trench floor through it. In front of and on the set stand forty
// cut-out cards, flat 2D art on vertical planes: clouds drifting behind the
// cliffs, pines on their tops, round trees, three houses with lit windows,
// bushes, rocks, grass that sways, and a walking character. Each card's art
// is a signed-distance shape evaluated in its fragment shader, so the art is
// made at start-up and there is no image asset. A card is alpha tested
// against its shape, depth tested against the set, bevelled at its cut edge,
// lit by the sun with the set's shadow and the other cards' shadows on it,
// and casts a soft shadow of its own onto the set and the cards behind it.
//
// The camera orbits the diorama in perspective with depth of field. Space
// blends it, in one second, to an orthographic side view: one projection
// matrix interpolated between the two, so the scene flattens into a 2D
// side-scroller where the arrows walk the character and the layers slide
// past each other in parallax. Space again blends back.
//
// A frame is one compute dispatch and three passes. The dispatch ranks the
// cards by their depth along the view on the GPU, farthest first, into a
// storage buffer of forty ids. Then the set is drawn into the scene target,
// writing its depth into alpha; a copy of it into a second target, with all
// forty cards drawn over it in one instanced draw, six vertices an instance,
// each instance reading its card's id from the ranked order, so they paint
// back to front; then a depth-of-field gather back into the scene target,
// which keeps the depth in alpha. Every number
// the frame reads lives in this module's typed arrays, so a step and a
// frame allocate nothing.
//
// diorama.ts runs it on the demo harness, and tests/gfx/checks/diorama.js
// reads its grids.
// smoke: skip the module has no main; diorama.ts links it, and tests/gfx.js runs that
import { GfxInput } from "nish/gfx/input"
import {
  GFX_FORMAT_SCENE,
  GFX_LOAD_CLEAR,
  GFX_TARGET_SCENE,
  gfxBind,
  gfxCompute,
  gfxDispatch,
  gfxDraw,
  gfxDrawInstanced,
  gfxPass,
  gfxPassHeight,
  gfxPassScale,
  gfxPassWidth,
  gfxShader,
  gfxStorage,
  gfxStorageBind,
  gfxTargetScaled,
  gfxUniform,
} from "nish/gfx/pass"
import {
  ACTION_MOVE,
  ACTION_PRESS,
  ACTION_RELEASE,
  EVENT_KEY,
  EVENT_MOUSE,
  KEY_CHAR,
  KEY_LEFT,
  KEY_RIGHT,
  KEY_SPACE,
  MOUSE_LEFT,
} from "nish/term"

// The uniforms every scene shader reads: u[0] and u[1] the clip x and y rows
// of the blended projection times the view, already remapped to the part of
// the target the pass scale draws; u[2] the view's depth row; u[3] the blend
// (0 perspective, 1 orthographic), the clock, 1 when the cards paint their
// rank (`dioramaRanks`) and otherwise 0, and the character packed as
// x + 16 + 64 * (left + 2 * moving). The ranking reads the same block at the
// compute layout's binding.
const UNIFORM_HEAD: string = `
@group(0) @binding(4) var<uniform> u: array<vec4<f32>, 4>;
`

// The texture a card reads the set's depth from, and the depth of field its
// colour and depth.
const TEXTURE_HEAD: string = `
@group(0) @binding(1) var t1: texture_2d<f32>;
`

// The ranking's view of the uniforms and the order it writes, card ids
// drawn first to last.
const RANK_HEAD: string = `
@group(0) @binding(8) var<uniform> u: array<vec4<f32>, 4>;
@group(0) @binding(0) var<storage, read_write> order: array<u32>;
`

// The cards' view of the ranked order.
const ORDER_HEAD: string = `
@group(0) @binding(6) var<storage, read> order: array<u32>;
`

// The fullscreen triangle's vertex shader, with the pixel's position in
// normalised device coordinates as a varying.
const FULLSCREEN: string = `
struct Full {
  @builtin(position) p: vec4<f32>,
  @location(0) ndc: vec2<f32>,
}
@vertex fn vs(@builtin(vertex_index) i: u32) -> Full {
  let x = f32((i << 1u) & 2u);
  let y = f32(i & 2u);
  var o: Full;
  o.p = vec4<f32>(x * 2.0 - 1.0, 1.0 - y * 2.0, 0.0, 1.0);
  o.ndc = o.p.xy;
  return o;
}
`

/**
 * The WGSL the set and the cards share: the set's distance function and its
 * lighting, the sky, the cards' shapes and their shadows. Every loop has a
 * constant bound, and nothing here samples a texture.
 */
export const DIORAMA_COMMON_WGSL: string = `
const SUN: vec3<f32> = vec3<f32>(-0.438634, 0.682318, -0.584845);
const COUNT: i32 = 40;
var<private> EMIT: f32 = 0.0;
fn hash(c: vec2<f32>) -> f32 {
  var v = bitcast<vec2<u32>>(vec2<i32>(c));
  v = v * 1664525u + vec2<u32>(1013904223u);
  v.x = v.x + v.y * 1664525u;
  v.y = v.y + v.x * 1664525u;
  v = v ^ (v >> vec2<u32>(16u));
  v.x = v.x + v.y * 1664525u;
  v.y = v.y + v.x * 1664525u;
  v = v ^ (v >> vec2<u32>(16u));
  return f32(v.x >> 8u) / 16777216.0;
}
fn smin(a: f32, b: f32, k: f32) -> f32 {
  let h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}
fn box3(p: vec3<f32>, b: vec3<f32>) -> f32 {
  let q = abs(p) - b;
  return length(max(q, vec3<f32>(0.0))) + min(max(q.x, max(q.y, q.z)), 0.0);
}
fn box2(p: vec2<f32>, b: vec2<f32>) -> f32 {
  let q = abs(p) - b;
  return length(max(q, vec2<f32>(0.0))) + min(max(q.x, q.y), 0.0);
}
fn seg(p: vec2<f32>, a: vec2<f32>, b: vec2<f32>) -> f32 {
  let pa = p - a;
  let ba = b - a;
  let h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h);
}
// A triangle standing on y = base, hw wide each side and tall high.
fn tri(q: vec2<f32>, base: f32, hw: f32, tall: f32) -> f32 {
  let e = (abs(q.x) * tall + hw * (q.y - base) - hw * tall) / length(vec2<f32>(tall, hw));
  return max(e, base - q.y);
}
// The ridge's height along x.
fn ridge(x: f32) -> f32 {
  return 1.6 + 0.8 * sin(0.7 * x + 1.0) + 0.5 * sin(1.9 * x + 0.3);
}
// The set's distance and material: 0 the ground, 1 the cliffs.
fn map(p: vec3<f32>) -> vec2<f32> {
  let slab = box3(p - vec3<f32>(0.0, -1.5, 1.5), vec3<f32>(13.7, 1.2, 5.2)) - 0.3;
  let cut = box3(p - vec3<f32>(0.0, 0.6, 1.9), vec3<f32>(13.2, 1.4, 0.9));
  let ground = -smin(-slab, cut, 0.25);
  let cliff = max(max(box2(vec2<f32>(p.x, p.z - 6.0), vec2<f32>(13.4, 0.7)) - 0.3, (p.y - ridge(p.x)) / 1.8), -p.y - 3.0);
  return vec2<f32>(smin(ground, cliff, 0.3), select(0.0, 1.0, cliff < ground));
}
fn normal(p: vec3<f32>) -> vec3<f32> {
  let e = vec2<f32>(0.0015, -0.0015);
  return normalize(
    e.xyy * map(p + e.xyy).x + e.yyx * map(p + e.yyx).x +
    e.yxy * map(p + e.yxy).x + e.xxx * map(p + e.xxx).x);
}
// Where the ray enters and leaves the box the set fits in; tmax < tmin for a miss.
fn bounds(ro: vec3<f32>, rd: vec3<f32>) -> vec2<f32> {
  let inv = 1.0 / select(rd, vec3<f32>(1.0e-6), abs(rd) < vec3<f32>(1.0e-6));
  let a = (vec3<f32>(-14.2, -3.2, -4.2) - ro) * inv;
  let b = (vec3<f32>(14.2, 3.5, 7.2) - ro) * inv;
  let lo = min(a, b);
  let hi = max(a, b);
  return vec2<f32>(max(max(lo.x, lo.y), max(lo.z, 0.0)), min(hi.x, min(hi.y, hi.z)));
}
// The ray's distance to its first hit on the set and the material; a
// distance below 0 for none.
fn march(ro: vec3<f32>, rd: vec3<f32>, steps: i32) -> vec2<f32> {
  let span = bounds(ro, rd);
  if (span.y < span.x) {
    return vec2<f32>(-1.0, 0.0);
  }
  var t = span.x;
  for (var i = 0; i < 128; i = i + 1) {
    if (i >= steps) {
      break;
    }
    let h = map(ro + rd * t);
    if (h.x < 0.0006 * t) {
      return vec2<f32>(t, h.y);
    }
    t = t + h.x * 0.9;
    if (t > span.y) {
      break;
    }
  }
  return vec2<f32>(-1.0, 0.0);
}
fn shadow(ro: vec3<f32>, rd: vec3<f32>, samples: i32) -> f32 {
  var lit = 1.0;
  var t = 0.05;
  var last = 1.0e3;
  for (var i = 0; i < 32; i = i + 1) {
    if (i >= samples) {
      break;
    }
    let h = map(ro + rd * t).x;
    let y = h * h / (2.0 * last);
    let d = sqrt(max(h * h - y * y, 0.0));
    lit = min(lit, 6.0 * d / max(t - y, 1.0e-4));
    last = max(h, 1.0e-4);
    t = t + clamp(h, 0.03, 0.5);
    if (lit < 0.002 || t > 12.0) {
      break;
    }
  }
  return clamp(lit, 0.0, 1.0);
}
fn occlusion(p: vec3<f32>, n: vec3<f32>) -> f32 {
  var occ = 0.0;
  var weight = 1.0;
  for (var i = 0; i < 5; i = i + 1) {
    let h = 0.03 + 0.11 * f32(i);
    occ = occ + (h - map(p + n * h).x) * weight;
    weight = weight * 0.8;
  }
  return clamp(1.0 - 2.2 * occ, 0.0, 1.0);
}
fn sky(rd: vec3<f32>) -> vec3<f32> {
  var c = mix(vec3<f32>(1.0, 0.76, 0.54), vec3<f32>(0.24, 0.46, 0.86), smoothstep(-0.04, 0.2, rd.y));
  c = mix(c, vec3<f32>(0.42, 0.44, 0.6), smoothstep(-0.02, -0.4, rd.y));
  let s = max(dot(rd, SUN), 0.0);
  return c + vec3<f32>(1.0, 0.74, 0.44) * (0.35 * pow(s, 6.0) + 5.0 * smoothstep(0.9975, 0.999, s));
}
fn tone(x: vec3<f32>) -> vec3<f32> {
  let y = max(x, vec3<f32>(0.0));
  return clamp((y * (2.51 * y + 0.03)) / (y * (2.43 * y + 0.59) + 0.14), vec3<f32>(0.0), vec3<f32>(1.0));
}
// The view's haze at a depth along it.
fn haze(c: vec3<f32>, rd: vec3<f32>, depth: f32) -> vec3<f32> {
  let d = max(depth - 10.0, 0.0);
  return mix(c, sky(rd), 1.0 - exp(-0.0015 * d * d));
}
// The character: x, 1 facing left, 1 walking.
fn hero() -> vec3<f32> {
  let w = u[3].w;
  let f = floor(w / 64.0);
  return vec3<f32>(w - 64.0 * f - 16.0, f - 2.0 * floor(f * 0.5), floor(f * 0.5));
}
// Card i's x, y and z, where it stands, and its kind: the clouds drift and
// the character walks.
fn cardAt(i: i32) -> vec4<f32> {
  var a = CARD_A[clamp(i, 0, COUNT - 1)];
  if (a.w < 0.5) {
    let d = a.x + 0.25 * u[3].y;
    a.x = d - 32.0 * floor((d + 16.0) / 32.0);
  }
  if (a.w > 6.5) {
    a.x = hero().x;
  }
  return a;
}
fn circle(q: vec2<f32>, c: vec2<f32>, r: f32) -> f32 {
  return length(q - c) - r;
}
// A card's art at q, in units of its height from its foot: the colour and
// the signed distance to its cut edge, below 0 inside. b is its width,
// height, seed and tint. Sets EMIT to how much it glows.
fn shape(q0: vec2<f32>, kind: f32, b: vec4<f32>) -> vec4<f32> {
  var q = q0;
  let seed = b.z;
  let tint = b.w;
  let time = u[3].y;
  EMIT = 0.0;
  if (kind < 0.5) {
    let j = 0.06 * sin(seed * 7.0);
    var d = smin(circle(q, vec2<f32>(-0.6, 0.38 + j), 0.32), circle(q, vec2<f32>(-0.15, 0.55 - j), 0.42), 0.12);
    d = smin(d, circle(q, vec2<f32>(0.35, 0.5 + j), 0.38), 0.12);
    d = smin(d, circle(q, vec2<f32>(0.75, 0.35), 0.28), 0.12);
    d = max(d, 0.18 - q.y);
    let c = mix(vec3<f32>(0.74, 0.76, 0.88), vec3<f32>(1.0, 0.97, 0.93), smoothstep(0.15, 0.75, q.y)) * tint;
    return vec4<f32>(c, d);
  }
  if (kind < 1.5) {
    let trunk = box2(q - vec2<f32>(0.0, 0.1), vec2<f32>(0.035, 0.1));
    var d = trunk;
    var c = vec3<f32>(0.36, 0.22, 0.12);
    for (var i = 0; i < 3; i = i + 1) {
      let base = 0.15 + 0.25 * f32(i);
      let hw = 0.24 - 0.05 * f32(i);
      let t = tri(q + vec2<f32>(0.0, 0.015 * sin(q.x * 70.0 + seed)), base, hw, 0.45);
      if (t < d) {
        c = mix(vec3<f32>(0.08, 0.28, 0.17), vec3<f32>(0.2, 0.44, 0.22), tint) * (0.8 + 0.5 * (q.y - base));
      }
      d = min(d, t);
    }
    return vec4<f32>(c, d);
  }
  if (kind < 2.5) {
    let trunk = box2(q - vec2<f32>(0.0, 0.22), vec2<f32>(0.04, 0.22));
    var blob = smin(circle(q, vec2<f32>(0.0, 0.62), 0.3), circle(q, vec2<f32>(-0.17, 0.53), 0.22), 0.08);
    blob = smin(blob, circle(q, vec2<f32>(0.17, 0.55), 0.22), 0.08);
    blob = blob + 0.015 * sin(q.x * 41.0 + seed) * sin(q.y * 37.0);
    let leaf = mix(vec3<f32>(0.22, 0.5, 0.16), vec3<f32>(0.9, 0.46, 0.12), tint) * (0.75 + 0.45 * q.y);
    return vec4<f32>(select(vec3<f32>(0.36, 0.22, 0.12), leaf, blob < trunk), min(trunk, blob));
  }
  if (kind < 3.5) {
    let body = box2(q - vec2<f32>(0.0, 0.3), vec2<f32>(0.36, 0.3));
    let roof = tri(q, 0.58, 0.44, 0.36);
    let chimney = box2(q - vec2<f32>(0.2, 0.83), vec2<f32>(0.04, 0.1));
    let d = min(min(body, roof), chimney);
    let walls = mix(mix(vec3<f32>(0.93, 0.86, 0.7), vec3<f32>(0.85, 0.5, 0.36), clamp(tint * 2.0, 0.0, 1.0)),
      vec3<f32>(0.62, 0.74, 0.86), clamp(tint * 2.0 - 1.0, 0.0, 1.0));
    var c = select(walls, mix(vec3<f32>(0.55, 0.16, 0.12), vec3<f32>(0.2, 0.26, 0.42), tint), roof < body);
    if (chimney < 0.0) {
      c = vec3<f32>(0.4, 0.3, 0.28);
    }
    let window = box2(vec2<f32>(abs(q.x) - 0.18, q.y - 0.38), vec2<f32>(0.065, 0.07));
    if (window < 0.0) {
      let pane = step(0.012, abs(q.y - 0.38)) * step(0.012, abs(abs(q.x) - 0.18));
      c = mix(vec3<f32>(0.25, 0.16, 0.1), vec3<f32>(1.0, 0.8, 0.42), pane);
      EMIT = pane;
    }
    if (box2(q - vec2<f32>(0.0, 0.12), vec2<f32>(0.07, 0.12)) < 0.0) {
      c = vec3<f32>(0.22, 0.13, 0.08);
    }
    return vec4<f32>(c, d);
  }
  if (kind < 4.5) {
    var d = smin(circle(q, vec2<f32>(-0.42, 0.34), 0.34), circle(q, vec2<f32>(0.0, 0.5), 0.48), 0.1);
    d = smin(d, circle(q, vec2<f32>(0.42, 0.34), 0.34), 0.1);
    d = max(d + 0.012 * sin(q.x * 47.0 + seed) * sin(q.y * 43.0), -q.y);
    return vec4<f32>(mix(vec3<f32>(0.12, 0.34, 0.14), vec3<f32>(0.3, 0.5, 0.18), tint) * (0.7 + 0.5 * q.y), d);
  }
  if (kind < 5.5) {
    let d = max((length((q - vec2<f32>(0.0, 0.38)) / vec2<f32>(0.72, 0.55)) - 1.0) * 0.5, -q.y);
    let moss = smoothstep(0.55, 0.85, q.y + 0.1 * sin(q.x * 9.0 + seed)) * tint;
    return vec4<f32>(mix(vec3<f32>(0.52, 0.5, 0.48), vec3<f32>(0.32, 0.46, 0.2), moss), d);
  }
  if (kind < 6.5) {
    var d = 1.0e3;
    let cell = floor(q.x / 0.12 + 0.5);
    for (var k = -1; k <= 1; k = k + 1) {
      let n = cell + f32(k);
      let tall = 0.55 + 0.45 * hash(vec2<f32>(n, seed * 31.0));
      let lean = sin(time * 2.0 + n) * 0.08 * q.y * q.y + 0.05 * (hash(vec2<f32>(n, 7.0)) - 0.5) * q.y;
      let dx = q.x - n * 0.12 - lean;
      d = min(d, max(abs(dx) - 0.035 * (1.0 - q.y / tall), q.y - tall));
    }
    d = max(d, -q.y);
    return vec4<f32>(mix(vec3<f32>(0.14, 0.32, 0.1), vec3<f32>(0.55, 0.68, 0.24), q.y), d);
  }
  let h = hero();
  if (h.y > 0.5) {
    q.x = -q.x;
  }
  let ph = time * 10.0 * h.z;
  let sw = sin(ph) * h.z;
  let bob = 0.012 * abs(cos(ph)) * h.z;
  let hip = vec2<f32>(0.0, 0.4 + bob);
  let legs = min(seg(q, hip + vec2<f32>(0.025, 0.0), vec2<f32>(0.025 + 0.09 * sw, 0.04)),
    seg(q, hip - vec2<f32>(0.025, 0.0), vec2<f32>(-0.025 - 0.09 * sw, 0.04))) - 0.032;
  let coat = seg(q, vec2<f32>(0.0, 0.47 + bob), vec2<f32>(0.0, 0.63 + bob)) - 0.095 - 0.03 * clamp(0.55 + bob - q.y, 0.0, 1.0);
  let arm = seg(q, vec2<f32>(0.0, 0.63 + bob), vec2<f32>(0.03 - 0.09 * sw, 0.47 + bob)) - 0.028;
  let head = circle(q, vec2<f32>(0.01, 0.79 + bob), 0.085);
  let hat = min(box2(q - vec2<f32>(0.0, 0.885 + bob), vec2<f32>(0.07, 0.035)), box2(q - vec2<f32>(0.0, 0.855 + bob), vec2<f32>(0.115, 0.012)));
  var c = vec3<f32>(0.16, 0.18, 0.3);
  if (q.y < 0.08) {
    c = vec3<f32>(0.2, 0.12, 0.08);
  }
  if (coat < 0.0) {
    c = vec3<f32>(0.86, 0.17, 0.12);
  }
  if (arm < 0.0) {
    c = vec3<f32>(0.7, 0.12, 0.1);
  }
  if (head < 0.0) {
    c = select(vec3<f32>(0.97, 0.77, 0.6), vec3<f32>(0.1, 0.08, 0.1), circle(q, vec2<f32>(0.05, 0.8 + bob), 0.012) < 0.0);
  }
  if (hat < 0.0) {
    c = vec3<f32>(0.98, 0.78, 0.15);
  }
  return vec4<f32>(c, min(min(smin(legs, coat, 0.02), arm), min(head, hat)));
}
// How much of the sun reaches p past the cards, clouds aside, but card skip:
// each card between p and the sun shades it by its shape, softer the farther.
fn cardShadow(p: vec3<f32>, skip: i32) -> f32 {
  var lit = 1.0;
  for (var i = 0; i < COUNT; i = i + 1) {
    let a = cardAt(i);
    if (i == skip || a.w < 0.5) {
      continue;
    }
    let t = (a.z - p.z) / SUN.z;
    if (t <= 0.02) {
      continue;
    }
    let b = CARD_B[i];
    let h = p + SUN * t;
    let pen = 0.05 + 0.04 * t;
    if (abs(h.x - a.x) > 0.5 * b.x + pen || h.y < a.y - pen || h.y > a.y + b.y + pen) {
      continue;
    }
    let s = shape(vec2<f32>((h.x - a.x) / b.y, (h.y - a.y) / b.y), a.w, b);
    lit = min(lit, smoothstep(-pen, pen, s.w * b.y));
  }
  return lit;
}
// The nearest card the ray from o along r hits before tmax: its colour, lit
// flat, and 1 in w, or 0 in w for none.
fn cardRay(o: vec3<f32>, r: vec3<f32>, tmax: f32) -> vec4<f32> {
  var best = tmax;
  var c = vec4<f32>(0.0);
  if (abs(r.z) < 1.0e-4) {
    return c;
  }
  for (var i = 0; i < COUNT; i = i + 1) {
    let a = cardAt(i);
    let t = (a.z - o.z) / r.z;
    if (t <= 0.0 || t >= best) {
      continue;
    }
    let b = CARD_B[i];
    let h = o + r * t;
    let q = vec2<f32>((h.x - a.x) / b.y, (h.y - a.y) / b.y);
    if (abs(q.x) > 0.5 * b.x / b.y || q.y < 0.0 || q.y > 1.0) {
      continue;
    }
    let s = shape(q, a.w, b);
    if (s.w < 0.0) {
      best = t;
      c = vec4<f32>(s.rgb * (0.95 + 1.2 * EMIT), 1.0);
    }
  }
  return c;
}
// A hit on the set lit: the sun with the set's and the cards' shadows (only
// when full), sky light with occlusion, and bounce.
fn shadeSet(p: vec3<f32>, n: vec3<f32>, m: f32, full: bool) -> vec3<f32> {
  var albedo: vec3<f32>;
  let grain = hash(floor(p.xz * 7.0));
  if (m < 0.5) {
    let band = sin(p.y * 14.0 + 2.0 * sin(p.x * 1.3));
    albedo = mix(vec3<f32>(0.44, 0.29, 0.17), vec3<f32>(0.6, 0.44, 0.27), 0.5 + 0.5 * band);
    if (n.y > 0.6 || p.y > -0.07) {
      albedo = mix(vec3<f32>(0.3, 0.5, 0.17), vec3<f32>(0.44, 0.6, 0.22), grain);
    }
    if (n.y > 0.6 && p.y < -0.4) {
      albedo = mix(vec3<f32>(0.56, 0.5, 0.38), vec3<f32>(0.46, 0.42, 0.34), grain);
    }
  } else {
    albedo = mix(vec3<f32>(0.3, 0.25, 0.25), vec3<f32>(0.52, 0.4, 0.3), 0.5 + 0.5 * sin(p.y * 9.0 + 1.5 * sin(p.x * 2.0)));
    if (n.y > 0.72 && p.y > ridge(p.x) - 0.3) {
      albedo = mix(vec3<f32>(0.28, 0.46, 0.17), vec3<f32>(0.4, 0.56, 0.2), grain);
    }
  }
  let lit = max(dot(n, SUN), 0.0);
  var sun = lit;
  var ao = 1.0;
  if (full) {
    if (lit > 0.0) {
      sun = lit * shadow(p + n * 0.03, SUN, 24) * cardShadow(p, -1);
    }
    ao = occlusion(p, n);
  }
  let skylight = (0.55 + 0.45 * n.y) * ao;
  let bounce = clamp(0.5 - 0.5 * n.y, 0.0, 1.0) * ao;
  return albedo * (vec3<f32>(2.5, 2.1, 1.6) * sun + vec3<f32>(0.34, 0.4, 0.56) * skylight + vec3<f32>(0.2, 0.15, 0.1) * bounce);
}
// The depth along the view the alpha holds: 0 at 2 units, 1 at 32 or the sky.
fn depthOf(p: vec3<f32>) -> f32 {
  return clamp((dot(u[2].xyz, p) + u[2].w - 2.0) / 30.0, 0.0, 1.0);
}
`

// The set's fragment shader: the pixel's ray from the blended projection
// (the line where its clip x and y planes meet, from the eye's plane), the
// set marched along it, and the water over the trench.
const SET_MAIN: string = `
@fragment fn fs(v: Full) -> @location(0) vec4<f32> {
  let t = u[3].x;
  let wr = (1.0 - t) * u[2] + vec4<f32>(0.0, 0.0, 0.0, t);
  let r1 = u[0] - v.ndc.x * wr;
  let r2 = u[1] - v.ndc.y * wr;
  let n3 = u[2].xyz;
  let a = cross(r2.xyz, n3);
  let b = cross(n3, r1.xyz);
  let c = cross(r1.xyz, r2.xyz);
  let ro = (-r1.w * a - r2.w * b - u[2].w * c) / dot(r1.xyz, a);
  var rd = normalize(c);
  if (dot(rd, n3) < 0.0) {
    rd = -rd;
  }
  let hit = march(ro, rd, 96);
  // The backdrop lifts toward the top of the frame, so a level side view
  // still paints the sky's whole gradient.
  let up = normalize(rd + vec3<f32>(0.0, 0.32 * v.ndc.y + 0.1, 0.0));
  var col = sky(up);
  var depth = 1.0;
  var far = 1.0e3;
  if (hit.x > 0.0) {
    let p = ro + rd * hit.x;
    col = haze(shadeSet(p, normal(p), hit.y, true), up, dot(n3, p) + u[2].w);
    depth = depthOf(p);
    far = hit.x;
  }
  let tw = (-0.25 - ro.y) / min(rd.y, -1.0e-5);
  let w = ro + rd * tw;
  if (rd.y < 0.0 && tw > 0.0 && tw < far && abs(w.x) < 13.2 && w.z > 1.0 && w.z < 2.8) {
    let time = u[3].y;
    let wn = normalize(vec3<f32>(
      0.05 * sin(w.x * 3.1 + time * 1.7) + 0.03 * sin(w.x * 7.3 - w.z * 5.0 + time * 2.3),
      1.0,
      0.05 * sin(w.z * 6.0 + w.x * 1.3 + time * 1.9)));
    let r = reflect(rd, wn);
    var rc = sky(r);
    let rh = march(w + wn * 0.02, r, 48);
    var rt = 1.0e3;
    if (rh.x > 0.0) {
      let q = w + wn * 0.02 + r * rh.x;
      rc = shadeSet(q, normal(q), rh.y, false);
      rt = rh.x;
    }
    let card = cardRay(w, r, rt);
    if (card.w > 0.0) {
      rc = card.rgb * vec3<f32>(1.6, 1.45, 1.25);
    }
    let thick = max(far - tw, 0.0);
    let absorb = exp(-vec3<f32>(2.2, 1.0, 0.7) * thick * 1.4);
    let under = col * absorb + vec3<f32>(0.03, 0.1, 0.13) * (1.0 - absorb);
    let facing = 1.0 - max(dot(-rd, wn), 0.0);
    let fres = clamp(0.06 + 0.94 * pow(facing, 5.0) + 0.12, 0.0, 1.0);
    let glint = pow(max(dot(r, SUN), 0.0), 120.0) * 3.0;
    col = haze(mix(under, rc, fres) + vec3<f32>(1.0, 0.85, 0.6) * glint, up, dot(n3, w) + u[2].w);
    depth = depthOf(w);
  }
  return vec4<f32>(tone(col), depth);
}
`

// A copy of the set into the cards' target: the cards are drawn over it.
const COPY_MAIN: string = `
@fragment fn fs(v: Full) -> @location(0) vec4<f32> {
  return textureLoad(t1, vec2<i32>(v.p.xy), 0);
}
`

// The ranking, one invocation a card: its place is how many cards stand
// farther along the view than its middle, or as far with a lower id, so the
// places are 0 to 39, each once, and a tie draws in id order every frame.
const RANK_MAIN: string = `
fn depthKey(i: i32) -> f32 {
  let a = cardAt(i);
  let c = vec3<f32>(a.x, a.y + 0.5 * CARD_B[clamp(i, 0, COUNT - 1)].y, a.z);
  return dot(u[2].xyz, c) + u[2].w;
}
@compute @workgroup_size(64) fn rank(@builtin(global_invocation_id) g: vec3<u32>) {
  let i = i32(g.x);
  if (i >= COUNT) {
    return;
  }
  let k = depthKey(i);
  var place = 0;
  for (var j = 0; j < COUNT; j = j + 1) {
    let o = depthKey(j);
    if (o > k || (o == k && j < i)) {
      place = place + 1;
    }
  }
  order[place] = u32(i);
}
`

// A card, one instance of the cards' draw: the quad of the card ranked at
// its instance in world space, then its art, depth tested against the set's
// depth in t1's alpha, bevelled, lit and shadowed; with u[3].z set, painted
// one flat colour by the place the ranking gave it instead.
const CARD_MAIN: string = `
struct Card {
  @builtin(position) p: vec4<f32>,
  @location(0) w: vec3<f32>,
  @location(1) @interpolate(flat) id: i32,
  @location(2) @interpolate(flat) place: i32,
}
@vertex fn vs(@builtin(vertex_index) i: u32, @builtin(instance_index) n: u32) -> Card {
  let id = clamp(i32(order[min(n, u32(COUNT - 1))]), 0, COUNT - 1);
  let a = cardAt(id);
  let b = CARD_B[id];
  let cx = select(0.0, 1.0, i == 1u || i == 3u || i == 4u);
  let cy = select(0.0, 1.0, i == 2u || i == 4u || i == 5u);
  let h = vec3<f32>(a.x + (cx - 0.5) * b.x, a.y + cy * b.y, a.z);
  let p = vec4<f32>(h, 1.0);
  let t = u[3].x;
  let wc = (1.0 - t) * dot(u[2], p) + t;
  var o: Card;
  o.p = vec4<f32>(dot(u[0], p), dot(u[1], p), 0.5 * wc, wc);
  o.w = h;
  o.id = id;
  o.place = i32(n);
  return o;
}
@fragment fn fs(v: Card) -> @location(0) vec4<f32> {
  let id = v.id;
  let a = cardAt(id);
  let b = CARD_B[id];
  let q = vec2<f32>((v.w.x - a.x) / b.y, (v.w.y - a.y) / b.y);
  let s = shape(q, a.w, b);
  let glow = EMIT;
  if (s.w > 0.0) {
    discard;
  }
  let depth = depthOf(v.w);
  let behind = textureLoad(t1, vec2<i32>(v.p.xy), 0);
  if (depth > behind.a + 0.006) {
    discard;
  }
  if (u[3].z > 0.5) {
    let f = f32(v.place) / f32(COUNT - 1);
    return vec4<f32>(f, fract(f * 5.0), 1.0 - f, depth);
  }
  let e = 0.004;
  let gx = shape(q + vec2<f32>(e, 0.0), a.w, b).w - shape(q - vec2<f32>(e, 0.0), a.w, b).w;
  let gy = shape(q + vec2<f32>(0.0, e), a.w, b).w - shape(q - vec2<f32>(0.0, e), a.w, b).w;
  let bevel = (1.0 - smoothstep(0.0, 0.05, -s.w)) * 1.5 / (2.0 * e);
  let n = normalize(vec3<f32>(gx * bevel, gy * bevel, -1.0));
  var c = s.rgb;
  if (-s.w < 0.014) {
    c = mix(c, vec3<f32>(0.97, 0.93, 0.84), 0.85);
  }
  c = c * (0.94 + 0.12 * hash(floor(q * 90.0) + vec2<f32>(b.z * 13.0, 3.0)));
  var sun = max(dot(n, SUN), 0.0);
  if (a.w > 0.5) {
    sun = sun * shadow(v.w + vec3<f32>(0.0, 0.0, -0.05), SUN, 16) * cardShadow(v.w, id);
  }
  let rd = normalize(v.w - (u[2].xyz * (u[2].w + dot(u[2].xyz, v.w)) * -1.0 + v.w) + u[2].xyz);
  let light = vec3<f32>(2.3, 1.95, 1.5) * sun + vec3<f32>(0.42, 0.47, 0.6) * (0.75 + 0.25 * n.y);
  var lit = c * light + vec3<f32>(1.7, 1.15, 0.5) * glow;
  lit = haze(lit, rd, dot(u[2].xyz, v.w) + u[2].w);
  return vec4<f32>(tone(lit), depth);
}
`

// The depth of field: sixteen taps on a golden spiral out to the circle of
// confusion, each a tap reaches only as far as its own circle, and one
// behind the pixel no farther than the pixel's, so a sharp near edge does
// not take the blur behind it. Alpha, the depth, passes through.
// u[0] is the focus's depth, the largest circle in pixels and the drawn size.
const DOF_MAIN: string = `
@group(0) @binding(4) var<uniform> u: array<vec4<f32>, 4>;
@fragment fn fs(v: Full) -> @location(0) vec4<f32> {
  let focus = u[0].x;
  let strength = u[0].y;
  let size = u[0].zw;
  let c0 = textureLoad(t1, vec2<i32>(v.p.xy), 0);
  if (strength < 0.5 || v.p.x > size.x || v.p.y > size.y) {
    return c0;
  }
  let coc0 = clamp(abs(c0.a - focus) * 4.0, 0.0, 1.0) * strength;
  var acc = c0.rgb;
  var total = 1.0;
  for (var k = 0; k < 16; k = k + 1) {
    let r = sqrt((f32(k) + 0.5) / 16.0) * strength;
    let ang = f32(k) * 2.39996;
    let at = clamp(v.p.xy + vec2<f32>(cos(ang), sin(ang)) * r, vec2<f32>(0.0), size - vec2<f32>(1.0));
    let s = textureLoad(t1, vec2<i32>(at), 0);
    let cocS = clamp(abs(s.a - focus) * 4.0, 0.0, 1.0) * strength;
    let reach = select(cocS, min(cocS, coc0), s.a > c0.a);
    let w = clamp(reach - r + 1.0, 0.0, 1.0);
    acc = acc + s.rgb * w;
    total = total + w;
  }
  return vec4<f32>(acc / total, c0.a);
}
`

/** How many cards stand in the diorama. */
export const DIORAMA_CARDS: i32 = 40

// Each card's eight numbers: x, y, z where its foot stands, its kind, its
// width and height, and the seed and tint its art reads.
const CARD_FLOATS: i32 = 8
const CARDS = new Float64Array(40 * 8)

// The kinds of card: the clouds drift and the character walks.
const KIND_CLOUD: f64 = 0.0
const KIND_PINE: f64 = 1.0
const KIND_TREE: f64 = 2.0
const KIND_HOUSE: f64 = 3.0
const KIND_BUSH: f64 = 4.0
const KIND_ROCK: f64 = 5.0
const KIND_GRASS: f64 = 6.0
const KIND_HERO: f64 = 7.0

/** The character's card. */
export const DIORAMA_HERO: i32 = 39

// The view's state:
//  [0] the blend drawn, 0 the orbit to 1 the side view, and [1] where it is
//  headed; [2] the yaw and [3] the pitch a drag added; [4] what drags them,
//  0 none, 1 the mouse, 2 a touch, with [5] and [6] its last pixel; [7] the
//  character's x, [8] 1 while it faces left, [9] 1 while it walks; [10] the
//  side view's x; [11] the arrows' walk, -1, 0 or 1; [13] and [14] where the
//  touch began and [15] the farthest it has moved; [16] 1 more than the
//  blend a test pins, or 0 for none, so a pin made before setup holds; [17] a held touch's walk; [18] and [19] the window's size
//  until the input reports one.
const VIEW = new Float64Array(20)

// How often each input path ran: [0] space toggled the view, [1] an arrow
// walked, [2] a mouse drag orbited, [3] a touch drag orbited, [4] a touch
// held at the side walked, [5] a tap toggled the view.
const HITS = new Float64Array(6)

/** Space toggled the view. */
export const DIORAMA_HIT_SPACE: i32 = 0
/** An arrow walked the character. */
export const DIORAMA_HIT_ARROW: i32 = 1
/** A mouse drag orbited the camera. */
export const DIORAMA_HIT_MOUSE: i32 = 2
/** A touch drag orbited the camera. */
export const DIORAMA_HIT_ORBIT: i32 = 3
/** A touch held at a side walked the character. */
export const DIORAMA_HIT_WALK: i32 = 4
/** A tap toggled the view. */
export const DIORAMA_HIT_TAP: i32 = 5

// The pose the frame draws, from dioramaCamera: [0] the blend eased, [1] to
// [3] where the camera looks, [4] its distance, [5] its yaw, [6] its pitch,
// [7] the clock.
const POSE = new Float64Array(8)

// The frame's sixteen uniforms and the camera's rows: [0..2] forward,
// [3..5] right, [6..8] up, [9..11] the eye.
const UNIFORMS = new Float64Array(16)
const AXES = new Float64Array(12)

// 1 while the cards paint their rank (`dioramaRanks`), else 0.
const RANKS = new Float64Array(1)

// The shaders and the cards' target: [0] the set, [1] the copy, [2] the
// cards, [3] the depth of field, [4] the target, [5] the cards' order, a
// storage of forty u32 ids, and [6] the compute shader that ranks them.
const IDS = new Int32Array(7)

// The cotangent of half the vertical field of view, 45 degrees.
const LENS: f64 = 2.414213562373095

// How far a touch moves before it is a drag, in pixels.
const DRAG_PIXELS: f64 = 12.0

// How far the character walks either way, and how fast.
const WALK_LIMIT: f64 = 12.0
const WALK_SPEED: f64 = 3.0

// How long the blend takes, in seconds.
const BLEND_SECONDS: f64 = 1.0

/** `v` held between `lo` and `hi`. */
const clamp = (v: f64, lo: f64, hi: f64): f64 => Math.max(lo, Math.min(hi, v))

/** `a` to `b` by `t`. */
const mix = (a: f64, b: f64, t: f64): f64 => a + (b - a) * t

/** The ridge's height at `x`, as the set's WGSL has it. */
const ridge = (x: f64): f64 => Math.sin(x * 0.7 + 1.0) * 0.8 + Math.sin(x * 1.9 + 0.3) * 0.5 + 1.6

/** Number `field` of card `id`, or 0 outside the table. */
const cardField = (id: i32, field: i32): f64 => {
  if (id < 0 || id >= DIORAMA_CARDS || field < 0 || field >= CARD_FLOATS) {
    return 0.0
  }
  const at: i32 = id * CARD_FLOATS + field
  return at >= 0 && at < CARDS.length ? CARDS[at] : 0.0
}

/** Card `id`: its foot at `x`, `y`, `z`, its `kind`, size, seed and tint. */
const card = (id: i32, x: f64, y: f64, z: f64, kind: f64, w: f64, h: f64, seed: f64, tint: f64): void => {
  if (id < 0 || id >= DIORAMA_CARDS) {
    return
  }
  const at: i32 = id * CARD_FLOATS
  if (at + 7 >= CARDS.length) {
    return
  }
  CARDS[at] = x
  CARDS[at + 1] = y
  CARDS[at + 2] = z
  CARDS[at + 3] = kind
  CARDS[at + 4] = w
  CARDS[at + 5] = h
  CARDS[at + 6] = seed
  CARDS[at + 7] = tint
}

/** A pine on the ridge at `x` and `z`, sunk a little into it. */
const pine = (id: i32, x: f64, z: f64, w: f64, h: f64, seed: f64, tint: f64): void =>
  card(id, x, ridge(x) - 0.12, z, KIND_PINE, w, h, seed, tint)

/** Lays out the forty cards. */
const layout = (): void => {
  card(0, -12.0, 3.9, 9.2, KIND_CLOUD, 3.2, 1.3, 0.13, 0.9)
  card(1, -7.0, 4.5, 8.6, KIND_CLOUD, 2.6, 1.1, 0.84, 0.92)
  card(2, -2.0, 3.7, 9.8, KIND_CLOUD, 3.6, 1.5, 1.55, 0.94)
  card(3, 3.0, 4.3, 8.3, KIND_CLOUD, 2.4, 1.0, 2.26, 0.96)
  card(4, 8.0, 3.8, 9.4, KIND_CLOUD, 3.4, 1.4, 2.97, 0.98)
  card(5, 12.5, 4.6, 8.8, KIND_CLOUD, 2.8, 1.2, 3.68, 1.0)
  pine(6, -12.5, 6.0, 1.0, 2.1, 1.7, 0.3)
  pine(7, -9.2, 6.1, 1.15, 2.4, 2.23, 0.4)
  pine(8, -5.8, 6.2, 1.3, 2.7, 2.76, 0.5)
  pine(9, -2.6, 6.0, 1.0, 3.0, 3.29, 0.6)
  pine(10, 1.1, 6.1, 1.15, 2.1, 3.82, 0.3)
  pine(11, 4.4, 6.2, 1.3, 2.4, 4.35, 0.4)
  pine(12, 7.9, 6.0, 1.0, 2.7, 4.88, 0.5)
  pine(13, 11.6, 6.1, 1.15, 3.0, 5.41, 0.6)
  card(14, -11.0, 0.0, 3.4, KIND_TREE, 1.8, 2.4, 3.1, 0.2)
  card(15, -6.5, 0.0, 4.3, KIND_TREE, 2.0, 2.65, 3.71, 0.35)
  card(16, -3.4, 0.0, 3.1, KIND_TREE, 2.2, 2.9, 4.32, 0.5)
  card(17, 2.6, 0.0, 3.6, KIND_TREE, 1.8, 2.4, 4.93, 0.65)
  card(18, 5.9, 0.0, 4.4, KIND_TREE, 2.0, 2.65, 5.54, 0.2)
  card(19, 10.2, 0.0, 3.2, KIND_TREE, 2.2, 2.9, 6.15, 0.35)
  card(20, -8.6, 0.0, 4.6, KIND_HOUSE, 2.3, 2.1, 5.3, 0.0)
  card(21, -0.4, 0.0, 4.8, KIND_HOUSE, 2.3, 2.3, 6.2, 0.333)
  card(22, 7.6, 0.0, 4.5, KIND_HOUSE, 2.3, 2.5, 7.1, 0.667)
  card(23, -13.0, 0.0, 0.55, KIND_BUSH, 1.1, 0.65, 7.1, 0.0)
  card(24, -8.1, 0.0, 0.65, KIND_BUSH, 1.25, 0.75, 7.47, 0.25)
  card(25, -4.6, 0.0, 0.55, KIND_BUSH, 1.4, 0.65, 7.84, 0.5)
  card(26, 0.7, 0.0, 0.65, KIND_BUSH, 1.1, 0.75, 8.21, 0.75)
  card(27, 5.2, 0.0, 0.55, KIND_BUSH, 1.25, 0.65, 8.58, 0.0)
  card(28, 9.6, 0.0, 0.65, KIND_BUSH, 1.4, 0.75, 8.95, 0.25)
  card(29, -10.3, 0.0, -2.6, KIND_ROCK, 0.9, 0.55, 8.3, 0.0)
  card(30, -3.2, 0.0, -2.9, KIND_ROCK, 1.1, 0.65, 8.71, 0.3)
  card(31, 4.1, 0.0, -2.6, KIND_ROCK, 0.9, 0.75, 9.12, 0.6)
  card(32, 11.2, 0.0, -2.9, KIND_ROCK, 1.1, 0.85, 9.53, 0.9)
  card(33, -12.6, 0.0, -2.9, KIND_GRASS, 1.3, 0.45, 9.1, 0.0)
  card(34, -6.7, 0.0, -2.65, KIND_GRASS, 1.5, 0.53, 9.39, 0.2)
  card(35, -0.8, 0.0, -2.4, KIND_GRASS, 1.3, 0.61, 9.68, 0.4)
  card(36, 2.2, 0.0, -2.9, KIND_GRASS, 1.5, 0.45, 9.97, 0.0)
  card(37, 7.4, 0.0, -2.65, KIND_GRASS, 1.3, 0.53, 10.26, 0.2)
  card(38, 13.1, 0.0, -2.4, KIND_GRASS, 1.5, 0.61, 10.55, 0.4)
  card(DIORAMA_HERO, 0.0, 0.0, 0.0, KIND_HERO, 0.9, 1.6, 0.0, 0.0)
}

/** The cards as two WGSL tables: CARD_A their foot and kind, CARD_B their size, seed and tint. */
const tables = (): string => {
  const a: string[] = ["var<private> CARD_A: array<vec4<f32>, 40> = array<vec4<f32>, 40>(\n"]
  const b: string[] = ["var<private> CARD_B: array<vec4<f32>, 40> = array<vec4<f32>, 40>(\n"]
  for (let id: i32 = 0; id < DIORAMA_CARDS; id++) {
    const end: string = id + 1 < DIORAMA_CARDS ? ",\n" : "\n"
    a.push(
      `  vec4<f32>(${cardField(id, 0)}, ${cardField(id, 1)}, ${cardField(id, 2)}, ${cardField(id, 3)})${end}`
    )
    b.push(
      `  vec4<f32>(${cardField(id, 4)}, ${cardField(id, 5)}, ${cardField(id, 6)}, ${cardField(id, 7)})${end}`
    )
  }
  return `${a.join("")});\n${b.join("")});\n`
}

/** Compiles `wgsl` as a shader drawing into the scene's format and returns the shader's id. */
const build = (wgsl: string): i32 => gfxShader(wgsl, GFX_FORMAT_SCENE)

/**
 * Makes the diorama's four shaders, the compute shader that ranks the
 * cards, the storage it ranks them into and the target the cards are drawn
 * into, and puts the character at the centre in the orbit; call it from the app's
 * setup. The WGSL is built here, so this allocates; nothing after it does.
 *
 * @returns how many bytes of WGSL the five shaders hold
 */
export const dioramaSetup = (): i32 => {
  layout()
  const common: string = tables() + DIORAMA_COMMON_WGSL
  const set: string = UNIFORM_HEAD + FULLSCREEN + common + SET_MAIN
  const copy: string = TEXTURE_HEAD + FULLSCREEN + COPY_MAIN
  const cards: string = UNIFORM_HEAD + TEXTURE_HEAD + ORDER_HEAD + common + CARD_MAIN
  const ranks: string = RANK_HEAD + common + RANK_MAIN
  const dof: string = TEXTURE_HEAD + FULLSCREEN + DOF_MAIN
  IDS[0] = build(set)
  IDS[1] = build(copy)
  IDS[2] = build(cards)
  IDS[3] = build(dof)
  IDS[4] = gfxTargetScaled(1, GFX_FORMAT_SCENE)
  IDS[5] = gfxStorage(DIORAMA_CARDS * 4)
  IDS[6] = gfxCompute(ranks, "rank")
  VIEW[18] = 960.0
  VIEW[19] = 540.0
  return toI32(
    toF64(set.length) + toF64(copy.length) + toF64(cards.length) + toF64(dof.length) + toF64(ranks.length)
  )
}

/**
 * Pins the blend for a test: 0 the orbit, 1 halfway, 2 the side view; any
 * other number lets Space move it again. The side view also points the
 * arrows at the character.
 *
 * @param view the view to pin
 */
export const dioramaView = (view: i32): void => {
  if (view === 0 || view === 1 || view === 2) {
    VIEW[0] = toF64(view) * 0.5
    VIEW[16] = VIEW[0] + 1.0
    VIEW[1] = view === 2 ? 1.0 : 0.0
  } else {
    VIEW[16] = 0.0
  }
}

/**
 * The window's size, for a touch before the input has reported one.
 *
 * @param width the window's width in pixels
 * @param height its height
 */
export const dioramaSize = (width: i32, height: i32): void => {
  VIEW[18] = toF64(width)
  VIEW[19] = toF64(height)
}

/**
 * How many steps input path `path` ran, DIORAMA_HIT_SPACE to
 * DIORAMA_HIT_TAP; 0 for another number.
 *
 * @param path the path
 * @returns its count
 */
export const dioramaHits = (path: i32): f64 => (path >= 0 && path < HITS.length ? HITS[path] : 0.0)

/**
 * The blend drawn: 0 the orbit, 1 the side view.
 *
 * @returns the blend
 */
export const dioramaBlend = (): f64 => VIEW[0]

/**
 * The character's x.
 *
 * @returns where it stands
 */
export const dioramaHeroX = (): f64 => VIEW[7]

/** Counts path `path`. */
const hit = (path: i32): void => {
  if (path >= 0 && path < HITS.length) {
    HITS[path] = HITS[path] + 1.0
  }
}

/** Heads the blend the other way. */
const toggle = (): void => {
  VIEW[1] = VIEW[1] > 0.5 ? 0.0 : 1.0
}

/** Whether the blend is headed for the side view. */
const sideways = (): boolean => VIEW[1] > 0.5

/** Turns the orbit by a drag of `dx`, `dy` pixels. */
const orbit = (dx: f64, dy: f64): void => {
  VIEW[2] = clamp(VIEW[2] + dx * 0.005, -1.2, 1.2)
  VIEW[3] = clamp(VIEW[3] + dy * 0.004, -0.3, 0.45)
}

/**
 * A step's input. Space, or a tap in the orbit or in the middle third of
 * the side view, toggles the view; in the side view the arrows, or a touch
 * held in the left or right third, walk the character; in the orbit a mouse
 * or touch drag turns the camera, which eases back once let go.
 *
 * @param input the step's input
 */
export const dioramaInput = (input: GfxInput): void => {
  const events = input.step.events
  for (let i: i32 = 0; i < events.length; i++) {
    const e = events[i]
    if (
      e.type === EVENT_KEY &&
      e.action === ACTION_PRESS &&
      (e.key === KEY_SPACE || (e.key === KEY_CHAR && e.code === 32))
    ) {
      toggle()
      hit(DIORAMA_HIT_SPACE)
    }
    if (e.type === EVENT_MOUSE && e.button === MOUSE_LEFT && e.action === ACTION_PRESS && !sideways()) {
      VIEW[4] = 1.0
      VIEW[5] = toF64(input.mouseX)
      VIEW[6] = toF64(input.mouseY)
    }
    if (e.type === EVENT_MOUSE && e.action === ACTION_RELEASE && VIEW[4] === 1.0) {
      VIEW[4] = 0.0
    }
    if (e.type === EVENT_MOUSE && e.action === ACTION_MOVE && VIEW[4] === 1.0) {
      orbit(toF64(input.mouseX) - VIEW[5], toF64(input.mouseY) - VIEW[6])
      VIEW[5] = toF64(input.mouseX)
      VIEW[6] = toF64(input.mouseY)
      hit(DIORAMA_HIT_MOUSE)
    }
  }
  let walk: f64 = 0.0
  if (sideways()) {
    if (input.isDown(KEY_RIGHT, 0)) {
      walk = walk + 1.0
    }
    if (input.isDown(KEY_LEFT, 0)) {
      walk = walk - 1.0
    }
    if (walk !== 0.0) {
      hit(DIORAMA_HIT_ARROW)
    }
  }
  const width: f64 = input.width > 0 ? toF64(input.width) : VIEW[18]
  const touch = input.touch(0)
  if (touch !== null && touch.down) {
    const x: f64 = toF64(touch.x)
    const y: f64 = toF64(touch.y)
    if (VIEW[4] !== 2.0) {
      VIEW[4] = 2.0
      VIEW[13] = x
      VIEW[14] = y
      VIEW[15] = 0.0
    } else {
      VIEW[15] = Math.max(
        VIEW[15],
        Math.sqrt((x - VIEW[13]) * (x - VIEW[13]) + (y - VIEW[14]) * (y - VIEW[14]))
      )
      if (!sideways() && VIEW[15] >= DRAG_PIXELS) {
        orbit(x - VIEW[5], y - VIEW[6])
        hit(DIORAMA_HIT_ORBIT)
      }
    }
    VIEW[5] = x
    VIEW[6] = y
    VIEW[17] = 0.0
    if (sideways() && (x < width / 3.0 || x > (width * 2.0) / 3.0)) {
      VIEW[17] = x < width / 3.0 ? -1.0 : 1.0
      hit(DIORAMA_HIT_WALK)
    }
  } else if (VIEW[4] === 2.0) {
    const middle: boolean = VIEW[13] >= width / 3.0 && VIEW[13] <= (width * 2.0) / 3.0
    if (VIEW[15] < DRAG_PIXELS && (!sideways() || middle)) {
      toggle()
      hit(DIORAMA_HIT_TAP)
    }
    VIEW[4] = 0.0
    VIEW[17] = 0.0
  }
  VIEW[11] = walk !== 0.0 ? walk : VIEW[17]
  if (VIEW[4] === 0.0) {
    VIEW[2] = VIEW[2] * 0.98
    VIEW[3] = VIEW[3] * 0.98
  }
}

/**
 * Advances the view by `dt` seconds: the blend toward where it is headed,
 * over BLEND_SECONDS, the character along its walk and the side view after
 * it.
 *
 * @param dt the step in seconds
 */
export const dioramaStep = (dt: f64): void => {
  if (VIEW[16] >= 1.0) {
    VIEW[0] = VIEW[16] - 1.0
  } else if (VIEW[0] < VIEW[1]) {
    VIEW[0] = Math.min(VIEW[1], VIEW[0] + dt / BLEND_SECONDS)
  } else {
    VIEW[0] = Math.max(VIEW[1], VIEW[0] - dt / BLEND_SECONDS)
  }
  const walk: f64 = sideways() ? VIEW[11] : 0.0
  VIEW[9] = walk !== 0.0 ? 1.0 : 0.0
  if (walk < 0.0) {
    VIEW[8] = 1.0
  } else if (walk > 0.0) {
    VIEW[8] = 0.0
  }
  VIEW[7] = clamp(VIEW[7] + walk * WALK_SPEED * dt, -WALK_LIMIT, WALK_LIMIT)
  VIEW[10] = VIEW[10] + (clamp(VIEW[7], -7.5, 7.5) - VIEW[10]) * Math.min(dt * 4.0, 1.0)
}

/**
 * Sets the pose for the clock at `seconds`: the blend eased in and out, and
 * the camera between the orbit, which sways and takes the drag, and the
 * side view, which follows the character.
 *
 * @param seconds the clock
 */
export const dioramaCamera = (seconds: f64): void => {
  const p: f64 = clamp(VIEW[0], 0.0, 1.0)
  const t: f64 = p * p * (p * -2.0 + 3.0)
  const yaw: f64 = clamp(Math.sin(seconds * 0.13) * 0.6 + VIEW[2], -0.85, 0.85)
  const pitch: f64 = clamp(0.38 + VIEW[3], 0.12, 0.8)
  POSE[0] = t
  POSE[1] = mix(0.0, VIEW[10], t)
  POSE[2] = mix(1.2, 1.6, t)
  POSE[3] = mix(1.5, 0.0, t)
  POSE[4] = mix(16.0, 8.69, t)
  POSE[5] = mix(yaw, 0.0, t)
  POSE[6] = mix(pitch, 0.1, t)
  POSE[7] = seconds
}

/** The camera's axes and eye from POSE into AXES. */
const axes = (): void => {
  const yaw: f64 = POSE[5]
  const pitch: f64 = POSE[6]
  const fx: f64 = Math.sin(yaw) * Math.cos(pitch)
  const fy: f64 = -Math.sin(pitch)
  const fz: f64 = Math.cos(yaw) * Math.cos(pitch)
  const flat: f64 = Math.sqrt(fz * fz + fx * fx)
  const rx: f64 = flat > 1.0e-9 ? fz / flat : 1.0
  const rz: f64 = flat > 1.0e-9 ? -fx / flat : 0.0
  AXES[0] = fx
  AXES[1] = fy
  AXES[2] = fz
  AXES[3] = rx
  AXES[4] = 0.0
  AXES[5] = rz
  // up = forward x right
  AXES[6] = fy * rz
  AXES[7] = fz * rx - fx * rz
  AXES[8] = -fy * rx
  AXES[9] = POSE[1] - POSE[4] * fx
  AXES[10] = POSE[2] - POSE[4] * fy
  AXES[11] = POSE[3] - POSE[4] * fz
}

/** Axis `at` (0 forward, 3 right, 6 up) dotted with the eye. */
const atEye = (at: i32): f64 => {
  if (at < 0 || at + 2 >= AXES.length) {
    return 0.0
  }
  return AXES[at] * AXES[9] + AXES[at + 1] * AXES[10] + AXES[at + 2] * AXES[11]
}

/**
 * The frame's sixteen uniforms for a target `aspect` wide per unit high, of
 * which the pass scale `scale` draws the top-left part: the blended
 * projection's rows times the view, remapped into that part.
 */
const rows = (aspect: f64, scale: f64): void => {
  axes()
  const t: f64 = POSE[0]
  const half: f64 = POSE[4] / LENS
  // A tall target sees across what a wide one sees from top to bottom.
  const fit: f64 = aspect > 0.0 && aspect < 1.0 ? aspect : 1.0
  const a: f64 = (((1.0 - t) * LENS) / aspect + t / (half * aspect)) * fit
  const b: f64 = ((1.0 - t) * LENS + t / half) * fit
  // The side view's parallax: a shear by depth past the focus, with the view's x.
  const shear: f64 = 0.06 * POSE[1] * t
  const fe: f64 = atEye(0)
  // The depth row, the blended w row, then x and y, each remapped into the drawn part.
  UNIFORMS[8] = AXES[0]
  UNIFORMS[9] = AXES[1]
  UNIFORMS[10] = AXES[2]
  UNIFORMS[11] = -fe
  for (let i: i32 = 0; i < 4; i++) {
    const depth: f64 = UNIFORMS[8 + i]
    const w: f64 = (1.0 - t) * depth + (i === 3 ? t : 0.0)
    const right: f64 = i < 3 ? AXES[3 + i] : -atEye(3)
    const up: f64 = i < 3 ? AXES[6 + i] : -atEye(6)
    const sheared: f64 = right + shear * depth - (i === 3 ? shear * POSE[4] : 0.0)
    UNIFORMS[i] = scale * a * sheared + (scale - 1.0) * w
    UNIFORMS[4 + i] = scale * b * up + (1.0 - scale) * w
  }
  UNIFORMS[12] = t
  UNIFORMS[13] = POSE[7]
  UNIFORMS[14] = RANKS[0]
  UNIFORMS[15] = VIEW[7] + 16.0 + (VIEW[8] + VIEW[9] * 2.0) * 64.0
}

/**
 * Paints each card one flat colour by the place the GPU ranking gave it, a
 * debug view that pins the ranking itself: red rises and blue falls from the
 * farthest card to the nearest, and green climbs five times as fast.
 *
 * @param on whether the cards paint their rank instead of their art
 */
export const dioramaRanks = (on: boolean): void => {
  RANKS[0] = on ? 1.0 : 0.0
}

/**
 * Draws the frame: the cards ranked by depth on the GPU, the set into the
 * scene target, a copy of it into the cards' target with the cards over it
 * in one instanced draw, back to front, then the depth of field back into
 * the scene target.
 */
export const dioramaDraw = (): void => {
  // The ranking reads only the depth row and u[3], which do not hang on the
  // target's shape, so it is dispatched before the first pass sizes it.
  rows(1.0, 1.0)
  for (let i: i32 = 8; i < 16; i++) {
    gfxUniform(i, UNIFORMS[i])
  }
  gfxDispatch(IDS[6], 1, 1, 1)
  gfxPass(GFX_TARGET_SCENE, GFX_LOAD_CLEAR, 0.0, 0.0, 0.0, 1.0)
  const scale: f64 = gfxPassScale()
  const width: f64 = Math.max(toF64(gfxPassWidth()), 1.0)
  const height: f64 = Math.max(toF64(gfxPassHeight()), 1.0)
  rows(width / height, scale)
  for (let i: i32 = 0; i < 16; i++) {
    gfxUniform(i, UNIFORMS[i])
  }
  gfxDraw(IDS[0], 3)
  gfxPass(IDS[4], GFX_LOAD_CLEAR, 0.0, 0.0, 0.0, 1.0)
  gfxBind(1, GFX_TARGET_SCENE)
  gfxDraw(IDS[1], 3)
  gfxStorageBind(IDS[5])
  gfxDrawInstanced(IDS[2], 6, DIORAMA_CARDS)
  gfxPass(GFX_TARGET_SCENE, GFX_LOAD_CLEAR, 0.0, 0.0, 0.0, 1.0)
  gfxBind(1, IDS[4])
  const drawnW: f64 = Math.floor(width * scale)
  gfxUniform(0, clamp((POSE[4] - 2.0) / 30.0, 0.0, 1.0))
  gfxUniform(1, mix(12.0, 4.0, POSE[0]) * (drawnW / 960.0))
  gfxUniform(2, drawnW)
  gfxUniform(3, Math.floor(height * scale))
  gfxDraw(IDS[3], 3)
}
