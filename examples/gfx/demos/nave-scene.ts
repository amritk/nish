// The nave scene (WP101 S6): a gothic nave, every pixel a ray marched
// through one signed-distance function in one fragment shader, drawn at
// the target's native size. The nave runs along z and repeats every
// NAVE_BAY units: a round pier at each bay's ends on both sides, an arcade
// wall between the nave and its aisles cut by a pointed arch a bay, a
// pointed barrel vault over the nave with a rib over every pair of piers,
// and outer walls with a tall pointed window a bay. Every repeated part is
// mirror-symmetric about its bay's ends, so the field one bay sees is the
// whole field and a step needs no extra limit at the bay's edge.
//
// The sun stands outside the windows. Light reaches a point only through a
// window and, from the nave, through an arch of the arcade: both are
// tested analytically, where the ray toward the sun crosses those walls,
// and a soft-shadow march catches the piers between. The same test lights
// the air: the view ray takes a few samples of it, so the shafts from the
// windows hang in the haze. The marble floor mirrors one bounce. The floor
// and the stone take ambient occlusion, and fog closes the distance.
//
// A frame is one 64-byte uniform write and one draw of three vertices: the
// camera, the clock and the quality level. The quality sets the march
// steps, the occlusion samples and the shadow steps, never the size.
//
// nave-run.ts runs it; nave.ts and web/nave.ts hand that to nish/gfx.
// smoke: skip the module has no main; nave.ts links it, and tests/gfx.js runs that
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

/** A bay's length along the nave, in world units. */
export const NAVE_BAY: f64 = 4.0
/** The lowest quality level. */
export const NAVE_QUALITY_MIN: i32 = 1
/** The highest quality level, and the one a run starts at. */
export const NAVE_QUALITY_MAX: i32 = 4

/**
 * The scene's WGSL. u[0] is the drawn size, the clock and the tan of half
 * the vertical field of view; u[1] the eye and the march steps; u[2] the
 * point it looks at and the occlusion samples; u[3] the fog's density, the
 * shadow steps, the quality level and the shafts' strength.
 * Every loop has a constant bound and breaks on its uniform count, and the
 * shader samples no texture, so nothing sits in non-uniform control flow.
 */
export const NAVE_WGSL: string = `
@group(0) @binding(4) var<uniform> u: array<vec4<f32>, 4>;
@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4<f32> {
  let x = f32((i << 1u) & 2u);
  let y = f32(i & 2u);
  return vec4<f32>(x * 2.0 - 1.0, 1.0 - y * 2.0, 0.0, 1.0);
}
const FAR: f32 = 70.0;
const BAY: f32 = 4.0;
// The arcade's wall stands at |x| = ARCADE, the outer wall at |x| = OUTER.
const ARCADE: f32 = 3.0;
const OUTER: f32 = 7.0;
// The vault springs from SPRING; the aisles' ceiling is at AISLE.
const SPRING: f32 = 8.0;
const AISLE: f32 = 8.0;
// Toward the sun: through the windows of the +x wall, high and a little ahead.
const SUN: vec3<f32> = vec3<f32>(0.70, 0.62, 0.36);
fn hash(c: vec2<f32>) -> f32 {
  return fract(sin(dot(c, vec2<f32>(127.1, 311.7))) * 43758.5453);
}
fn noise(p: vec2<f32>) -> f32 {
  let i = floor(p);
  let f = fract(p);
  let w = f * f * (3.0 - 2.0 * f);
  let a = hash(i);
  let b = hash(i + vec2<f32>(1.0, 0.0));
  let c = hash(i + vec2<f32>(0.0, 1.0));
  let d = hash(i + vec2<f32>(1.0, 1.0));
  return mix(mix(a, b, w.x), mix(c, d, w.x), w.y);
}
// A pointed arch's opening in its own plane: 'a' along the wall from the
// arch's middle, 'h' up from its spring, half-width 'w', each side an arc
// of radius 'r' (r >= w) centred on the far side's spring. Below 0 inside.
fn pointed(a: f32, h: f32, w: f32, r: f32) -> f32 {
  let side = length(vec2<f32>(abs(a) + r - w, max(h, 0.0))) - r;
  let below = abs(a) - w;
  return select(side, below, h < 0.0);
}
// The bay's coordinate along the nave: 0 at a bay's middle, +-BAY/2 at the
// piers at its ends.
fn bay(z: f32) -> f32 {
  return z - BAY * floor(z / BAY + 0.5);
}
// The distance to the stone and the floor, and which: 0 the floor, 1 the
// stone, 2 a pier.
fn map(p: vec3<f32>) -> vec2<f32> {
  let z = bay(p.z);
  let x = abs(p.x);
  let toPier = BAY * 0.5 - abs(z);
  // The floor.
  var d = p.y;
  var m = 0.0;
  // The shell: everything outside the nave's vault and the aisles, within
  // a wall's thickness.
  let vault = pointed(p.x, p.y - SPRING, ARCADE, 4.2);
  let aisles = max(x - OUTER, p.y - AISLE);
  let inside = min(vault, aisles);
  let shell = max(-inside, max(x - OUTER - 0.6, p.y - 14.0));
  // The windows, through the outer wall a bay each, centred on the bay.
  let window = pointed(z, p.y - 5.2, 0.75, 1.1);
  let lower = 1.6 - p.y;
  let opening = max(window, max(lower, OUTER - 0.2 - x));
  let walls = max(shell, -opening);
  if (walls < d) {
    d = walls;
    m = 1.0;
  }
  // The arcade wall between the nave and an aisle, an arch a bay.
  let arch = pointed(z, p.y - 4.3, 1.55, 2.2);
  let arcade = max(max(abs(x - ARCADE) - 0.22, p.y - SPRING - 0.5), -arch);
  // The ribs over the nave, at the piers: a band under the vault.
  let rib = max(abs(toPier) - 0.16, max(-vault - 0.28, vault));
  let stone = min(arcade, rib);
  if (stone < d) {
    d = stone;
    m = 1.0;
  }
  // The piers: a round shaft with four engaged colonnettes, a base and a
  // capital.
  let c = vec2<f32>(x - ARCADE, toPier);
  var pier = length(c) - 0.36;
  let colonnettes = length(vec2<f32>(abs(c.x) - 0.36, c.y)) - 0.12;
  pier = min(pier, length(vec2<f32>(c.x, abs(c.y) - 0.36)) - 0.12);
  pier = min(pier, colonnettes);
  pier = max(pier, p.y - 4.4);
  let base = max(length(c) - 0.58, p.y - 0.35);
  let capital = max(length(c) - 0.55 + 0.25 * clamp(4.4 - p.y, 0.0, 1.0), abs(p.y - 4.25) - 0.15);
  pier = min(pier, min(base, capital));
  if (pier < d) {
    d = pier;
    m = 2.0;
  }
  return vec2<f32>(d, m);
}
fn normal(p: vec3<f32>) -> vec3<f32> {
  let e = vec2<f32>(0.0015, -0.0015);
  return normalize(
    e.xyy * map(p + e.xyy).x + e.yyx * map(p + e.yyx).x +
    e.yxy * map(p + e.yxy).x + e.xxx * map(p + e.xxx).x);
}
// The ray's distance to its first hit and that hit's material; a distance
// below 0 for no hit within FAR or the steps.
fn march(ro: vec3<f32>, rd: vec3<f32>, steps: i32) -> vec2<f32> {
  var t = 0.02;
  for (var i = 0; i < 256; i = i + 1) {
    if (i >= steps) {
      break;
    }
    let h = map(ro + rd * t);
    if (h.x < 0.0008 * t) {
      return vec2<f32>(t, h.y);
    }
    t = t + h.x * 0.9;
    if (t > FAR) {
      break;
    }
  }
  return vec2<f32>(-1.0, 0.0);
}
// How much of the sun's disc 'p' sees through the walls: where the ray
// toward the sun leaves through the outer wall it must cross a window, and
// from the nave it must first cross an arch of the arcade. Soft at the
// openings' edges, 0 wherever the sun is behind stone.
fn windows(p: vec3<f32>) -> f32 {
  let s = (OUTER - p.x) / SUN.x;
  if (s <= 0.0) {
    return 0.0;
  }
  let w = p + SUN * s;
  var lit = smoothstep(0.08, -0.08, pointed(bay(w.z), w.y - 5.2, 0.75, 1.1)) * smoothstep(1.5, 1.7, w.y);
  if (p.x < ARCADE) {
    let a = p + SUN * ((ARCADE - p.x) / SUN.x);
    lit = lit * smoothstep(0.1, -0.1, pointed(bay(a.z), a.y - 4.3, 1.55, 2.2));
  }
  return lit;
}
// The soft shadow along the ray toward the sun, for the piers and ribs the
// window test does not see; it stops short of the arcade it already did.
fn shadow(ro: vec3<f32>, samples: i32) -> f32 {
  var lit = 1.0;
  var t = 0.08;
  let far = select((OUTER - 0.7 - ro.x) / SUN.x, (ARCADE - 0.3 - ro.x) / SUN.x, ro.x < ARCADE - 0.3);
  for (var i = 0; i < 64; i = i + 1) {
    if (i >= samples || t > far) {
      break;
    }
    let h = map(ro + SUN * t).x;
    lit = min(lit, 8.0 * h / t);
    t = t + clamp(h, 0.04, 0.6);
    if (lit < 0.002) {
      break;
    }
  }
  return clamp(lit, 0.0, 1.0);
}
fn occlusion(p: vec3<f32>, n: vec3<f32>, samples: i32) -> f32 {
  var occ = 0.0;
  var weight = 1.0;
  for (var i = 0; i < 8; i = i + 1) {
    if (i >= samples) {
      break;
    }
    let h = 0.04 + 0.5 * f32(i) / f32(max(samples, 1));
    occ = occ + (h - map(p + n * h).x) * weight;
    weight = weight * 0.75;
  }
  return clamp(1.0 - 1.6 * occ, 0.0, 1.0);
}
// The sky through a window: bright, warmer toward the sun.
fn sky(rd: vec3<f32>) -> vec3<f32> {
  let s = max(dot(rd, SUN), 0.0);
  return mix(vec3<f32>(1.4, 1.6, 2.0), vec3<f32>(3.2, 2.7, 2.0), s * s * s);
}
// The haze's colour: a cool dusk, warmer and brighter where the shafts are.
const HAZE: vec3<f32> = vec3<f32>(0.035, 0.040, 0.055);
// A hit's colour: the sun through the windows, a cool ambient from them,
// light the floor bounces, and the stone's warmth.
fn shade(p: vec3<f32>, n: vec3<f32>, m: f32, samples: i32, shadows: i32) -> vec3<f32> {
  var albedo = vec3<f32>(0.62, 0.56, 0.48);
  if (m < 0.5) {
    // Marble: a checker of pale and dark slabs, veined.
    let cell = floor(p.xz * 0.5);
    let check = abs(cell.x + cell.y) % 2.0;
    let vein = noise(p.xz * 1.7 + vec2<f32>(noise(p.xz * 3.1) * 2.5));
    let lines = smoothstep(0.02, 0.0, abs(vein - 0.5) - 0.01);
    let pale = vec3<f32>(0.78, 0.76, 0.72) - vec3<f32>(0.25) * lines;
    let dark = vec3<f32>(0.10, 0.10, 0.12) + vec3<f32>(0.18) * lines;
    albedo = mix(pale, dark, check);
    let g = abs(fract(p.xz * 0.5) - vec2<f32>(0.5));
    albedo = albedo * (1.0 - 0.5 * smoothstep(0.485, 0.497, max(g.x, g.y)));
  } else {
    let course = smoothstep(0.46, 0.5, abs(fract(p.y * 2.0) - 0.5));
    albedo = albedo * (0.86 + 0.14 * noise(p.yz * 2.3 + p.x)) * (1.0 - 0.25 * course);
    if (m > 1.5) {
      albedo = albedo * vec3<f32>(0.92, 0.90, 0.88);
    }
  }
  let facing = max(dot(n, SUN), 0.0);
  var sun = 0.0;
  if (facing > 0.0) {
    let through = windows(p);
    if (through > 0.0) {
      sun = facing * through * shadow(p + n * 0.03, shadows);
    }
  }
  let ao = occlusion(p, n, samples);
  let ambient = vec3<f32>(0.10, 0.12, 0.16) * (0.6 + 0.4 * n.y) * ao;
  let bounce = vec3<f32>(0.09, 0.07, 0.05) * clamp(-n.y * 0.5 + 0.5, 0.0, 1.0) * ao;
  return albedo * (vec3<f32>(3.4, 2.8, 2.0) * sun + ambient + bounce);
}
// The shafts along the view ray from 'ro' to 't': SHAFT_SAMPLES of the
// window test, jittered by 'j', their mean scaled to the ray's length.
fn shafts(ro: vec3<f32>, rd: vec3<f32>, t: f32, j: f32) -> f32 {
  let span = min(t, 40.0);
  var sum = 0.0;
  for (var i = 0; i < 12; i = i + 1) {
    let q = ro + rd * (span * (f32(i) + j) / 12.0);
    sum = sum + windows(q) * select(1.0, 0.0, q.y > AISLE + 2.0);
  }
  return sum / 12.0 * span;
}
// The filmic curve, a vignette from 'uv', the pixel over the drawn size,
// and a dither of under one 8-bit step from the pixel 'p', so the dark
// haze does not band.
fn tone(x: vec3<f32>, uv: vec2<f32>, p: vec2<f32>) -> vec3<f32> {
  let y = max(x, vec3<f32>(0.0));
  var c = clamp((y * (2.51 * y + 0.03)) / (y * (2.43 * y + 0.59) + 0.14), vec3<f32>(0.0), vec3<f32>(1.0));
  let v = 16.0 * uv.x * uv.y * (1.0 - uv.x) * (1.0 - uv.y);
  c = c * (0.55 + 0.45 * pow(clamp(v, 0.0, 1.0), 0.3));
  c = pow(c, vec3<f32>(0.85));
  let n = fract(52.9829189 * fract(dot(p, vec2<f32>(0.06711056, 0.00583715))));
  return clamp(c + vec3<f32>((n - 0.5) / 255.0), vec3<f32>(0.0), vec3<f32>(1.0));
}
@fragment fn fs(@builtin(position) p: vec4<f32>) -> @location(0) vec4<f32> {
  let size = u[0].xy;
  let ndc = vec2<f32>(2.0 * p.x / size.x - 1.0, 1.0 - 2.0 * p.y / size.y);
  let ro = u[1].xyz;
  let forward = normalize(u[2].xyz - ro);
  let right = normalize(cross(forward, vec3<f32>(0.0, 1.0, 0.0)));
  let up = cross(right, forward);
  let lens = u[0].w;
  let rd = normalize(forward + right * (ndc.x * lens * size.x / size.y) + up * (ndc.y * lens));
  let steps = i32(u[1].w);
  let samples = i32(u[2].w);
  let density = u[3].x;
  let shadows = i32(u[3].y);
  let strength = u[3].w;
  let j = fract(52.9829189 * fract(dot(p.xy, vec2<f32>(0.06711056, 0.00583715))));
  let hit = march(ro, rd, steps);
  let t = select(FAR, hit.x, hit.x > 0.0);
  var c = sky(rd);
  if (hit.x > 0.0) {
    let q = ro + rd * hit.x;
    let n = normal(q);
    c = shade(q, n, hit.y, samples, shadows);
    if (hit.y < 0.5) {
      // The polished floor: one bounce, more of it at a glance.
      let glance = 1.0 - clamp(dot(-rd, n), 0.0, 1.0);
      let g2 = glance * glance;
      let mirror = 0.12 + 0.88 * g2 * g2 * glance;
      let rr = reflect(rd, n);
      let back = march(q + n * 0.02, rr, steps / 2);
      var r = sky(rr);
      if (back.x > 0.0) {
        let b = q + n * 0.02 + rr * back.x;
        r = shade(b, normal(b), back.y, 1, 0);
        r = mix(r, HAZE, 1.0 - exp(-density * back.x));
      }
      c = mix(c, r, mirror * 0.7);
    }
  }
  // Fog, then the shafts the haze lights.
  let fog = 1.0 - exp(-density * t);
  c = mix(c, HAZE, fog);
  let light = shafts(ro, rd, t, j);
  c = c + vec3<f32>(1.0, 0.82, 0.58) * strength * light * density * exp(-0.4 * density * t);
  return vec4<f32>(tone(c, p.xy / size, p.xy), 1.0);
}
`

// The 16 floats one frame writes, in the WGSL's order.
const UNIFORMS = new Float64Array(16)
// The scene's shader id.
const SHADER = new Int32Array(1)
// The fog's density a unit, and the shafts' strength.
const FOG: f64 = 0.045
const SHAFTS: f64 = 9.0
// The march steps, occlusion samples and shadow steps of each quality
// level, NAVE_QUALITY_MIN first.
const STEPS: readonly f64[] = [64.0, 96.0, 140.0, 200.0]
const SAMPLES: readonly f64[] = [2.0, 3.0, 4.0, 5.0]
const SHADOWS: readonly f64[] = [8.0, 16.0, 24.0, 40.0]

/** The `i`th of `levels`, the last for one past it, the first below 0. */
const levelOf = (levels: readonly f64[], i: i32): f64 => {
  const at: i32 = Math.max(0, Math.min(i, levels.length - 1))
  return at >= 0 && at < levels.length ? levels[at] : 0.0
}

/**
 * Makes the scene's shader.
 *
 * @returns the shader's id
 */
export const naveSetup = (): i32 => {
  SHADER[0] = gfxShader(NAVE_WGSL, GFX_FORMAT_SCENE)
  return SHADER[0]
}

/**
 * Sets the frame's camera, clock and quality: the eye, the point it looks
 * at, the clock in seconds, the tan of half the vertical field of view,
 * and the quality level's counts.
 *
 * @param eye the eye's x, y and z, at 0, 1 and 2
 * @param at the point the eye looks at, x, y and z at 0, 1 and 2
 * @param seconds the clock
 * @param lens the tan of half the vertical field of view
 * @param quality a level from NAVE_QUALITY_MIN to NAVE_QUALITY_MAX; one outside is clamped
 */
export const naveUniforms = (
  eye: Float64Array,
  at: Float64Array,
  seconds: f64,
  lens: f64,
  quality: i32
): void => {
  let held: i32 = quality
  if (held < NAVE_QUALITY_MIN) {
    held = NAVE_QUALITY_MIN
  }
  if (held > NAVE_QUALITY_MAX) {
    held = NAVE_QUALITY_MAX
  }
  const level: i32 = held - NAVE_QUALITY_MIN
  UNIFORMS[2] = seconds
  UNIFORMS[3] = lens
  for (let k: i32 = 0; k < 3; k++) {
    UNIFORMS[4 + k] = k < eye.length ? eye[k] : 0.0
    UNIFORMS[8 + k] = k < at.length ? at[k] : 0.0
  }
  UNIFORMS[7] = levelOf(STEPS, level)
  UNIFORMS[11] = levelOf(SAMPLES, level)
  UNIFORMS[12] = FOG
  UNIFORMS[13] = levelOf(SHADOWS, level)
  UNIFORMS[14] = toF64(held)
  UNIFORMS[15] = SHAFTS
}

/**
 * Draws the scene into the scene target: one uniform write of the drawn
 * size and what naveUniforms set, then one draw of three vertices. The
 * lens widens for a tall target, so it sees across what a wide one sees
 * from top to bottom.
 */
export const naveDraw = (): void => {
  gfxPass(GFX_TARGET_SCENE, GFX_LOAD_CLEAR, 0.0, 0.0, 0.0, 1.0)
  const scale: f64 = gfxPassScale()
  const w: f64 = Math.floor(toF64(gfxPassWidth()) * scale)
  const h: f64 = Math.floor(toF64(gfxPassHeight()) * scale)
  UNIFORMS[0] = w > 1.0 ? w : 1.0
  UNIFORMS[1] = h > 1.0 ? h : 1.0
  const lens: f64 = UNIFORMS[3]
  const aspect: f64 = UNIFORMS[0] / UNIFORMS[1]
  for (let i: i32 = 0; i < 16; i++) {
    gfxUniform(i, i === 3 && aspect < 1.0 ? lens / aspect : UNIFORMS[i])
  }
  gfxDraw(SHADER[0], 3)
}
