// nish/gfx/sprite's page half: the shader, pipelines, texture atlas and
// instance buffer the sprites `SpriteBatch` left in GFX_INSTANCES and
// GFX_RUNS are drawn with. page-gfx.mjs's renderer imports this file for a
// game that makes a SpriteBatch, so a page that draws none never requests it.
// Plain ECMAScript importing nothing.

// std/gfx/sprite.ts's and std/gfx/texture.ts's sizes.
const MAX_SPRITES = 16384;
const MAX_TEXTURES = 256;
const ATLAS_SIDE = 1024;
/** A `SpriteInstance`'s bytes: four `float32x4` attributes. */
const INSTANCE_BYTES = 64;
/** One frame's share of the instance buffer. */
const PART_BYTES = MAX_SPRITES * INSTANCE_BYTES;
/** The most shares: page-gfx.mjs's GFX_MAX_FRAMES_IN_FLIGHT. */
const MAX_PARTS = 3;
/** GFX_TEXTURES of a game that links no nish/gfx/texture: no texture. */
const NO_TEXTURES = new Int32Array(1);

// The sprite half of the shader std/gfx.ts draws with. Its framebuffer half,
// texture 256, is page-gfx.mjs's own: a game that presents pixels and draws
// no sprite does not need this file.
const WGSL = `
struct Table { e: array<vec4<u32>, 256> }
@group(0) @binding(0) var<uniform> table: Table;
@group(0) @binding(1) var atlas: texture_2d<f32>;
struct Camera { a: vec4<f32>, b: vec4<f32> }
@group(0) @binding(2) var<uniform> camera: Camera;

struct V {
  @builtin(position) p: vec4<f32>,
  @location(0) uv: vec2<f32>,
  @location(1) color: vec4<f32>,
  @location(2) @interpolate(flat) entry: vec4<u32>,
}

@vertex
fn vs(@builtin(vertex_index) vi: u32, @location(0) place: vec4<f32>, @location(1) rect: vec4<f32>,
      @location(2) tex: vec4<f32>, @location(3) tint: vec4<f32>) -> V {
  var o: V;
  var c = array<vec2<f32>, 6>(vec2<f32>(0.0, 0.0), vec2<f32>(1.0, 0.0), vec2<f32>(0.0, 1.0),
                              vec2<f32>(1.0, 0.0), vec2<f32>(1.0, 1.0), vec2<f32>(0.0, 1.0));
  let q = c[vi % 6u];
  let t = u32(clamp(place.w, 0.0, 255.0));
  let lx = rect.x + q.x * rect.z;
  let ly = rect.y + q.y * rect.w;
  let sc = cos(place.z);
  let sn = sin(place.z);
  let dx = place.x + lx * sc - ly * sn - camera.a.x;
  let dy = place.y + lx * sn + ly * sc - camera.a.y;
  let cc = cos(camera.a.w);
  let cn = sin(camera.a.w);
  let rx = dx * cc + dy * cn;
  let ry = dy * cc - dx * cn;
  o.p = vec4<f32>(rx * camera.a.z * 2.0 / camera.b.x, -ry * camera.a.z * 2.0 / camera.b.y, 0.0, 1.0);
  o.uv = vec2<f32>(mix(tex.x, tex.z, q.x), mix(tex.y, tex.w, q.y));
  o.color = tint;
  o.entry = table.e[t];
  // Under dynamic resolution, the corner of the target the frame's scale
  // draws: camera.b.zw is that scale on each side, 1 for the overlay.
  let s = camera.b.zw;
  if (s.x != 1.0 || s.y != 1.0) {
    o.p = vec4<f32>((o.p.x + 1.0) * s.x - 1.0, 1.0 - (1.0 - o.p.y) * s.y, o.p.z, o.p.w);
  }
  return o;
}

@fragment
fn fs(i: V) -> @location(0) vec4<f32> {
  let w = i.entry.y;
  let h = i.entry.z;
  if (w == 0u || h == 0u) {
    return i.color;
  }
  let x = min(u32(max(i.uv.x, 0.0) * f32(w)), w - 1u);
  let y = min(u32(max(i.uv.y, 0.0) * f32(h)), h - 1u);
  let at = i.entry.x + y * w + x;
  return textureLoad(atlas, vec2<u32>(at % 1024u, at / 1024u), 0) * i.color;
}
`;

/**
 * Makes what the sprites draw with on `device`. The two cameras are the
 * renderer's own buffers: `windowCamera` for the sprites drawn on the window
 * in `format`, and `sceneCamera` for those in the scene in `sceneFormat`,
 * at the share of it a frame draws.
 *
 * @param options - the device, the module's memory and layout, the frames in
 *   flight, the two formats and the two camera buffers
 * @returns `upload(storage, part, instances)`, `draw(pass, runs, scene)` and
 *   `destroy()`
 */
export const createGfxSprites = ({
  device,
  memory,
  layout,
  framesInFlight,
  format,
  sceneFormat,
  windowCamera,
  sceneCamera,
}) => {
  const usage = globalThis.GPUBufferUsage ?? { VERTEX: 0x20, UNIFORM: 0x40, COPY_DST: 0x8 };
  const tex = globalThis.GPUTextureUsage ?? { TEXTURE_BINDING: 0x4, COPY_DST: 0x2 };
  const parts = Math.max(1, Math.min(MAX_PARTS, framesInFlight));
  const vertices = device.createBuffer({ size: PART_BYTES * parts, usage: usage.VERTEX | usage.COPY_DST });
  const words = new Uint32Array(4 * MAX_TEXTURES);
  const table = device.createBuffer({ size: words.byteLength, usage: usage.UNIFORM | usage.COPY_DST });
  const atlas = device.createTexture({
    size: [ATLAS_SIDE, ATLAS_SIDE],
    format: "rgba8unorm",
    usage: tex.TEXTURE_BINDING | tex.COPY_DST,
  });
  const module = device.createShaderModule({ code: WGSL });
  const pipelineFor = (target) =>
    device.createRenderPipeline({
      layout: "auto",
      vertex: {
        module,
        entryPoint: "vs",
        buffers: [
          {
            arrayStride: INSTANCE_BYTES,
            stepMode: "instance",
            attributes: [
              { shaderLocation: 0, offset: 0, format: "float32x4" },
              { shaderLocation: 1, offset: 16, format: "float32x4" },
              { shaderLocation: 2, offset: 32, format: "float32x4" },
              { shaderLocation: 3, offset: 48, format: "float32x4" },
            ],
          },
        ],
      },
      fragment: {
        module,
        entryPoint: "fs",
        targets: [
          {
            format: target,
            blend: {
              color: {
                srcFactor: "src-alpha",
                dstFactor: "one-minus-src-alpha",
                operation: "add",
              },
              alpha: {
                srcFactor: "one",
                dstFactor: "one-minus-src-alpha",
                operation: "add",
              },
            },
          },
        ],
      },
      primitive: { topology: "triangle-list" },
    });
  const groupFor = (pipeline, camera) =>
    device.createBindGroup({
      layout: pipeline.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: { buffer: table } },
        { binding: 1, resource: atlas.createView() },
        { binding: 2, resource: { buffer: camera } },
      ],
    });
  const windowPipeline = pipelineFor(format);
  const scenePipeline = sceneFormat === format ? windowPipeline : pipelineFor(sceneFormat);
  const windowGroup = groupFor(windowPipeline, windowCamera);
  const sceneGroup = groupFor(scenePipeline, sceneCamera);
  // What GFX_TEXTURES said at the last upload: the count, then each id's version.
  const seen = new Int32Array(1 + MAX_TEXTURES);
  let offset = 0;

  return {
    /** Writes the atlas when a texture moved, the table, and the first `instances` records into `part`'s share. */
    upload(s, part, instances) {
      const textures = s.GFX_TEXTURES ?? NO_TEXTURES;
      const count = textures[0];
      let changed = count !== seen[0];
      for (let id = 1; id < count && id < MAX_TEXTURES; id++) {
        const version = textures[1 + 4 * id + 3];
        if (version !== seen[id]) {
          seen[id] = version;
          changed = true;
        }
      }
      if (changed && layout.GFX_TEXELS !== undefined) {
        seen[0] = count;
        // GFX_TEXELS is RGBA bytes in memory already: red in the low byte.
        device.queue.writeTexture(
          { texture: atlas },
          memory.buffer,
          {
            offset: layout.GFX_TEXELS.at,
            bytesPerRow: ATLAS_SIDE * 4,
            rowsPerImage: ATLAS_SIDE,
          },
          [ATLAS_SIDE, ATLAS_SIDE],
        );
      }
      words.fill(0);
      for (let id = 1; id < count && id < MAX_TEXTURES; id++) {
        for (let k = 0; k < 4; k++) {
          const w = textures[1 + 4 * id + k];
          words[4 * id + k] = w < 0 ? 0 : w;
        }
      }
      device.queue.writeBuffer(table, 0, words);
      offset = (part % parts) * PART_BYTES;
      if (instances > 0) {
        device.queue.writeBuffer(vertices, offset, memory.buffer, layout.GFX_INSTANCES.at, instances * INSTANCE_BYTES);
      }
    },
    /** Draws `runs`, as `frameRuns` gives them, in the scene when `scene`, else on the window. */
    draw(pass, runs, scene) {
      if (runs.length === 0) {
        return;
      }
      pass.setPipeline(scene ? scenePipeline : windowPipeline);
      pass.setBindGroup(0, scene ? sceneGroup : windowGroup);
      pass.setVertexBuffer(0, vertices, offset, PART_BYTES);
      for (const [, first, n] of runs) {
        pass.draw(6, n, 0, first);
      }
    },
    destroy() {
      vertices.destroy();
      table.destroy();
      atlas.destroy();
    },
  };
};
