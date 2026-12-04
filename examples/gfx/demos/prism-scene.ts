// The prism scene: a neon city of glass prisms on a mirrored grid, under a
// striped sun on the horizon, every pixel a ray traced through it in one
// fragment shader. It is drawn for
// sharpness: every surface is an exact box, frame or octahedron with no
// smooth blend, the shadows are hard, nothing is blurred after the fact,
// and every line on it (the prisms' lit edges, the floor's grid, the
// sun's stripes, the stars) is as wide as its pixel footprint says, so it
// stays one crisp pixel across at any distance instead of shimmering.
// Presets 3 and 4 supersample each pixel 2 by 2 and 3 by 3 on top of that.
//
// The city repeats every 4 units in x and z. Each cell's prism, if it has
// one, takes its size, its colour and its phase from an integer hash of
// the cell, and its height rides a wave that rolls out from the middle.
// Every prism is a box inside its cell, so a ray walks the cells it crosses
// in order and meets each one's box in closed form: the first box it meets
// is the nearest, and a ray costs the cells it crosses, not the march steps
// a grazing ray would take along a tower's face. That keeps a view across
// the city about as cheap as one into the open middle. The floor is a
// plane the ray meets in closed form too, and only the core is marched. In
// the middle a wireframe cube turns around a dark octahedron and lights
// what is near it; the camera circles them in a ring road the city leaves
// open. The alpha it writes is the first ray's distance over FAR, 1 for
// the sky, which chain.ts's ink reads as depth.
//
// A frame is one 64-byte uniform write and one draw of three vertices. A
// mouse drag or a touch turns the view and lets it ease back on release.
// Keys 1 to 4 pick a preset of trace steps, samples a pixel and reflection
// bounces. Every number the frame reads lives in this module's typed arrays,
// so a step and a frame allocate nothing.
//
// prism.ts runs it on the demo harness.
// smoke: skip the module has no main; prism.ts links it, and tests/gfx.js runs that
import { GfxInput } from "nish/gfx/input"
import {
  GFX_FORMAT_SCENE,
  GFX_LOAD_CLEAR,
  GFX_TARGET_SCENE,
  gfxDraw,
  gfxPass,
  gfxPassHeight,
  gfxPassScale,
  gfxPassWidth,
  gfxShader,
  gfxUniform,
} from "nish/gfx/pass"
import {
  ACTION_MOVE,
  ACTION_PRESS,
  ACTION_RELEASE,
  EVENT_KEY,
  EVENT_MOUSE,
  KEY_CHAR,
  MOUSE_LEFT,
} from "nish/term"

/**
 * The scene's WGSL. u[0] is the drawn size, the clock in seconds and tan of
 * half the vertical field of view; u[1] the camera and the trace steps;
 * u[2] where it looks and the samples a pixel takes along each side; u[3]
 * the sun's direction and the bounces.
 * Every loop has a constant bound and breaks on its uniform count, and the
 * shader samples no texture and takes no derivative, so nothing needs
 * uniform control flow: a line's width comes from the ray's length instead.
 */
export const PRISM_WGSL: string = `
@group(0) @binding(4) var<uniform> u: array<vec4<f32>, 4>;
@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4<f32> {
  let x = f32((i << 1u) & 2u);
  let y = f32(i & 2u);
  return vec4<f32>(x * 2.0 - 1.0, 1.0 - y * 2.0, 0.0, 1.0);
}
const FAR: f32 = 120.0;
const CELL: f32 = 4.0;
// Above TOP no prism reaches, so a ray there climbing is in the sky.
const TOP: f32 = 14.5;
const CORE: vec3<f32> = vec3<f32>(0.0, 3.2, 0.0);
const HORIZON: vec3<f32> = vec3<f32>(0.30, 0.04, 0.28);
// The clock, set first thing by the fragment.
var<private> T: f32;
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
fn box3(p: vec3<f32>, b: vec3<f32>) -> f32 {
  let q = abs(p) - b;
  return length(max(q, vec3<f32>(0.0))) + min(max(q.x, max(q.y, q.z)), 0.0);
}
// A cube's twelve edges as bars 'e' thick, the cube 'b' half wide.
fn frame3(p: vec3<f32>, b: vec3<f32>, e: f32) -> f32 {
  let q = abs(p) - b;
  let w = abs(q + e) - e;
  let a = length(max(vec3<f32>(q.x, w.y, w.z), vec3<f32>(0.0))) + min(max(q.x, max(w.y, w.z)), 0.0);
  let c = length(max(vec3<f32>(w.x, q.y, w.z), vec3<f32>(0.0))) + min(max(w.x, max(q.y, w.z)), 0.0);
  let d = length(max(vec3<f32>(w.x, w.y, q.z), vec3<f32>(0.0))) + min(max(w.x, max(w.y, q.z)), 0.0);
  return min(a, min(c, d));
}
// 'p' turned 'a' about y, then 'b' about x.
fn spin(p: vec3<f32>, a: f32, b: f32) -> vec3<f32> {
  let q = vec3<f32>(cos(a) * p.x - sin(a) * p.z, p.y, sin(a) * p.x + cos(a) * p.z);
  return vec3<f32>(q.x, cos(b) * q.y - sin(b) * q.z, sin(b) * q.y + cos(b) * q.z);
}
fn cubeAt(k: vec3<f32>) -> vec3<f32> {
  return spin(k, T * 0.45, T * 0.31);
}
fn gemAt(k: vec3<f32>) -> vec3<f32> {
  return spin(k, -T * 0.7, T * 0.4);
}
// Cell 'c''s prism: its half width in x and z, its height and its colour,
// 0 to 2; a half width of 0 for a cell with none. The middle is open, and
// so is the ring road from 9 to 16 units out that the camera drives.
fn prism(c: vec2<f32>) -> vec4<f32> {
  let r = length((c + 0.5) * CELL);
  let h = hash(c);
  if (r < 4.0 || (r > 9.0 && r < 16.0) || h < 0.22) {
    return vec4<f32>(0.0);
  }
  let g = hash(c + vec2<f32>(41.0, 17.0));
  let tall = select(1.2 + 9.0 * h * h, 0.6 + 1.8 * h, r < 9.0);
  let wave = sin(T * 1.3 - r * 0.35 + g * 2.0);
  let height = max(tall + (0.5 + 0.25 * tall) * wave, 0.3);
  return vec4<f32>(0.65 + 0.6 * g, 0.65 + 0.6 * fract(g * 7.13), height, floor(fract(h * 7.0) * 3.0));
}
// The core's distance at 'k' from CORE, and its material: 2 the cube, 3
// the gem.
fn core(k: vec3<f32>) -> vec2<f32> {
  var d = vec2<f32>(frame3(cubeAt(k), vec3<f32>(1.5), 0.07), 2.0);
  let q = abs(gemAt(k));
  let o = (q.x + q.y + q.z - 0.9) * 0.57735027;
  if (o < d.x) {
    d = vec2<f32>(o, 3.0);
  }
  return d;
}
// Cell 'c''s prism 's' as a box: its middle, and in w nothing.
fn middle(c: vec2<f32>, s: vec4<f32>) -> vec3<f32> {
  return vec3<f32>((c.x + 0.5) * CELL, s.z * 0.5, (c.y + 0.5) * CELL);
}
// The near distance at which a ray from 'ro', 'inv' one over its
// direction, enters the box 'b' half wide about 'm', 0 if it starts
// inside; -1 if it misses. The slabs' closed form, exact to the pixel.
fn hitBox(ro: vec3<f32>, inv: vec3<f32>, m: vec3<f32>, b: vec3<f32>) -> f32 {
  let n = (m - ro) * inv;
  let k = abs(inv) * b;
  let tn = max(max(n.x - k.x, n.y - k.y), n.z - k.z);
  let tf = min(min(n.x + k.x, n.y + k.y), n.z + k.z);
  return select(-1.0, max(tn, 0.0), tn <= tf && tf > 0.0);
}
// The first hit along 'rd' from 'ro': its distance and its material, 0 the
// floor, 1 a prism, 2 the cube, 3 the gem; -1 for none. Every prism is an
// axis-aligned box inside its cell, so the ray walks the cells it crosses
// in order, at most 'steps' of them, and meets each one's box in closed
// form: the first box it meets is the nearest, with no marching and nothing
// stepped over. Above TOP it skips the walk, and only the core, inside a
// sphere 2.8 round, is marched, for no more than 'steps' steps.
fn trace(ro: vec3<f32>, rd: vec3<f32>, steps: i32) -> vec2<f32> {
  let ground = select(FAR + 1.0, -ro.y / rd.y, rd.y < -1.0e-5);
  let inv = 1.0 / select(rd, vec3<f32>(1.0e-6), abs(rd) < vec3<f32>(1.0e-6));
  // Among the prisms from 'enter' until 'leave', below TOP.
  var enter = 0.0;
  var leave = min(ground, FAR);
  if (ro.y > TOP) {
    enter = select(FAR + 1.0, (TOP - ro.y) * inv.y, rd.y < -1.0e-5);
  } else if (rd.y > 1.0e-5) {
    leave = min(leave, (TOP - ro.y) * inv.y);
  }
  var hit = vec2<f32>(-1.0, 0.0);
  if (enter < leave) {
    let ahead = inv.xz > vec2<f32>(0.0);
    var c = floor((ro.xz + rd.xz * enter) / CELL);
    let walk = select(vec2<f32>(-1.0), vec2<f32>(1.0), ahead);
    // The distance to the next line of cells in x and in z.
    var next = ((c + select(vec2<f32>(0.0), vec2<f32>(1.0), ahead)) * CELL - ro.xz) * inv.xz;
    let across = CELL * abs(inv.xz);
    var t = enter;
    for (var i = 0; i < 400; i = i + 1) {
      if (i >= steps || t >= leave) {
        break;
      }
      let s = prism(c);
      if (s.x > 0.0) {
        let b = hitBox(ro, inv, middle(c, s), vec3<f32>(s.x, s.z * 0.5, s.y));
        if (b >= 0.0 && b < leave) {
          hit = vec2<f32>(b, 1.0);
          leave = b;
          break;
        }
      }
      if (next.x < next.y) {
        t = next.x;
        next.x = next.x + across.x;
        c.x = c.x + walk.x;
      } else {
        t = next.y;
        next.y = next.y + across.y;
        c.y = c.y + walk.y;
      }
    }
  }
  // The core, marched only where the ray is inside its sphere and nearer
  // than any prism it met.
  let k = ro - CORE;
  let kd = dot(k, rd);
  let h = kd * kd - dot(k, k) + 2.8 * 2.8;
  if (h > 0.0) {
    var t = max(-kd - sqrt(h), 0.0);
    let out = min(-kd + sqrt(h), leave);
    for (var i = 0; i < 400; i = i + 1) {
      if (i >= steps || t >= out) {
        break;
      }
      let m = core(ro + rd * t - CORE);
      if (m.x < 2.0e-4 * (1.0 + t)) {
        return vec2<f32>(t, m.y);
      }
      t = t + max(m.x, 2.0e-3);
    }
  }
  if (hit.x >= 0.0) {
    return hit;
  }
  if (ground <= FAR) {
    return vec2<f32>(ground, 0.0);
  }
  return vec2<f32>(-1.0, 0.0);
}
// The surface's normal at 'p': the floor's is up, a prism's is its box's
// face, the one 'p' is furthest out on, and the core's is its distance's
// slope.
fn normal(p: vec3<f32>, mat: f32) -> vec3<f32> {
  if (mat < 0.5) {
    return vec3<f32>(0.0, 1.0, 0.0);
  }
  if (mat < 1.5) {
    let c = floor(p.xz / CELL);
    let s = prism(c);
    let l = (p - middle(c, s)) / vec3<f32>(s.x, s.z * 0.5, s.y);
    let a = abs(l);
    if (a.x >= a.y && a.x >= a.z) {
      return vec3<f32>(sign(l.x), 0.0, 0.0);
    }
    if (a.y >= a.z) {
      return vec3<f32>(0.0, sign(l.y), 0.0);
    }
    return vec3<f32>(0.0, 0.0, sign(l.z));
  }
  let k = p - CORE;
  let e = vec2<f32>(5.0e-4, -5.0e-4);
  return normalize(e.xyy * core(k + e.xyy).x + e.yyx * core(k + e.yyx).x + e.yxy * core(k + e.yxy).x + e.xxx * core(k + e.xxx).x);
}
// How much of a pixel 'w' wide a line 'h' half wide covers at 'd' from its
// middle: a box filter, which dims a line thinner than its pixel instead of
// letting it flicker.
fn line(d: f32, h: f32, w: f32) -> f32 {
  return clamp((h + 0.5 * w - d) / w, 0.0, 1.0) * min(1.0, 3.0 * h / w);
}
fn hue(k: f32) -> vec3<f32> {
  if (k < 0.5) {
    return vec3<f32>(0.1, 0.85, 1.0);
  }
  if (k < 1.5) {
    return vec3<f32>(1.0, 0.12, 0.65);
  }
  return vec3<f32>(1.0, 0.55, 0.08);
}
// The sky for a ray 'rd', a pixel 'px' radians wide: dusk to night, stars,
// and the sun, a disc whose lower half is cut into stripes that widen
// downward, its edge and every stripe as sharp as a pixel.
fn sky(rd: vec3<f32>, sun: vec3<f32>, px: f32) -> vec3<f32> {
  let y = rd.y;
  var c = mix(HORIZON, vec3<f32>(0.006, 0.002, 0.03), smoothstep(0.0, 0.5, y));
  if (y > 0.04) {
    let g = rd.xz / (1.0 + y) * 90.0;
    let cell = floor(g);
    let h = hash(cell);
    if (h > 0.92) {
      let at = cell + 0.25 + 0.5 * vec2<f32>(fract(h * 31.0), fract(h * 57.0));
      let w = px * 90.0;
      let star = line(length(g - at), 0.06, w) * smoothstep(0.04, 0.25, y);
      c = c + vec3<f32>(0.8, 0.85, 1.0) * star * (0.6 + 3.0 * fract(h * 91.0));
    }
  }
  let r = 0.17;
  let ang = acos(clamp(dot(rd, sun), -1.0, 1.0));
  let disc = clamp((r - ang) / px + 0.5, 0.0, 1.0) * clamp(y / px + 0.5, 0.0, 1.0);
  if (disc > 0.0) {
    let k = (y - sun.y) / r;
    let f = fract(y * 44.0);
    let cut = clamp(-k, 0.0, 1.0) * 0.7;
    let a = 44.0 * px;
    let open = select(1.0, clamp((f - cut) / a, 0.0, 1.0) * clamp((1.0 - f) / a, 0.0, 1.0), k < 0.0);
    let hot = mix(vec3<f32>(1.0, 0.06, 0.42), vec3<f32>(1.0, 0.62, 0.12), clamp(k * 0.6 + 0.5, 0.0, 1.0)) * 1.25;
    c = mix(c, hot, disc * open);
  }
  return c;
}
// 1 where 'p' sees the sun, 0 in a shadow: a hard one, from one ray.
fn sunlit(p: vec3<f32>, n: vec3<f32>, sun: vec3<f32>, steps: i32) -> f32 {
  if (dot(n, sun) <= 0.0) {
    return 0.0;
  }
  return select(1.0, 0.0, trace(p + n * 4.0e-3, sun, steps).x >= 0.0);
}
// The surface 'mat' at 'p' facing 'n', seen along 'rd' from 't' away,
// where a pixel is 'w' wide: its colour and how much of what it reflects
// shows.
fn surface(p: vec3<f32>, rd: vec3<f32>, n: vec3<f32>, mat: f32, w: f32, sun: vec3<f32>, steps: i32) -> vec4<f32> {
  let facing = 1.0 - clamp(dot(-rd, n), 0.0, 1.0);
  let fresnel = facing * facing * facing * facing * facing;
  if (mat > 1.5 && mat < 2.5) {
    let rim = 1.2 + 1.8 * (1.0 - facing);
    return vec4<f32>(vec3<f32>(0.25, 0.95, 1.0) * rim, 0.0);
  }
  let lit = sunlit(p, n, sun, steps / 2);
  let k = CORE - p;
  let dk = length(k);
  let core = vec3<f32>(0.2, 0.8, 1.0) * 4.0 * max(dot(n, k / dk), 0.0) / (1.0 + 0.12 * dk * dk);
  let light = vec3<f32>(1.0, 0.42, 0.55) * 1.3 * max(dot(n, sun), 0.0) * lit + core + vec3<f32>(0.02, 0.015, 0.04);
  let spec = pow(max(dot(reflect(rd, n), sun), 0.0), 300.0) * lit * 6.0;
  if (mat < 0.5) {
    // The floor: a fine grid each unit, a bright one each cell, and the ring
    // road's two lanes, every line's pixel stretched as the floor tilts away.
    let wf = w / max(abs(rd.y), 0.12);
    let minor = abs(fract(p.xz + 0.5) - 0.5);
    let major = abs(fract(p.xz / CELL + 0.5) - 0.5) * CELL;
    let ring = length(p.xz);
    let lanes = min(abs(ring - 9.6), abs(ring - 15.4));
    var c = vec3<f32>(0.008, 0.006, 0.016) * (1.0 + 4.0 * light);
    c = c + vec3<f32>(0.35, 0.1, 0.6) * 0.35 * line(min(minor.x, minor.y), 0.008, wf);
    c = c + vec3<f32>(1.0, 0.15, 0.7) * 1.1 * line(min(major.x, major.y), 0.025, wf);
    c = c + vec3<f32>(0.2, 0.9, 1.0) * 2.0 * line(lanes, 0.05, wf);
    return vec4<f32>(c + spec, 0.3 + 0.6 * fresnel);
  }
  if (mat < 1.5) {
    // A prism: dark glass, its twelve edges lit in its colour and a thin
    // line round it each storey. On a face one of q's terms is 0; the edge
    // nearest is the next smallest.
    let c = floor((p.xz - n.xz * 0.01) / CELL);
    let s = prism(c);
    let l = vec3<f32>(p.x - (c.x + 0.5) * CELL, p.y - s.z * 0.5, p.z - (c.y + 0.5) * CELL);
    let q = vec3<f32>(s.x, s.z * 0.5, s.y) - abs(l);
    let edge = q.x + q.y + q.z - max(q.x, max(q.y, q.z)) - min(q.x, min(q.y, q.z));
    let tint = hue(s.w);
    let storey = abs(fract(p.y / 0.7 + 0.5) - 0.5) * 0.7;
    var g = tint * 0.03 * (1.0 + 3.0 * light);
    g = g + tint * 3.0 * line(edge, 0.03, w);
    g = g + tint * 0.5 * line(storey, 0.01, w) * (1.0 - abs(n.y));
    return vec4<f32>(g + spec, 0.12 + 0.7 * fresnel);
  }
  // The gem: black glass, its edges lit white-pink.
  let q = abs(gemAt(p - CORE));
  let edge = min(q.x, min(q.y, q.z));
  var g = vec3<f32>(0.01, 0.008, 0.02) * (1.0 + 3.0 * light);
  g = g + vec3<f32>(1.0, 0.7, 0.95) * 4.0 * line(edge, 0.025, w);
  return vec4<f32>(g + spec, 0.35 + 0.6 * fresnel);
}
// One ray's colour, before the curve, and its depth: the hit, lit, then
// what it reflects for up to 'bounces' more, each faded by its fog.
fn render(ro0: vec3<f32>, rd0: vec3<f32>, steps: i32, bounces: i32, sun: vec3<f32>, px: f32) -> vec4<f32> {
  var ro = ro0;
  var rd = rd0;
  var c = vec3<f32>(0.0);
  var mask = vec3<f32>(1.0);
  var depth = 1.0;
  var gone = 0.0;
  for (var b = 0; b < 3; b = b + 1) {
    let hit = trace(ro, rd, select(steps / 2, steps, b == 0));
    if (hit.x < 0.0) {
      c = c + mask * sky(rd, sun, px);
      break;
    }
    let t = gone + hit.x;
    if (b == 0) {
      depth = clamp(hit.x / FAR, 0.0, 1.0);
    }
    let q = ro + rd * hit.x;
    let n = normal(q, hit.y);
    let s = surface(q, rd, n, hit.y, t * px, sun, steps);
    let fog = 1.0 - exp(-3.0e-4 * t * t);
    let mirror = select(0.0, s.w * (1.0 - fog), b < bounces);
    c = c + mask * mix(s.xyz, HORIZON, fog) * (1.0 - mirror);
    mask = mask * mirror;
    if (mirror <= 0.0) {
      break;
    }
    ro = q + n * 2.0e-3;
    rd = reflect(rd, n);
    gone = t;
  }
  return vec4<f32>(c, depth);
}
fn curve(x: vec3<f32>) -> vec3<f32> {
  let y = max(x, vec3<f32>(0.0));
  return clamp((y * (2.51 * y + 0.03)) / (y * (2.43 * y + 0.59) + 0.14), vec3<f32>(0.0), vec3<f32>(1.0));
}
@fragment fn fs(@builtin(position) p: vec4<f32>) -> @location(0) vec4<f32> {
  let size = u[0].xy;
  T = u[0].z;
  let lens = u[0].w;
  let forward = normalize(u[2].xyz);
  let right = normalize(cross(forward, vec3<f32>(0.0, 1.0, 0.0)));
  let up = cross(right, forward);
  let ro = u[1].xyz;
  let steps = i32(u[1].w);
  let side = clamp(i32(u[2].w), 1, 3);
  let bounces = i32(u[3].w);
  let sun = normalize(u[3].xyz);
  // A sample's pixel: the pixel's angle over the samples along a side, so
  // the samples' lines add up to the pixel's.
  let px = 2.0 * lens / size.y / f32(side);
  var sum = vec3<f32>(0.0);
  var depth = 1.0;
  for (var sy = 0; sy < 3; sy = sy + 1) {
    if (sy >= side) {
      break;
    }
    for (var sx = 0; sx < 3; sx = sx + 1) {
      if (sx >= side) {
        break;
      }
      let o = (vec2<f32>(f32(sx), f32(sy)) + 0.5) / f32(side) - 0.5;
      let at = p.xy + o;
      let ndc = vec2<f32>(2.0 * at.x / size.x - 1.0, 1.0 - 2.0 * at.y / size.y);
      let rd = normalize(forward + right * (ndc.x * lens * size.x / size.y) + up * (ndc.y * lens));
      let r = render(ro, rd, steps, bounces, sun, px);
      // Each sample through the curve before the mean, so a bright edge
      // and the dark beside it average to the edge's share, not a smear.
      sum = sum + curve(r.xyz);
      if (sx == 0 && sy == 0) {
        depth = r.w;
      }
    }
  }
  let uv = p.xy / size;
  let v = 16.0 * uv.x * uv.y * (1.0 - uv.x) * (1.0 - uv.y);
  var c = sum / f32(side * side) * (0.75 + 0.25 * pow(clamp(v, 0.0, 1.0), 0.3));
  let noise = fract(52.9829189 * fract(dot(p.xy, vec2<f32>(0.06711056, 0.00583715))));
  c = clamp(c + vec3<f32>((noise - 0.5) / 255.0), vec3<f32>(0.0), vec3<f32>(1.0));
  return vec4<f32>(c, depth);
}
`

// The presets keys 1 to 4 pick: trace steps (the cells a ray walks, and
// the steps it marches through the core), samples along a pixel's side,
// reflection bounces.
const PRESETS = new Float64Array(12)

// The view's state: [0] the preset's key, 1 to 4, or 0 before one is
// picked, which draws DEFAULT_PRESET; [1] yaw and [2] pitch the player added,
// [3] whether a drag holds them (1 the mouse, 2 a touch), [4] and [5] the
// last pointer pixel.
const VIEW = new Float64Array(6)

// The preset drawn until one is picked.
const DEFAULT_PRESET: i32 = 3

// Tan of half the vertical field of view, 64 degrees.
const LENS: f64 = 0.6248693519093275

// How far the view tips up or down, in radians.
const PITCH_LIMIT: f64 = 1.2

// What each input path did, counted in the branch that does it, for
// prism.ts's --held: [0] the keys that picked a preset, [1] the left
// presses that started a mouse drag, [2] the steps a touch drove the view.
const COUNTS = new Float64Array(3)

/** The keys that picked a preset, for prismCount. */
export const PRISM_KEY_PICKS: i32 = 0

/** The left presses that started a mouse drag, for prismCount. */
export const PRISM_MOUSE_DRAGS: i32 = 1

/** The steps a touch drove the view in, for prismCount. */
export const PRISM_TOUCH_STEPS: i32 = 2

// The frame's sixteen uniforms, written by prismCamera.
const UNIFORMS = new Float64Array(16)

// The scene's shader id, from prismSetup.
const SHADER = new Int32Array(1)

/** Preset `i`, 0 to 3: `steps` trace steps, `side` samples along a pixel's side, `bounces` reflections. */
const preset = (i: i32, steps: f64, side: f64, bounces: f64): void => {
  PRESETS[i * 3] = steps
  PRESETS[i * 3 + 1] = side
  PRESETS[i * 3 + 2] = bounces
}

/** `a` held within PITCH_LIMIT either way. */
const clampPitch = (a: f64): f64 => Math.max(-PITCH_LIMIT, Math.min(PITCH_LIMIT, a))

/** Field `field` of the preset drawn: 0 the trace steps, 1 the samples along a side, 2 the bounces. */
const presetField = (field: i32): f64 => {
  const at: i32 = toI32((toF64(prismPreset()) - 1.0) * 3.0 + toF64(field))
  return at >= 0 && at < PRESETS.length ? PRESETS[at] : 0.0
}

/**
 * Makes the scene's shader; call it from the app's setup.
 *
 * @returns the shader's id
 */
export const prismSetup = (): i32 => {
  preset(0, 96.0, 1.0, 0.0)
  preset(1, 128.0, 1.0, 1.0)
  preset(2, 160.0, 2.0, 1.0)
  preset(3, 256.0, 3.0, 2.0)
  SHADER[0] = gfxShader(PRISM_WGSL, GFX_FORMAT_SCENE)
  return SHADER[0]
}

/**
 * The preset drawn, 1 to 4.
 *
 * @returns the preset's key
 */
export const prismPreset = (): i32 => (VIEW[0] > 0.0 ? toI32(VIEW[0]) : DEFAULT_PRESET)

/**
 * Picks preset `n`, 1 to 4; any other number is ignored.
 *
 * @param n the preset's key
 */
export const prismPick = (n: i32): void => {
  if (n >= 1 && n <= 4) {
    VIEW[0] = toF64(n)
  }
}

/**
 * A step's input: keys 1 to 4 pick a preset, and a left-button drag or the
 * first touch turns the view, which eases back once it is let go.
 *
 * @param input the step's input
 */
export const prismInput = (input: GfxInput): void => {
  const events = input.step.events
  for (let i: i32 = 0; i < events.length; i++) {
    const e = events[i]
    if (
      e.type === EVENT_KEY &&
      e.action === ACTION_PRESS &&
      e.key === KEY_CHAR &&
      e.code >= 49 &&
      e.code <= 52
    ) {
      VIEW[0] = toF64(e.code) - 48.0
      COUNTS[PRISM_KEY_PICKS] = COUNTS[PRISM_KEY_PICKS] + 1.0
    }
    if (e.type === EVENT_MOUSE && e.button === MOUSE_LEFT && e.action === ACTION_PRESS) {
      VIEW[3] = 1.0
      COUNTS[PRISM_MOUSE_DRAGS] = COUNTS[PRISM_MOUSE_DRAGS] + 1.0
      VIEW[4] = toF64(input.mouseX)
      VIEW[5] = toF64(input.mouseY)
    }
    if (e.type === EVENT_MOUSE && e.action === ACTION_RELEASE) {
      VIEW[3] = 0.0
    }
    if (e.type === EVENT_MOUSE && e.action === ACTION_MOVE && VIEW[3] > 0.0) {
      VIEW[1] = VIEW[1] + (toF64(input.mouseX) - VIEW[4]) * 0.006
      VIEW[2] = clampPitch(VIEW[2] - (toF64(input.mouseY) - VIEW[5]) * 0.006)
      VIEW[4] = toF64(input.mouseX)
      VIEW[5] = toF64(input.mouseY)
    }
  }
  const touch = input.touch(0)
  if (touch !== null && touch.down) {
    if (VIEW[3] < 2.0) {
      VIEW[3] = 2.0
    } else {
      COUNTS[PRISM_TOUCH_STEPS] = COUNTS[PRISM_TOUCH_STEPS] + 1.0
      VIEW[1] = VIEW[1] + (toF64(touch.x) - VIEW[4]) * 0.006
      VIEW[2] = clampPitch(VIEW[2] - (toF64(touch.y) - VIEW[5]) * 0.006)
    }
    VIEW[4] = toF64(touch.x)
    VIEW[5] = toF64(touch.y)
  } else if (VIEW[3] >= 2.0) {
    VIEW[3] = 0.0
  }
  if (VIEW[3] === 0.0) {
    VIEW[1] = VIEW[1] * 0.96
    VIEW[2] = VIEW[2] * 0.96
  }
}

/**
 * How often one input path ran, counted in the branch that runs it since
 * the program started.
 *
 * @param path PRISM_KEY_PICKS, PRISM_MOUSE_DRAGS or PRISM_TOUCH_STEPS
 * @returns the count, or 0 for any other path
 */
export const prismCount = (path: i32): f64 => (path >= 0 && path < COUNTS.length ? COUNTS[path] : 0.0)

/**
 * Sets the frame's uniforms for the clock at `seconds`: the camera circling
 * the middle in the ring road, rising and falling, its gaze swinging between
 * the cube and the road ahead, turned by the player's drag; the sun low on
 * the horizon, drifting; and the preset's counts.
 *
 * @param seconds the clock
 */
export const prismCamera = (seconds: f64): void => {
  const a: f64 = seconds * 0.09 + 0.4
  const r: f64 = Math.sin(seconds * 0.23) + 12.6
  const x: f64 = Math.cos(a) * r
  const y: f64 = Math.sin(seconds * 0.17 + 1.0) * 2.4 + 3.2
  const z: f64 = Math.sin(a) * r
  // Toward the cube, and along the road (the circle's tangent), mixed by a
  // slow swing.
  const inX: f64 = -x / r
  const inZ: f64 = -z / r
  const mix: f64 = Math.sin(seconds * 0.13) * 0.35 + 0.55
  const fx: f64 = inX * mix + -Math.sin(a) * (1.0 - mix)
  const fz: f64 = inZ * mix + Math.cos(a) * (1.0 - mix)
  const fy: f64 = ((3.2 - y) / r) * mix
  const len: f64 = Math.sqrt(fx * fx + fy * fy + fz * fz)
  const inv: f64 = len > 1.0e-6 ? 1.0 / len : 0.0
  // The player's turn: yaw about y, then pitch toward up.
  const yaw: f64 = Math.atan2(fz * inv, fx * inv) + VIEW[1]
  const pitch: f64 = clampPitch(Math.atan2(fy * inv, Math.sqrt(fx * fx + fz * fz) * inv) + VIEW[2])
  const flat: f64 = Math.cos(pitch)
  const sunAngle: f64 = a + Math.PI + Math.sin(seconds * 0.05) * 0.25
  UNIFORMS[2] = seconds
  UNIFORMS[3] = LENS
  UNIFORMS[4] = x
  UNIFORMS[5] = y
  UNIFORMS[6] = z
  UNIFORMS[7] = presetField(0)
  UNIFORMS[8] = Math.cos(yaw) * flat
  UNIFORMS[9] = Math.sin(pitch)
  UNIFORMS[10] = Math.sin(yaw) * flat
  UNIFORMS[11] = presetField(1)
  UNIFORMS[12] = Math.cos(sunAngle)
  UNIFORMS[13] = 0.16
  UNIFORMS[14] = Math.sin(sunAngle)
  UNIFORMS[15] = presetField(2)
}

/**
 * Draws the scene into the scene target: one uniform write of the drawn
 * size, the part of the target the pass scale keeps, and the camera
 * prismCamera set, then one draw of three vertices.
 */
export const prismDraw = (): void => {
  gfxPass(GFX_TARGET_SCENE, GFX_LOAD_CLEAR, 0.0, 0.0, 0.0, 1.0)
  const scale: f64 = gfxPassScale()
  const w: f64 = Math.floor(toF64(gfxPassWidth()) * scale)
  const h: f64 = Math.floor(toF64(gfxPassHeight()) * scale)
  UNIFORMS[0] = w > 1.0 ? w : 1.0
  UNIFORMS[1] = h > 1.0 ? h : 1.0
  for (let i: i32 = 0; i < 16; i++) {
    gfxUniform(i, UNIFORMS[i])
  }
  gfxDraw(SHADER[0], 3)
}
