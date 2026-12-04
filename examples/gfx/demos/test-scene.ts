// The test scene (WP89 S13): what the style chains of styles.ts restyle,
// drawn by one fragment shader into the scene target. A sky gradient over a
// dark ground, a red disc, a green square, a blue triangle, a yellow ring
// and a white bar: flat colours with hard edges for the outline passes,
// a gradient for the bands and the dither, and bright shapes for the bloom.
// It reads no clock, so every frame of it is the same.
// smoke: skip the module has no main; styles.ts links it, and tests/gfx.js runs that
import {
  GFX_FORMAT_SCENE,
  GFX_LOAD_CLEAR,
  GFX_TARGET_SCENE,
  gfxDraw,
  gfxPass,
  gfxPassHeight,
  gfxPassWidth,
  gfxShader,
  gfxUniform,
} from "nish/gfx/pass"

/** The scene's WGSL: positions from the vertex index, then the shapes by uv. */
export const TEST_SCENE_WGSL: string = `
@group(0) @binding(4) var<uniform> u: array<vec4<f32>, 4>;
@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4<f32> {
  let x = f32((i << 1u) & 2u);
  let y = f32(i & 2u);
  return vec4<f32>(x * 2.0 - 1.0, 1.0 - y * 2.0, 0.0, 1.0);
}
fn over(base: vec3<f32>, shape: vec3<f32>, inside: bool) -> vec3<f32> {
  return select(base, shape, inside);
}
@fragment fn fs(@builtin(position) p: vec4<f32>) -> @location(0) vec4<f32> {
  let uv = p.xy / u[0].xy;
  let aspect = u[0].x / u[0].y;
  let q = vec2<f32>(uv.x * aspect, uv.y);
  var c = mix(vec3<f32>(0.10, 0.18, 0.45), vec3<f32>(0.95, 0.62, 0.40), uv.y / 0.7);
  c = over(c, vec3<f32>(0.16, 0.13, 0.12) + 0.10 * uv.x, uv.y > 0.7);
  c = over(c, vec3<f32>(0.90, 0.16, 0.12), distance(q, vec2<f32>(0.30 * aspect, 0.42)) < 0.17);
  let sq = abs(q - vec2<f32>(0.55 * aspect, 0.55));
  c = over(c, vec3<f32>(0.18, 0.78, 0.30), max(sq.x, sq.y) < 0.13);
  let t = q - vec2<f32>(0.80 * aspect, 0.70);
  c = over(c, vec3<f32>(0.16, 0.32, 0.92), t.y < 0.0 && t.y > -0.32 && abs(t.x) < -t.y * 0.6);
  let ring = distance(q, vec2<f32>(0.12 * aspect, 0.20));
  c = over(c, vec3<f32>(1.00, 0.86, 0.18), ring > 0.07 && ring < 0.11);
  c = over(c, vec3<f32>(0.97, 0.97, 0.95), abs(uv.y - 0.84) < 0.03 && uv.x > 0.08 && uv.x < 0.62);
  return vec4<f32>(c, 1.0);
}
`

/**
 * Declares the scene's shader: call it in `App.setup`.
 *
 * @returns the shader's id, or -1
 */
export const testSceneShader = (): i32 => gfxShader(TEST_SCENE_WGSL, GFX_FORMAT_SCENE)

/**
 * Records the scene into the scene target: call it in `App.scene`.
 *
 * @param shader the id `testSceneShader` answered
 */
export const drawTestScene = (shader: i32): void => {
  gfxPass(GFX_TARGET_SCENE, GFX_LOAD_CLEAR, 0.0, 0.0, 0.0, 1.0)
  gfxUniform(0, toF64(gfxPassWidth()))
  gfxUniform(1, toF64(gfxPassHeight()))
  gfxDraw(shader, 3)
}
