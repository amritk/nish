/**
 * `nish/ui/ui-shader` — the one shader that draws a UI, and the room in which
 * `nish/ui/paint-gpu` leaves a frame for whoever has the GPU.
 *
 * A program gets both through `nish/ui/app` and has no need to name them.
 *
 * A frame is quads. Each is one instance of `UI_QUAD` floats in `UI_GPU_QUADS`,
 * and `WGSL_UI` works out the colour of its pixels: the box, the border, the
 * gradient, the shadow, the arc, the glyph or the picture, with the coverage maths
 * of `nish/ui/paint-cpu` line for line. Blending mixes the numbers of the colours
 * as they are, which is what that painter does, so the target must not be sRGB.
 *
 * The room is module storage and never grows. The runner of `nish/gfx` reads it
 * natively, and the page reads it in a browser, where it is found by name.
 *
 * The floats of a quad, four to an attribute:
 *
 * - 0: its left, top, right and bottom edge, whole pixels inside every clip.
 * - 4: the left, top, right and bottom edge of the box that is drawn. Of an arc its
 *   middle, and its outer and inner radius.
 * - 8: the radii of the box: top left, top right, bottom right, bottom left.
 * - 12: for a border the box inside it, for a gradient how much it goes on with each
 *   pixel across and down and where it is at the corner of the frame, for a shadow its
 *   sigma, for an arc the direction of its middle and the cosine and the sine of half
 *   its sweep, for a glyph what to add to a pixel to get its texel, for a glyph of the
 *   small font its place, its scale and its number, and for a picture the place of
 *   its first texel and its texels across and down.
 * - 16: the radii of the box inside a border, or the offsets of a gradient's stops.
 * - 20: four colours. A float holds 16 bits of one exactly, so each takes two of them:
 *   alpha and red, then green and blue.
 * - 28: the kind, the opacity, the clip it starts from (0 for none), and how many stops
 *   a gradient has, or 1 for an arc that goes all the way round.
 */

/** How many floats one quad has. */
export const UI_QUAD: i32 = 32
/** The most quads a frame has. A frame with more is drawn by the CPU. */
export const UI_QUADS: i32 = 16384
/** The most clips a frame has that are not whole pixels with square corners. */
export const UI_CLIPS: i32 = 1023
/** How many floats one clip has: its box, its radii, and the clip it is inside of. */
export const UI_CLIP: i32 = 12
/** The most draw calls a frame has. */
export const UI_BATCHES: i32 = 256
/** The most parts of textures that wait to be written. */
export const UI_UPLOADS: i32 = 1024
/** The bytes those parts share. */
export const UI_UPLOAD_BYTES: i32 = 1048576
/** How many textures there are: the glyphs', the small pictures', and one each for others. */
export const UI_TEXTURES: i32 = 16
/** The pixels across of the glyphs' texture: two atlases of `nish/ui/atlas`. */
export const UI_GLYPHS_ACROSS: i32 = 2048
/** The pixels down of the glyphs' texture: four atlases. */
export const UI_GLYPHS_DOWN: i32 = 4096
/** The pixels across and down of the texture the small pictures share. */
export const UI_PICTURES_SIDE: i32 = 1024

/** What a quad draws: a box of one colour. */
export const UI_FILL: i32 = 0
/** What a quad draws: a box without the box inside it. */
export const UI_BORDER: i32 = 1
/** What a quad draws: a box with a linear gradient. */
export const UI_GRADIENT: i32 = 2
/** What a quad draws: a blurred box. */
export const UI_SHADOW: i32 = 3
/** What a quad draws: a part of a ring. */
export const UI_ARC: i32 = 4
/** What a quad draws: a glyph of a font, from the glyphs' texture. */
export const UI_GLYPH: i32 = 5
/** What a quad draws: a glyph of the small font, scaled. */
export const UI_INK: i32 = 6
/** What a quad draws: a picture in a box. */
export const UI_PICTURE: i32 = 7

/** In `UI_GPU`: 1 once someone draws the frames that are left here, who writes it. */
export const UI_GPU_READY: i32 = 0
/** In `UI_GPU`: 1 when a frame is to be drawn. Who draws it writes 0. */
export const UI_GPU_SHOW: i32 = 1
/** In `UI_GPU`: the pixels across. */
export const UI_GPU_WIDTH: i32 = 2
/** In `UI_GPU`: the pixels down. */
export const UI_GPU_HEIGHT: i32 = 3
/** In `UI_GPU`: the colour behind everything, `0xRRGGBB`. */
export const UI_GPU_BACKDROP: i32 = 4
/** In `UI_GPU`: how many quads there are. */
export const UI_GPU_QUAD_COUNT: i32 = 5
/** In `UI_GPU`: how many clips there are. */
export const UI_GPU_CLIP_COUNT: i32 = 6
/** In `UI_GPU`: how many draw calls there are. */
export const UI_GPU_BATCH_COUNT: i32 = 7
/** In `UI_GPU`: how many parts of textures wait. Who writes them writes 0. */
export const UI_GPU_UPLOAD_COUNT: i32 = 8
/** In `UI_GPU`: a number that changes with the quads, the clips and the draw calls. */
export const UI_GPU_EDITION: i32 = 9
/**
 * In `UI_GPU`: how many bytes of `UI_GPU_BYTES` are `WGSL_UI`, which is there for a
 * page to read until `UI_GPU_READY` is 1.
 */
export const UI_GPU_SHADER: i32 = 10
/** In `UI_GPU`: the number of the painter the textures and the quads are of. */
export const UI_GPU_OWNER: i32 = 11
/** In `UI_GPU`: how many painters were made, which numbers them from 1. */
export const UI_GPU_PAINTERS: i32 = 12
/** In `UI_GPU`: how many bytes of `UI_GPU_BYTES` wait to be written to textures. */
export const UI_GPU_FILLED: i32 = 13

/** What the frame is, by the `UI_GPU_*` places. */
export const UI_GPU = new Int32Array(16)
/** The quads, `UI_QUAD` floats each. */
export const UI_GPU_QUADS = new Float32Array(UI_QUADS * UI_QUAD)
/** The size of the frame and two zeros, then the clips, `UI_CLIP` floats each. */
export const UI_GPU_CLIPS = new Float32Array(4 + UI_CLIPS * UI_CLIP)
/** For each draw call its first quad, how many it has, and the texture of its pictures. */
export const UI_GPU_BATCHES = new Int32Array(UI_BATCHES * 3)
/**
 * For each texture its pixels across and down, and a number that changes when it is to
 * be made again. It is made when that is not 0. The first has one byte to a pixel, and
 * the others four: blue, green, red and alpha.
 */
export const UI_GPU_TEXTURES = new Int32Array(UI_TEXTURES * 3)
/**
 * For each part of a texture that waits: the texture, the left and top edge, the pixels
 * across and down, and where its first byte is in `UI_GPU_BYTES`.
 */
export const UI_GPU_UPLOADS = new Int32Array(UI_UPLOADS * 6)
/** The bytes of those parts, row after row. */
export const UI_GPU_BYTES = new Array<u8>(UI_UPLOAD_BYTES)

/**
 * The shader, whose entry points are `vs` and `fs`. It draws six vertices for each
 * instance and has one bind group: the clips as a uniform at 0, the glyphs at 1 and the
 * pictures at 2. It answers a colour that is not multiplied by its alpha.
 *
 * - `corner` and `far`: how far a pixel is outside of a box with round corners.
 *   `far` takes the larger of the distance to the box and to each corner.
 * - `covered`: how much of a pixel a shape covers whose edge is that far away.
 * - `dye`: a colour out of its two halves, multiplied by its alpha.
 * - `blurred`: a Gaussian across worked out with `erf`, and four samples of one down.
 * - `ink`: how much ink of the small font is under a pixel. The font is at the corner of
 *   the glyphs' texture, 7 pixels high, with 6 pixels for each glyph.
 * - `taken`: a texel with its alpha multiplied in, and `sample` four of them mixed.
 */
export const WGSL_UI: string = `
struct Frame { size: vec4<f32>, clips: array<vec4<f32>, 3069> }
@group(0) @binding(0) var<uniform> frame: Frame;
@group(0) @binding(1) var glyphs: texture_2d<f32>;
@group(0) @binding(2) var pictures: texture_2d<f32>;
struct Quad {
  @builtin(position) at: vec4<f32>,
  @location(0) @interpolate(flat) box: vec4<f32>,
  @location(1) @interpolate(flat) radii: vec4<f32>,
  @location(2) @interpolate(flat) more: vec4<f32>,
  @location(3) @interpolate(flat) extra: vec4<f32>,
  @location(4) @interpolate(flat) near: vec4<f32>,
  @location(5) @interpolate(flat) next: vec4<f32>,
  @location(6) @interpolate(flat) what: vec4<f32>,
}
@vertex
fn vs(
  @builtin(vertex_index) i: u32,
  @location(0) edges: vec4<f32>,
  @location(1) box: vec4<f32>,
  @location(2) radii: vec4<f32>,
  @location(3) more: vec4<f32>,
  @location(4) extra: vec4<f32>,
  @location(5) near: vec4<f32>,
  @location(6) next: vec4<f32>,
  @location(7) what: vec4<f32>,
) -> Quad {
  let x = select(edges.x, edges.z, i == 1u || i == 2u || i == 4u);
  let y = select(edges.y, edges.w, i == 2u || i == 4u || i == 5u);
  let at = vec4<f32>(2.0 * x / frame.size.x - 1.0, 1.0 - 2.0 * y / frame.size.y, 0.0, 1.0);
  return Quad(at, box, radii, more, extra, near, next, what);
}
fn corner(across: f32, down: f32, radius: f32) -> f32 {
  let p = vec2<f32>(radius - across, radius - down);
  return select(-1.0, length(p), p.x > 0.0 && p.y > 0.0) - radius;
}
fn far(p: vec2<f32>, box: vec4<f32>, radii: vec4<f32>) -> f32 {
  let a = p - box.xy;
  let b = box.zw - p;
  let out = -min(a, b);
  var d = select(max(out.x, out.y), length(out), out.x > 0.0 && out.y > 0.0);
  d = max(d, corner(a.x, a.y, radii.x));
  d = max(d, corner(b.x, a.y, radii.y));
  d = max(d, corner(b.x, b.y, radii.z));
  return max(d, corner(a.x, b.y, radii.w));
}
fn covered(d: f32) -> f32 { return clamp(0.5 - d, 0.0, 1.0); }
fn inside(p: vec2<f32>, box: vec4<f32>, radii: vec4<f32>) -> f32 {
  if (box.z <= box.x || box.w <= box.y) { return 0.0; }
  return covered(far(p, box, radii));
}
fn dye(c: vec2<f32>) -> vec4<f32> {
  let hi = u32(c.x);
  let lo = u32(c.y);
  let v = vec4<f32>(f32(hi & 255u), f32(lo >> 8u), f32(lo & 255u), f32(hi >> 8u)) / 255.0;
  return vec4<f32>(v.rgb * v.a, v.a);
}
fn stop(q: Quad, i: i32) -> vec4<f32> {
  if (i == 0) { return dye(q.near.xy); }
  if (i == 1) { return dye(q.near.zw); }
  if (i == 2) { return dye(q.next.xy); }
  return dye(q.next.zw);
}
fn gradient(q: Quad, p: vec2<f32>) -> vec4<f32> {
  let t = dot(p, q.more.xy) + q.more.z;
  let count = i32(q.what.w);
  var last = 0;
  for (var i = 1; i < count; i++) {
    if (t >= q.extra[i]) { last = i; }
  }
  let c = stop(q, last);
  if (last + 1 >= count) { return c; }
  let a = q.extra[last];
  let b = q.extra[last + 1];
  if (t <= a || b <= a) { return c; }
  return mix(c, stop(q, last + 1), (t - a) / (b - a));
}
fn bend(down: f32, radius: f32) -> f32 {
  let y = radius - down;
  return select(0.0, radius - sqrt(max(radius * radius - y * y, 0.0)), y > 0.0);
}
fn erf(x: f32) -> f32 {
  let a = abs(x);
  let p = 1.0 + a * (0.278393 + a * (0.230389 + a * (0.000972 + a * 0.078108)));
  let q = p * p;
  return sign(x) * (1.0 - 1.0 / (q * q));
}
fn blurred(p: vec2<f32>, box: vec4<f32>, radii: vec4<f32>, sigma: f32) -> f32 {
  let start = max(box.y, p.y - 3.0 * sigma);
  let step = (min(box.w, p.y + 3.0 * sigma) - start) / 4.0;
  if (step <= 0.0) { return 0.0; }
  let k = 0.7071067811865476 / sigma;
  var sum = 0.0;
  for (var i = 0; i < 4; i++) {
    let y = start + (f32(i) + 0.5) * step;
    let left = box.x + max(bend(y - box.y, radii.x), bend(box.w - y, radii.w));
    let right = box.z - max(bend(y - box.y, radii.y), bend(box.w - y, radii.z));
    let across = 0.5 * (erf((p.x - left) * k) - erf((p.x - right) * k));
    let d = y - p.y;
    sum += across * exp(-d * d / (2.0 * sigma * sigma)) / (2.5066282746310002 * sigma) * step;
  }
  return clamp(sum, 0.0, 1.0);
}
fn arc(q: Quad, p: vec2<f32>) -> f32 {
  let v = p - q.box.xy;
  let away = length(v);
  var d = away - q.box.z;
  if (q.box.w > 0.0) { d = max(d, q.box.w - away); }
  if (q.what.w == 0.0) {
    let along = dot(v, q.more.xy);
    let aside = abs(v.x * q.more.y - v.y * q.more.x);
    let line = aside * q.more.z - along * q.more.w;
    if (along * q.more.z + aside * q.more.w > 0.0) {
      d = max(d, line);
    } else {
      d = max(d, select(-away, away, line > 0.0));
    }
  }
  return covered(d);
}
fn ink(p: vec2<f32>, more: vec4<f32>) -> f32 {
  let side = 1.0 / more.z;
  let a = (p - 0.5 - more.xy) * side;
  let b = a + side;
  let start = vec2<i32>(clamp(floor(a), vec2<f32>(0.0), vec2<f32>(6.0, 7.0)));
  let end = vec2<i32>(clamp(ceil(b), vec2<f32>(0.0), vec2<f32>(6.0, 7.0)));
  var sum = 0.0;
  for (var y = start.y; y < end.y; y++) {
    let high = min(b.y, f32(y + 1)) - max(a.y, f32(y));
    for (var x = start.x; x < end.x; x++) {
      let wide = min(b.x, f32(x + 1)) - max(a.x, f32(x));
      sum += high * wide * textureLoad(glyphs, vec2<i32>(i32(more.w) * 6 + x, y), 0).r;
    }
  }
  return sum / (side * side);
}
fn taken(at: vec2<f32>) -> vec4<f32> {
  let c = textureLoad(pictures, vec2<i32>(at), 0).bgra;
  return vec4<f32>(c.rgb * c.a, c.a);
}
fn sample(q: Quad, p: vec2<f32>) -> vec4<f32> {
  let count = q.more.zw;
  let at = clamp((p - q.box.xy) * (count / (q.box.zw - q.box.xy)) - 0.5, vec2<f32>(0.0), count - 1.0);
  let a = floor(at);
  let b = min(a + 1.0, count - 1.0);
  let k = at - a;
  let top = mix(taken(q.more.xy + a), taken(q.more.xy + vec2<f32>(b.x, a.y)), k.x);
  let low = mix(taken(q.more.xy + vec2<f32>(a.x, b.y)), taken(q.more.xy + b), k.x);
  return mix(top, low, k.y);
}
@fragment
fn fs(q: Quad) -> @location(0) vec4<f32> {
  let p = q.at.xy;
  let kind = i32(q.what.x);
  var c = dye(q.near.xy);
  var k = q.what.y;
  switch (kind) {
    case 0: { k *= inside(p, q.box, q.radii); }
    case 1: { k *= inside(p, q.box, q.radii) - inside(p, q.more, q.extra); }
    case 2: { k *= inside(p, q.box, q.radii); c = gradient(q, p); }
    case 3: { k *= blurred(p, q.box, q.radii, q.more.x); }
    case 4: { k *= arc(q, p); }
    case 5: { k *= textureLoad(glyphs, vec2<i32>(floor(p) + q.more.xy), 0).r; }
    case 6: { k *= ink(p, q.more); }
    default: { k *= inside(p, q.box, q.radii); c = sample(q, p); }
  }
  var clip = u32(q.what.z);
  while (clip > 0u) {
    let at = clip * 3u - 3u;
    k *= inside(p, frame.clips[at], frame.clips[at + 1u]);
    // A parent is made before what it holds. One that is not would go round for ever.
    let parent = u32(frame.clips[at + 2u].x);
    clip = select(0u, parent, parent < clip);
  }
  if (c.a <= 0.0 || k <= 0.0) { return vec4<f32>(0.0); }
  return vec4<f32>(c.rgb / c.a, c.a * k);
}
`
