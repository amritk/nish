/**
 * `nish/gfx/pass` — a game's own render passes: WGSL shaders it writes,
 * targets it draws them into, and the post chain that turns the scene into
 * the picture the window shows.
 *
 *     import { App, runApp } from "nish/gfx"
 *     import {
 *       GFX_LOAD_CLEAR, GFX_TARGET_SCENE, gfxBind, gfxDraw, gfxPass,
 *       gfxPassPresent, gfxShader, gfxTargetScaled
 *     } from "nish/gfx/pass"
 *
 *     let blur: i32 = -1
 *     let half: i32 = -1
 *     const app = new App((alpha: f64): void => {})
 *     app.setup = (): void => {
 *       half = gfxTargetScaled(2, 0)
 *       blur = gfxShader(BLUR_WGSL, 0)
 *     }
 *     app.post = (t: f64): void => {
 *       gfxPass(half, GFX_LOAD_CLEAR, 0.0, 0.0, 0.0, 1.0)
 *       gfxBind(1, GFX_TARGET_SCENE)
 *       gfxDraw(blur, 3)
 *       gfxPassPresent(half)
 *     }
 *
 * Everything a frame draws with is made in `App.setup`, before the first
 * frame: `gfxTarget` and `gfxTargetScaled` declare targets, `gfxShader`
 * declares shaders, and each answers an id or -1. A frame then only
 * records: `gfxPass` opens a pass into a target, `gfxBind` names the
 * targets its draws sample, `gfxUniform` fills the block of floats the
 * next draw reads, and `gfxDraw` draws. The runner replays what was
 * recorded after the hook returns, so recording allocates nothing and
 * makes no GPU call.
 *
 * Every pass shader has one layout: binding 0 a linear sampler, 1 to 3
 * textures, 4 a uniform block of 16 floats (`array<vec4<f32>, 4>`) that a
 * shader may declare up to 32 floats wide (`array<vec4<f32>, 8>`), 5 a
 * nearest sampler, 6 a read-only storage buffer (`var<storage, read>`)
 * both stages read, 7 the frame's uniform block of `nish/gfx/mesh`, 8
 * and 9 a target's depth and its comparison sampler, 10 to 13 the images
 * `gfxBindImage` of `nish/gfx/image` binds, and 14 the linear sampler that
 * repeats them, all in group 0. A draw
 * here has no vertex buffer (`gfxDrawMesh` of `nish/gfx/mesh` draws one that
 * has); its shader makes positions from `@builtin(vertex_index)`, so
 * `gfxDraw(s, 3)` draws one triangle that covers the target, and
 * `gfxDrawInstanced` draws its vertices once per
 * `@builtin(instance_index)`. A texture binding
 * nothing was bound to reads a 1 by 1 placeholder, and binding 6 with no
 * `gfxStorageBind` reads a 256-byte one.
 *
 * A game's own GPU work is a compute shader over storage buffers, both
 * declared in `App.setup`: `gfxStorage` declares a buffer, `gfxCompute` a
 * `@compute` entry of a WGSL module. A compute shader's layout is group 0
 * with storage `i` at `@binding(i)` as `var<storage, read_write>`, for
 * every storage declared (a shader reads any subset), and the uniform
 * block at `@binding(8)` (`GFX_COMPUTE_UNIFORM_BINDING`). `gfxDispatch`
 * records a dispatch, before the frame's first `gfxPass`; it takes a
 * uniform block like a draw and counts against `GFX_MAX_DRAWS`. The runner
 * runs every dispatch, in the order recorded, in one compute pass before
 * the frame's first render pass, so a draw reads what the frame's
 * dispatches wrote, with no readback.
 *
 * `gfxStorageWrite` records a write of floats from the game's memory into
 * a storage, before the frame's first `gfxDispatch` or `gfxPass`: the
 * runner makes each one queue write, in the order recorded, before the
 * frame's dispatches and passes run.
 *
 * A target holds 8-bit colour unless it is declared `GFX_FORMAT_RGBA16F`:
 * half floats a shader writes values above 1.0 into, sampled linearly and
 * blended like any other. `gfxTargetDepth` and `gfxTargetScaledDepth`
 * declare a target with a depth attachment, and `gfxShaderDepth` a shader
 * that tests against it (`GFX_DEPTH_TEST`) or tests and writes
 * (`GFX_DEPTH_TEST_WRITE`): a fragment passes when its depth is less, and
 * `GFX_LOAD_CLEAR` clears depth to 1.0. Every other shader is
 * `GFX_DEPTH_OFF`, and in a target with depth neither tests nor writes.
 *
 * `gfxTargetWith` declares a target that names its depth format, and may
 * have no colour (`GFX_FORMAT_NONE`); `nish/gfx/mesh`'s `GfxShaderDesc`
 * names a shader's depth format, compare, write and bias, and with no
 * fragment entry a shader that draws depth only. `gfxPassDepth` changes the
 * depth a pass clears to: 0.0 for reversed depth, where nearer is greater.
 *
 * A target `gfxTargetWith` declares with `sampled` is one whose depth a draw
 * reads: `gfxBindDepth` binds it at `GFX_DEPTH_BINDING` as a
 * `texture_depth_2d`, beside a linear `sampler_comparison` at
 * `GFX_DEPTH_SAMPLER_BINDING` that passes where the reference is no farther
 * than the depth there. A shadow map is one with no colour, and one nothing
 * moves in is drawn once and kept: a target of a size of its own holds its
 * texels when the window is resized.
 *
 * `GFX_TARGET_WINDOW` is the window's own texture. A frame that draws into it
 * makes no scene pass and no upscale: its passes are the frame, and the
 * sprites, when there are any, draw on top. Its samples, depth and sRGB view
 * are `App.windowSamples`, `App.windowDepth` and `App.windowSrgb`, and a
 * shader that draws into it names `GFX_FORMAT_WINDOW`. The frame's first pass
 * into it clears it, for the window keeps nothing from one frame to the next.
 *
 * A frame that records something wrong (a bad id, a draw whose shader
 * writes another format than its pass's target, a draw of a depth-testing
 * shader into a target with no depth or another depth format, a draw that
 * samples the target it draws into or one with no colour, a draw whose
 * shader has another sample count than its target, a shader whose WGSL did
 * not compile, a dispatch after a `gfxPass`, a storage write that is misaligned, out of the
 * storage's range, past `GFX_MAX_WRITE_FLOATS` for the frame or recorded
 * after a dispatch or a pass, a pass into the window that keeps it before
 * one has cleared it, a frame that draws into the window and also draws
 * into the scene, samples it or presents a target, or more than
 * `GFX_MAX_COMMANDS` commands or `GFX_MAX_DRAWS` draws and dispatches) is
 * not ready: the
 * runner draws none of its passes and shows the scene as the sprites drew
 * it. `gfxPassesReady` tells the game. The module is pure: no capability,
 * no I/O.
 */

/** The targets a game declares at most. */
export const GFX_MAX_TARGETS: i32 = 8

/** The shaders a game declares at most. */
export const GFX_MAX_SHADERS: i32 = 32

/** The passes and draws one frame records at most, together. */
export const GFX_MAX_COMMANDS: i32 = 2048

/** The draws one frame records at most; each takes one uniform block. */
export const GFX_MAX_DRAWS: i32 = 512

/** The widest or tallest target, in pixels. */
export const GFX_MAX_TARGET_SIDE: i32 = 16384

/** The vertices one draw makes at most. */
export const GFX_MAX_PASS_VERTICES: i32 = 65536

/** The instances one `gfxDrawInstanced` makes at most. */
export const GFX_MAX_INSTANCES: i32 = 4194304

/** The storage buffers a game declares at most. */
export const GFX_MAX_STORAGES: i32 = 8

/**
 * The bytes one storage buffer holds at most, inclusive: 128 MiB, WebGPU's
 * default `maxStorageBufferBindingSize`, which every device grants.
 */
export const GFX_MAX_STORAGE_BYTES: i32 = 134217728

/** The compute shaders a game declares at most. */
export const GFX_MAX_COMPUTES: i32 = 8

/** The workgroups one dispatch runs along each axis at most: WebGPU's default `maxComputeWorkgroupsPerDimension`. */
export const GFX_MAX_WORKGROUPS: i32 = 65535

/** The binding a pass shader reads the storage `gfxStorageBind` names at, as `var<storage, read>`. */
export const GFX_STORAGE_BINDING: i32 = 6

/** The binding a pass shader reads the depth `gfxBindDepth` names at, as `texture_depth_2d`. */
export const GFX_DEPTH_BINDING: i32 = 8

/** The binding of the linear `sampler_comparison` a pass shader reads that depth with. */
export const GFX_DEPTH_SAMPLER_BINDING: i32 = 9

/** The binding a compute shader reads its dispatch's uniform block at, past the `GFX_MAX_STORAGES` storages. */
export const GFX_COMPUTE_UNIFORM_BINDING: i32 = 8

/** The bytes of WGSL every shader a game declares has, together, at most. */
export const GFX_MAX_SHADER_BYTES: i32 = 65536

/** The bytes of a shader's compile error `gfxShaderError` keeps, at most. */
export const GFX_SHADER_ERROR_BYTES: i32 = 256

/** The target id of the scene: the sprites' target, which every frame has. */
export const GFX_TARGET_SCENE: i32 = 8

/**
 * The target id of the window's own texture, for `gfxPass` alone: a frame
 * that draws into it is shown as its passes left it, with no scene pass and
 * no upscale.
 */
export const GFX_TARGET_WINDOW: i32 = 9

/** A pass clears its target to its colour first. */
export const GFX_LOAD_CLEAR: i32 = 0

/** A pass draws over what its target holds. */
export const GFX_LOAD_KEEP: i32 = 1

/** The format the scene has: sRGB where the window is, else plain 8-bit RGBA. */
export const GFX_FORMAT_SCENE: i32 = 0

/** One 8-bit channel, read as red: `WGPUTextureFormat_R8Unorm`. An image of `nish/gfx/image` may have it; a target may not. */
export const GFX_FORMAT_R8: i32 = 0x01

/** 8-bit RGBA, stored as written: `WGPUTextureFormat_RGBA8Unorm`. */
export const GFX_FORMAT_RGBA8: i32 = 0x16

/**
 * 8-bit RGBA in sRGB: `WGPUTextureFormat_RGBA8UnormSrgb`, the value of
 * `GPU_FORMAT_RGBA8_SRGB`. It is spelled here, not imported from
 * nish/gpu/context, because a wasm32 program that imports that module beside
 * nish/gfx's runner is refused in this version (std/gpu/context.wasm32.ts's
 * `GpuContext` loses its handle fields), and nish/gfx imports this module;
 * tests/gfx/passes-caps.ts pins the two equal natively.
 */
export const GFX_FORMAT_RGBA8_SRGB: i32 = 0x17

/**
 * 16-bit float RGBA, stored as written and not clamped to 1:
 * `WGPUTextureFormat_RGBA16Float`. A target and a shader may have it; the
 * scene never does. It blends and samples linearly like the 8-bit formats.
 */
export const GFX_FORMAT_RGBA16F: i32 = 0x28

/**
 * No colour: a target `gfxTargetWith` declares with depth alone, and the
 * shaders with no fragment entry that draw into it. No `WGPUTextureFormat`
 * has this value.
 */
export const GFX_FORMAT_NONE: i32 = 0x100

/**
 * The window's format, for a shader that draws into `GFX_TARGET_WINDOW` and
 * nothing else. The runner knows the real one, its sample count and its sRGB
 * view when it builds the pipeline. No `WGPUTextureFormat` has this value.
 */
export const GFX_FORMAT_WINDOW: i32 = 0x101

/** The depth of `gfxTargetDepth`, at least 24 bits, in fixed point where the device has it: `WGPUTextureFormat_Depth24Plus`. */
export const GFX_FORMAT_DEPTH24: i32 = 0x2e

/**
 * 32-bit float depth: `WGPUTextureFormat_Depth32Float`. With reversed depth
 * (1 near, 0 far, `GFX_COMPARE_GREATER`, `gfxPassDepth(0.0)`) its precision
 * is close to even over the whole range; fixed-point depth gains nothing
 * from the reversal.
 */
export const GFX_FORMAT_DEPTH32F: i32 = 0x30

/** Keeps a fragment nearer than the target's depth, where 1 is far: `WGPUCompareFunction_Less`. */
export const GFX_COMPARE_LESS: i32 = 2

/** Keeps a fragment at exactly the target's depth, as after a depth pre-pass: `WGPUCompareFunction_Equal`. */
export const GFX_COMPARE_EQUAL: i32 = 3

/** Keeps a fragment whose depth is no greater than the target's: `WGPUCompareFunction_LessEqual`. */
export const GFX_COMPARE_LESS_EQUAL: i32 = 4

/** Keeps a fragment whose depth is greater than the target's, the nearer one in reversed depth: `WGPUCompareFunction_Greater`. */
export const GFX_COMPARE_GREATER: i32 = 5

/** Keeps a fragment whose depth is no less than the target's: `WGPUCompareFunction_GreaterEqual`. */
export const GFX_COMPARE_GREATER_EQUAL: i32 = 7

/** Keeps every fragment: `WGPUCompareFunction_Always`. */
export const GFX_COMPARE_ALWAYS: i32 = 8

/** A shader that neither tests nor writes depth: what `gfxShader` and `gfxShaderBlend` declare. */
export const GFX_DEPTH_OFF: i32 = 0

/** A shader whose fragment is kept only where it is nearer than the target's depth, which it leaves as it was. */
export const GFX_DEPTH_TEST: i32 = 1

/** A shader whose fragment is kept only where it is nearer than the target's depth, and then becomes it. */
export const GFX_DEPTH_TEST_WRITE: i32 = 2

/**
 * The floats of one draw's uniform block. A shader's layout asks for the
 * first 16 (`array<vec4<f32>, 4>`), and one may declare up to all of them
 * (`array<vec4<f32>, 8>`).
 */
export const GFX_PASS_UNIFORM_FLOATS: i32 = 32

/** The floats from one draw's uniform block to the next: 256 bytes, the offset step WebGPU allows. */
export const GFX_PASS_SLOT_FLOATS: i32 = 64

/** A command that opens a pass: its target, load and colour. */
export const GFX_OP_PASS: i32 = 1

/** A command that draws: its shader, vertex count, uniform slot, three textures, instances and storage. */
export const GFX_OP_DRAW: i32 = 2

/** A command that dispatches: its compute shader, workgroups along x, y and z, and uniform slot. */
export const GFX_OP_DISPATCH: i32 = 3

/** A command that writes floats into a storage: the storage, the byte offset, the first staged float and the count. */
export const GFX_OP_WRITE: i32 = 4

/**
 * A command that draws instances of a mesh: a draw's operands, with the
 * mesh where the vertex count is, then its first instance. `nish/gfx/mesh`
 * records it.
 */
export const GFX_OP_MESH: i32 = 5

/** The floats one frame's `gfxStorageWrite` calls stage at most, all together. */
export const GFX_MAX_WRITE_FLOATS: i32 = 65536

/** The floats of one recorded command. */
export const GFX_COMMAND_FLOATS: i32 = 12

/** A shader's colour replaces the target's. */
export const GFX_BLEND_NONE: i32 = 0

/** Straight alpha: the shader's colour times its alpha, over the target's times one less its alpha. */
export const GFX_BLEND_ALPHA: i32 = 1

/** Additive: the shader's colour and alpha added to the target's (src one, dst one, add). */
export const GFX_BLEND_ADD: i32 = 2

/** A shader declared, its pipeline not built yet. */
export const GFX_SHADER_PENDING: i32 = 0

/** A shader whose pipeline the runner built. */
export const GFX_SHADER_BUILT: i32 = 1

/** A shader whose WGSL did not compile: a frame that draws it is not ready. */
export const GFX_SHADER_DEAD: i32 = 2

/** What `gfxShaderError` answers for an id below 0, past the last, or never declared. */
export const GFX_SHADER_UNDECLARED: string = "no such shader"

/** What `gfxComputeError` answers for an id below 0, past the last, or never declared. */
export const GFX_COMPUTE_UNDECLARED: string = "no such compute shader"

/** The ints of one shader's entry in `GFX_PASS_SHADERS`. */
export const GFX_SHADER_INTS: i32 = 19

/** The int of a shader's entry that holds its cull mode, 0 for none. */
export const GFX_SHADER_CULL_AT: i32 = 6

/**
 * The int of a shader's entry that holds the first byte of its vertex
 * entry's name in `GFX_PASS_SHADER_BYTES`; the past-last byte follows it,
 * then the same two for the fragment entry. A pair of zeros is the name
 * `vs` or `fs`, which a shader that names neither has without storing it. A
 * past-last byte of -1 is a shader with no fragment entry, which draws depth
 * only.
 */
export const GFX_SHADER_ENTRIES_AT: i32 = 7

/**
 * The int of a shader's entry that holds the bytes from one vertex to the
 * next, 0 for a shader that reads no vertex buffer; the bytes from one
 * instance to the next follow it, then the number of its attributes, whose
 * rows `nish/gfx/mesh` keeps.
 */
export const GFX_SHADER_LAYOUT_AT: i32 = 11

/** The int of a shader's entry that holds the format of the depth it reads, 0 for none. */
export const GFX_SHADER_DEPTH_AT: i32 = 5

/**
 * The int of a shader's entry that holds its depth compare, a
 * `GFX_COMPARE_*` value; then come whether it writes depth, 1 or 0, its
 * constant depth bias, and the `f32` bits of its slope-scaled one. A shader
 * with no depth format has the values that neither test nor write.
 */
export const GFX_SHADER_COMPARE_AT: i32 = 14

/**
 * The int of a shader's entry that holds the samples of the targets it draws
 * into, 1 or 4. A shader of `GFX_FORMAT_WINDOW` has the window's instead.
 */
export const GFX_SHADER_SAMPLES_AT: i32 = 18

/** The ints of one compute shader's entry in `GFX_PASS_COMPUTES`. */
export const GFX_COMPUTE_INTS: i32 = 4

/** The floats of one target's entry in `GFX_PASS_TARGETS`. */
export const GFX_TARGET_FLOATS: i32 = 7

/** `GFX_PASS_STATE`'s slot of the frame's command count. */
export const GFX_PASS_COMMANDS_AT: i32 = 0

/** `GFX_PASS_STATE`'s slot of the frame's draw count. */
export const GFX_PASS_DRAWS_AT: i32 = 1

/** `GFX_PASS_STATE`'s slot of the target the frame presents. */
export const GFX_PASS_PRESENT_AT: i32 = 2

/** `GFX_PASS_STATE`'s slot of 1 while the frame is ready, 0 once it is not. */
export const GFX_PASS_READY_AT: i32 = 3

/** `GFX_PASS_STATE`'s slot of the command where the post hook's begin. */
export const GFX_PASS_SPLIT_AT: i32 = 11

/** `GFX_PASS_STATE`'s slot of 1 when the scene hook recorded a pass into the scene. */
export const GFX_PASS_SCENE_DRAWN_AT: i32 = 12

/** `GFX_PASS_STATE`'s slot of the number of targets declared. */
export const GFX_PASS_TARGETS_AT: i32 = 13

/** `GFX_PASS_STATE`'s slot of the number of shaders declared. */
export const GFX_PASS_SHADERS_AT: i32 = 14

const GFX_PASS_WIDTH_AT: i32 = 4
const GFX_PASS_HEIGHT_AT: i32 = 5
const GFX_PASS_SCENE_WIDTH_AT: i32 = 6
const GFX_PASS_SCENE_HEIGHT_AT: i32 = 7
const GFX_PASS_SCALE_AT: i32 = 8
const GFX_PASS_SCENE_FORMAT_AT: i32 = 9
const GFX_PASS_TARGET_AT: i32 = 10
/** `GFX_PASS_STATE`'s slot of the bytes of `GFX_PASS_SHADER_BYTES` claimed. */
export const GFX_PASS_BYTES_AT: i32 = 15

/** `GFX_PASS_STATE`'s slot of the bind groups the runner rebuilt this frame. */
export const GFX_PASS_GROUPS_BUILT_AT: i32 = 16

/** `GFX_PASS_STATE`'s slot of the number of compute shaders declared. */
export const GFX_PASS_COMPUTES_AT: i32 = 17

/** `GFX_PASS_STATE`'s slot of the number of storage buffers declared. */
export const GFX_PASS_STORAGES_AT: i32 = 18

/** `GFX_PASS_STATE`'s slot of whether the frame has recorded a `gfxPass`, after which a dispatch is refused. */
const GFX_PASS_PASSED_AT: i32 = 19

/** `GFX_PASS_STATE`'s slot of the floats the frame's storage writes have staged. */
const GFX_PASS_WRITE_FLOATS_AT: i32 = 20

/** `GFX_PASS_STATE`'s slot of the storage writes the frame has recorded: a write is taken only while every command is one. */
const GFX_PASS_WRITES_AT: i32 = 21

/**
 * `GFX_PASS_STATE`'s slots for `nish/gfx/mesh`: the meshes declared, the
 * words their vertices and their indices take, and the floats
 * of the instance buffer the frame's draws read. They are here rather than
 * beside the mesh tables so that the reset before a game's `setup` and the
 * start of a frame clear them, whether or not the game links that module.
 */
export const GFX_PASS_MESHES_AT: i32 = 22
/** The slot of `GFX_PASS_STATE` that counts the floats the meshes hold. */
export const GFX_PASS_MESH_VERTEX_WORDS_AT: i32 = 23
/** The slot of `GFX_PASS_STATE` that counts the index words the meshes hold, two indices a word. */
export const GFX_PASS_MESH_INDEX_WORDS_AT: i32 = 24
/** The slot of `GFX_PASS_STATE` that holds how many instance floats the frame's draws read. */
export const GFX_PASS_MESH_INSTANCE_FLOATS_AT: i32 = 25

/** `GFX_PASS_STATE`'s slot of the format of the window's depth, 0 for none. */
export const GFX_PASS_WINDOW_DEPTH_AT: i32 = 26

/** `GFX_PASS_STATE`'s slot of 1 once the frame has recorded a pass into the window. */
export const GFX_PASS_WINDOW_DRAWN_AT: i32 = 27

/** `GFX_PASS_STATE`'s slot of the window's width in pixels, 0 before the runner told it. */
export const GFX_PASS_WINDOW_WIDTH_AT: i32 = 28

/** `GFX_PASS_STATE`'s slot of the window's height in pixels, 0 before the runner told it. */
export const GFX_PASS_WINDOW_HEIGHT_AT: i32 = 29

/** `GFX_PASS_STATE`'s slot of 1 once the frame has drawn into the scene, sampled it, or presented a target, which a window frame may not. */
const GFX_PASS_SCENE_USED_AT: i32 = 30

/** `GFX_PASS_STATE`'s slot of how many images `nish/gfx/image` made. */
export const GFX_PASS_IMAGES_AT: i32 = 31
/** `GFX_PASS_STATE`'s slot of the bytes those images hold. */
export const GFX_PASS_IMAGE_BYTES_AT: i32 = 32

/**
 * `GFX_PASS_STATE`'s slots for `nish/gfx/skin`: the skeletons declared, the
 * joints they hold together, and how many joints of `GFX_SKIN_JOINTS` have been
 * posed since the block was last sent. They are here for the same reason the
 * meshes' are.
 */
export const GFX_PASS_SKELETONS_AT: i32 = 33
/** The slot of `GFX_PASS_STATE` that counts the joints the skeletons hold. */
export const GFX_PASS_SKELETON_JOINTS_AT: i32 = 34
/**
 * The slot of `GFX_PASS_STATE` that holds one past the highest joint posed since
 * the block was last sent. The runner sets it back to 0 once it has sent them,
 * and no frame does, so the poses of a frame that is not drawn are not lost.
 */
export const GFX_PASS_SKIN_JOINTS_AT: i32 = 35

/**
 * The recorder's state: the frame's command and draw counts, the target it
 * presents, whether it is ready, the open pass's size, the scene's size,
 * scale and format, the open pass's target, where the post hook's commands
 * begin, whether the scene hook drew into the scene.
 *
 * Then how many targets, shaders and WGSL bytes were declared, the bind
 * groups the runner rebuilt this frame, how many compute shaders and storages
 * were declared, whether the frame has recorded a `gfxPass`, the floats and
 * the commands of the frame's storage writes, what `nish/gfx/mesh` counts,
 * and the window's depth format, whether the frame drew into it, its size,
 * whether the frame used the scene, how many images `nish/gfx/image` made
 * and their bytes, and what `nish/gfx/skin` counts. The `GFX_PASS_*_AT`
 * constants name the slots a runner reads.
 */
export const GFX_PASS_STATE = new Float64Array(36)

/**
 * The declared targets, `GFX_TARGET_FLOATS` floats each: the width and
 * height the runner makes it at, the divisor of the scene's size (0 for a
 * fixed size), its format, `GFX_FORMAT_NONE` for no colour, its depth
 * attachment's format, 0 for none, 1 when a draw may sample that depth, and
 * its samples, 1 or 4.
 */
export const GFX_PASS_TARGETS = new Float64Array(8 * 7)

/**
 * The declared shaders, `GFX_SHADER_INTS` ints each: the first and the
 * past-last byte of its WGSL in `GFX_PASS_SHADER_BYTES`, the format it
 * writes, its state, `GFX_SHADER_PENDING`, `GFX_SHADER_BUILT` or
 * `GFX_SHADER_DEAD`, its blend, `GFX_BLEND_NONE`, `GFX_BLEND_ALPHA` or
 * `GFX_BLEND_ADD`, its depth format (`GFX_SHADER_DEPTH_AT`), then what
 * `nish/gfx/mesh` declares: `GFX_SHADER_CULL_AT`, `GFX_SHADER_ENTRIES_AT`,
 * `GFX_SHADER_LAYOUT_AT`, `GFX_SHADER_COMPARE_AT` and `GFX_SHADER_SAMPLES_AT`.
 * Shaders of one source name the same bytes.
 */
export const GFX_PASS_SHADERS = new Int32Array(32 * 19)

/**
 * The declared compute shaders, `GFX_COMPUTE_INTS` ints each: the first
 * byte of its WGSL in `GFX_PASS_SHADER_BYTES`, the first byte of its entry
 * point's name (which follows the WGSL), the past-last byte of that name,
 * and its state, `GFX_SHADER_PENDING`, `GFX_SHADER_BUILT` or
 * `GFX_SHADER_DEAD`.
 */
export const GFX_PASS_COMPUTES = new Int32Array(8 * 4)

/** The declared storage buffers' sizes in bytes, each a multiple of 4. */
export const GFX_PASS_STORAGES = new Float64Array(8)

/** The declared shaders' and compute shaders' WGSL, one byte an int, one after another. */
export const GFX_PASS_SHADER_BYTES = new Int32Array(65536)

/** Each shader's compile error, `GFX_SHADER_ERROR_BYTES` bytes each, one byte an int, ended by a 0. */
export const GFX_PASS_SHADER_ERRORS = new Int32Array(32 * 256)

/** Each compute shader's compile error, `GFX_SHADER_ERROR_BYTES` bytes each, one byte an int, ended by a 0. */
export const GFX_PASS_COMPUTE_ERRORS = new Int32Array(8 * 256)

/**
 * The frame's commands, `GFX_COMMAND_FLOATS` floats each: a pass is
 * `GFX_OP_PASS`, its target, its load, its colour's red, green, blue and
 * alpha, then the depth it clears to; a draw is `GFX_OP_DRAW`, its shader, its vertex count, its
 * uniform slot, the targets bound at 1, 2 and 3 (-1 for none), its
 * instances, the storage bound at 6 (-1 for none), its first instance,
 * the target whose depth is bound at 8 (-1 for none), and the images bound
 * at 10 to 13 packed in one number, `gfxPassBindImage`'s; a mesh draw is
 * `GFX_OP_MESH` and the same, with its mesh for the vertex count; a dispatch is
 * `GFX_OP_DISPATCH`, its compute shader, its workgroups along x, y and z,
 * and its uniform slot; a storage write is `GFX_OP_WRITE`, its storage,
 * its byte offset, its first float in `GFX_PASS_WRITES` and its count.
 */
export const GFX_PASS_COMMANDS = new Float64Array(2048 * 12)

/**
 * The frame's uniform blocks, `GFX_PASS_SLOT_FLOATS` floats a slot: one
 * slot a draw or dispatch, in order. A command's block is the first
 * `GFX_PASS_UNIFORM_FLOATS` of its slot.
 */
export const GFX_PASS_UNIFORMS = new Float32Array(512 * 64)

/** The block the next draw takes, as `gfxUniform` fills it. */
const GFX_PASS_PENDING = new Float32Array(32)

/**
 * The floats the frame's storage writes carry, one write after another:
 * `gfxStorageWrite` copies its floats here, so the caller's array is its
 * own again when the call returns, and the runner writes each range to
 * its storage.
 */
export const GFX_PASS_WRITES = new Float32Array(65536)

/**
 * The targets the next draw samples at bindings 1, 2 and 3, the storage it
 * reads at 6, then the target whose depth it reads at 8, -1 for none, then
 * the images it reads at 10 to 13 packed by `gfxPassBindImage`, 0 for none.
 */
const GFX_PASS_BINDS = new Int32Array(6)

/**
 * For nish/gfx/mesh: marks the frame not ready, for a refused record.
 *
 * @returns false, for the refusing function to answer
 */
export const gfxPassRefuse = (): boolean => {
  GFX_PASS_STATE[GFX_PASS_READY_AT] = 0.0
  return false
}

/** Whether `format` is one the scene may have. */
const gfxPassSceneFormatKnown = (format: i32): boolean =>
  format === GFX_FORMAT_RGBA8 || format === GFX_FORMAT_RGBA8_SRGB

/** Whether `format` is one a target or shader may have, after `GFX_FORMAT_SCENE` is resolved. */
const gfxPassFormatKnown = (format: i32): boolean =>
  gfxPassSceneFormatKnown(format) || format === GFX_FORMAT_RGBA16F

/** `format`, with `GFX_FORMAT_SCENE` read as the scene's, or -1 for one no target may have. */
const gfxPassResolve = (format: i32): i32 => {
  const resolved: i32 = format === GFX_FORMAT_SCENE ? toI32(GFX_PASS_STATE[GFX_PASS_SCENE_FORMAT_AT]) : format
  return gfxPassFormatKnown(resolved) ? resolved : toI32(-1)
}

/** The format a shader names to draw into `target`, a declared target, the scene or the window, or -1. */
const gfxPassTargetFormat = (target: i32): i32 => {
  if (target === GFX_TARGET_WINDOW) {
    return GFX_FORMAT_WINDOW
  }
  if (target === GFX_TARGET_SCENE) {
    return gfxPassResolve(GFX_FORMAT_SCENE)
  }
  if (!gfxPassTargetDeclared(target)) {
    return -1
  }
  const at: i32 = target * GFX_TARGET_FLOATS + 3
  return at < toI32(GFX_PASS_TARGETS.length) ? toI32(GFX_PASS_TARGETS[at]) : toI32(-1)
}

/** Whether `format` is one a depth attachment may have. */
const depthKnown = (format: i32): boolean => format === GFX_FORMAT_DEPTH24 || format === GFX_FORMAT_DEPTH32F

/** The format of `target`'s depth attachment, or 0 for none; the scene has none, and the window what `App.windowDepth` says. */
const targetDepthFormat = (target: i32): i32 => {
  if (target === GFX_TARGET_WINDOW) {
    return toI32(GFX_PASS_STATE[GFX_PASS_WINDOW_DEPTH_AT])
  }
  if (!gfxPassTargetDeclared(target)) {
    return 0
  }
  const at: i32 = target * GFX_TARGET_FLOATS + 4
  return at < toI32(GFX_PASS_TARGETS.length) ? toI32(GFX_PASS_TARGETS[at]) : 0
}

/** Whether `target` is one a draw may sample the depth of. */
const targetSampled = (target: i32): boolean => {
  if (target < 0 || target >= GFX_MAX_TARGETS || !gfxPassTargetDeclared(target)) {
    return false
  }
  const at: i32 = target * GFX_TARGET_FLOATS + 5
  return at < toI32(GFX_PASS_TARGETS.length) && GFX_PASS_TARGETS[at] === 1.0
}

/** The samples of `target`, 1 for the scene, or 0 for the window, whose shaders have the window's whatever it is. */
const targetSamples = (target: i32): i32 => {
  if (target === GFX_TARGET_WINDOW) {
    return 0
  }
  if (target < 0 || target >= GFX_MAX_TARGETS) {
    return 1
  }
  const at: i32 = target * GFX_TARGET_FLOATS + 6
  return gfxPassTargetDeclared(target) && at >= 0 && at < toI32(GFX_PASS_TARGETS.length)
    ? toI32(GFX_PASS_TARGETS[at])
    : 1
}

/**
 * Whether the frame may use what a window frame has none of: the scene, or a
 * target it presents. A frame that has drawn into the window is not ready
 * for it, and one that uses it first is not when it draws into the window.
 */
const useScene = (): boolean => {
  GFX_PASS_STATE[GFX_PASS_SCENE_USED_AT] = 1.0
  return GFX_PASS_STATE[GFX_PASS_WINDOW_DRAWN_AT] === 0.0 || gfxPassRefuse()
}

/** Whether `target` is a target the game declared. */
const gfxPassTargetDeclared = (target: i32): boolean =>
  target >= 0 && target < GFX_MAX_TARGETS && toF64(target) < GFX_PASS_STATE[GFX_PASS_TARGETS_AT]

/** Whether `target` is a declared target or the scene. */
const gfxPassTargetKnown = (target: i32): boolean =>
  target === GFX_TARGET_SCENE || gfxPassTargetDeclared(target)

/** Whether `target` is a declared target with colour, or the scene: what a draw samples and the window shows. */
const targetColored = (target: i32): boolean =>
  gfxPassTargetKnown(target) && gfxPassTargetFormat(target) !== GFX_FORMAT_NONE

/** Declares a target of `format` at `width` by `height`, with `divisor` 0 for a fixed one, a depth attachment of `depth`, 0 for none, that a draw may read when `sampled`, and `samples` a pixel. */
const declareTarget = (
  width: i32,
  height: i32,
  divisor: i32,
  format: i32,
  depth: i32,
  sampled: boolean,
  samples: i32
): i32 => {
  const resolved: i32 = format === GFX_FORMAT_NONE && depth !== 0 ? format : gfxPassResolve(format)
  const n: f64 = GFX_PASS_STATE[GFX_PASS_TARGETS_AT]
  if (resolved < 0 || !(n >= 0.0) || n >= toF64(GFX_MAX_TARGETS)) {
    return -1
  }
  const id: i32 = toI32(n)
  if (id < 0 || id >= GFX_MAX_TARGETS) {
    return -1
  }
  const at: i32 = id * GFX_TARGET_FLOATS
  if (at < 0 || at + 6 >= toI32(GFX_PASS_TARGETS.length)) {
    return -1
  }
  GFX_PASS_TARGETS[at] = toF64(width)
  GFX_PASS_TARGETS[at + 1] = toF64(height)
  GFX_PASS_TARGETS[at + 2] = toF64(divisor)
  GFX_PASS_TARGETS[at + 3] = toF64(resolved)
  GFX_PASS_TARGETS[at + 4] = toF64(depth)
  GFX_PASS_TARGETS[at + 5] = sampled ? 1.0 : 0.0
  GFX_PASS_TARGETS[at + 6] = toF64(samples)
  GFX_PASS_STATE[GFX_PASS_TARGETS_AT] = n + 1.0
  if (divisor > 0) {
    gfxPassSizeTarget(id)
  }
  return id
}

/** Sets a scaled target's size from the scene's: its sides divided by its divisor, rounded up, at least 1. */
const gfxPassSizeTarget = (id: i32): void => {
  if (id < 0 || id >= GFX_MAX_TARGETS) {
    return
  }
  const at: i32 = id * GFX_TARGET_FLOATS
  if (at < 0 || at + 3 >= toI32(GFX_PASS_TARGETS.length)) {
    return
  }
  const divisor: f64 = GFX_PASS_TARGETS[at + 2]
  if (!(divisor >= 1.0)) {
    return
  }
  const w: f64 = Math.ceil(GFX_PASS_STATE[GFX_PASS_SCENE_WIDTH_AT] / divisor)
  const h: f64 = Math.ceil(GFX_PASS_STATE[GFX_PASS_SCENE_HEIGHT_AT] / divisor)
  const side: f64 = toF64(GFX_MAX_TARGET_SIDE)
  GFX_PASS_TARGETS[at] = Math.min(Math.max(w, 1.0), side)
  GFX_PASS_TARGETS[at + 1] = Math.min(Math.max(h, 1.0), side)
}

/**
 * Declares a target of a fixed size, which passes draw into and draws
 * sample. Call it from `App.setup`.
 *
 * @param width the target's width in pixels, 1 to `GFX_MAX_TARGET_SIDE`
 * @param height the target's height in pixels, 1 to `GFX_MAX_TARGET_SIDE`
 * @param format `GFX_FORMAT_SCENE`, `GFX_FORMAT_RGBA8`, `GFX_FORMAT_RGBA8_SRGB` or `GFX_FORMAT_RGBA16F`
 * @returns the target's id, or -1 for a size out of range, an unknown
 * format, or a game that already has `GFX_MAX_TARGETS`
 */
export const gfxTarget = (width: i32, height: i32, format: i32): i32 => {
  if (width < 1 || height < 1 || width > GFX_MAX_TARGET_SIDE || height > GFX_MAX_TARGET_SIDE) {
    return -1
  }
  return declareTarget(width, height, 0, format, 0, false, 1)
}

/**
 * Declares a target as `gfxTarget` does, with a depth attachment of its
 * size beside its colour. A pass that clears it (`GFX_LOAD_CLEAR`) clears
 * its depth to 1, the farthest; one that keeps it keeps its depth. A draw
 * samples only its colour.
 *
 * @param width the target's width in pixels, 1 to `GFX_MAX_TARGET_SIDE`
 * @param height the target's height in pixels, 1 to `GFX_MAX_TARGET_SIDE`
 * @param format `GFX_FORMAT_SCENE`, `GFX_FORMAT_RGBA8`, `GFX_FORMAT_RGBA8_SRGB` or `GFX_FORMAT_RGBA16F`
 * @returns the target's id, or -1 for a size out of range, an unknown
 * format, or a game that already has `GFX_MAX_TARGETS`
 */
export const gfxTargetDepth = (width: i32, height: i32, format: i32): i32 => {
  if (width < 1 || height < 1 || width > GFX_MAX_TARGET_SIDE || height > GFX_MAX_TARGET_SIDE) {
    return -1
  }
  return format === GFX_FORMAT_NONE
    ? toI32(-1)
    : declareTarget(width, height, 0, format, GFX_FORMAT_DEPTH24, false, 1)
}

/**
 * Declares a target that follows the scene's size: each side the scene's
 * divided by `divisor`, rounded up and at least 1. The runner makes it
 * again, empty, when a resize of the window changes that size. Call it from
 * `App.setup`.
 *
 * @param divisor what each side of the scene is divided by, 1 to `GFX_MAX_TARGET_SIDE`
 * @param format `GFX_FORMAT_SCENE`, `GFX_FORMAT_RGBA8`, `GFX_FORMAT_RGBA8_SRGB` or `GFX_FORMAT_RGBA16F`
 * @returns the target's id, or -1 for a divisor out of range, an unknown
 * format, or a game that already has `GFX_MAX_TARGETS`
 */
export const gfxTargetScaled = (divisor: i32, format: i32): i32 => {
  if (divisor < 1 || divisor > GFX_MAX_TARGET_SIDE) {
    return -1
  }
  return declareTarget(1, 1, divisor, format, 0, false, 1)
}

/**
 * Declares a target as `gfxTargetScaled` does, with a depth attachment as
 * `gfxTargetDepth`'s, made again with its colour when a resize changes the
 * size.
 *
 * @param divisor what each side of the scene is divided by, 1 to `GFX_MAX_TARGET_SIDE`
 * @param format `GFX_FORMAT_SCENE`, `GFX_FORMAT_RGBA8`, `GFX_FORMAT_RGBA8_SRGB` or `GFX_FORMAT_RGBA16F`
 * @returns the target's id, or -1 for a divisor out of range, an unknown
 * format, or a game that already has `GFX_MAX_TARGETS`
 */
export const gfxTargetScaledDepth = (divisor: i32, format: i32): i32 => {
  if (divisor < 1 || divisor > GFX_MAX_TARGET_SIDE) {
    return -1
  }
  return format === GFX_FORMAT_NONE
    ? toI32(-1)
    : declareTarget(1, 1, divisor, format, GFX_FORMAT_DEPTH24, false, 1)
}

/**
 * What `gfxTargetWith` declares a target from. It starts as a target of the
 * scene's size and format with no depth, so a game sets only what it changes.
 * Make it in `App.setup`: it is an ordinary object, which is read and not
 * kept.
 */
export class GfxTargetDesc {
  /** The width in pixels of a target of a fixed size, 1 to `GFX_MAX_TARGET_SIDE`; 0 for one that follows the scene's. */
  width: i32
  /** The height in pixels of a target of a fixed size, 1 to `GFX_MAX_TARGET_SIDE`; 0 for one that follows the scene's. */
  height: i32
  /** What each side of the scene is divided by, 1 to `GFX_MAX_TARGET_SIDE`, for a target with no width and no height. */
  divisor: i32
  /** The colour's format, as `gfxTarget` takes it, or `GFX_FORMAT_NONE` for a target with depth alone. */
  format: i32
  /** The depth's format, `GFX_FORMAT_DEPTH24` or `GFX_FORMAT_DEPTH32F`, or 0 for a target with no depth. */
  depthFormat: i32
  /** Whether a draw may read the depth with `gfxBindDepth`, which a target of one sample alone allows. */
  sampled: boolean
  /**
   * The samples of a pixel, 1 or 4. With 4 each pass resolves them into the
   * colour a draw samples, and only a shader whose `GfxShaderDesc.samples` is
   * 4 draws into the target.
   */
  samples: i32

  /** Describes a target of the scene's size and format, with no depth and one sample. */
  constructor() {
    this.width = 0
    this.height = 0
    this.divisor = 1
    this.format = GFX_FORMAT_SCENE
    this.depthFormat = 0
    this.sampled = false
    this.samples = 1
  }
}

/**
 * Declares the target `desc` describes: of a fixed size when it has a width
 * and a height, which `divisor` is then not read for, else following the
 * scene's size as `gfxTargetScaled` does. A target with no colour takes only
 * draws of shaders with no fragment entry, and neither `gfxBind` nor
 * `gfxPassPresent` takes it; `gfxBindDepth` takes one that is `sampled`. Call
 * it from `App.setup`.
 *
 * @param desc the description
 * @returns the target's id, or -1 for a size or divisor out of range, a
 * width with no height or a height with no width, an unknown format or depth
 * format, neither colour nor depth, samples that are not 1 or 4, a `sampled`
 * one with no depth or with 4 samples, or a game that already has
 * `GFX_MAX_TARGETS`
 */
export const gfxTargetWith = (desc: GfxTargetDesc): i32 => {
  const depth: i32 = desc.depthFormat
  if (depth !== 0 && !depthKnown(depth)) {
    return -1
  }
  if (!gfxPassSamplesKnown(desc.samples) || (desc.sampled && (depth === 0 || desc.samples !== 1))) {
    return -1
  }
  const side: i32 = GFX_MAX_TARGET_SIDE
  const scaled: boolean = desc.width === 0 && desc.height === 0
  if (
    scaled
      ? desc.divisor < 1 || desc.divisor > side
      : desc.width < 1 || desc.height < 1 || desc.width > side || desc.height > side
  ) {
    return -1
  }
  return scaled
    ? declareTarget(1, 1, desc.divisor, desc.format, depth, desc.sampled, desc.samples)
    : declareTarget(desc.width, desc.height, 0, desc.format, depth, desc.sampled, desc.samples)
}

/**
 * Declares a shader: WGSL with a vertex entry `vs` and a fragment entry
 * `fs`, in the pass layout, writing `colorFormat`. Call it from
 * `App.setup`. The runner compiles it once `setup` returns; WGSL that
 * does not compile marks the shader dead rather than ending the game, and
 * `gfxShaderError` reads why. Its colour replaces the target's; see
 * `gfxShaderBlend` for one that blends.
 *
 * @param wgsl the shader's source
 * @param colorFormat the format of the targets it draws into: `GFX_FORMAT_SCENE`, `GFX_FORMAT_RGBA8`, `GFX_FORMAT_RGBA8_SRGB`, `GFX_FORMAT_RGBA16F` or `GFX_FORMAT_WINDOW`
 * @returns the shader's id, or -1 for an empty source, an unknown format,
 * a game that already has `GFX_MAX_SHADERS`, or WGSL past
 * `GFX_MAX_SHADER_BYTES` in all
 */
export const gfxShader = (wgsl: string, colorFormat: i32): i32 =>
  gfxShaderBlend(wgsl, colorFormat, GFX_BLEND_NONE)

/**
 * Declares a shader as `gfxShader` does, whose colour blends with the
 * target's by `blend`: `GFX_BLEND_ADD` adds both colour and alpha
 * (src one, dst one, add), so overlapping instances of a particle draw
 * brighten where they overlap, in any order.
 *
 * @param wgsl the shader's source
 * @param colorFormat the format of the targets it draws into: `GFX_FORMAT_SCENE`, `GFX_FORMAT_RGBA8`, `GFX_FORMAT_RGBA8_SRGB`, `GFX_FORMAT_RGBA16F` or `GFX_FORMAT_WINDOW`
 * @param blend `GFX_BLEND_NONE`, `GFX_BLEND_ALPHA` or `GFX_BLEND_ADD`
 * @returns the shader's id, or -1 for an unknown blend, an empty source, an
 * unknown format, a game that already has `GFX_MAX_SHADERS`, or WGSL past
 * `GFX_MAX_SHADER_BYTES` in all
 */
export const gfxShaderBlend = (wgsl: string, colorFormat: i32, blend: i32): i32 =>
  gfxShaderDepth(wgsl, colorFormat, blend, GFX_DEPTH_OFF)

/**
 * Declares a shader as `gfxShaderBlend` does, with a depth mode. A shader
 * of `GFX_DEPTH_TEST` or `GFX_DEPTH_TEST_WRITE` keeps a fragment only where
 * its depth (the z of `vs`'s position, 0 nearest to 1 farthest) is less
 * than the target's, and the second then writes it; such a shader draws
 * only into a target with a depth attachment (`gfxTargetDepth`). A shader
 * of `GFX_DEPTH_OFF` draws into any target of its format, and neither
 * tests nor writes a depth attachment the target has.
 *
 * @param wgsl the shader's source
 * @param colorFormat the format of the targets it draws into: `GFX_FORMAT_SCENE`, `GFX_FORMAT_RGBA8`, `GFX_FORMAT_RGBA8_SRGB`, `GFX_FORMAT_RGBA16F` or `GFX_FORMAT_WINDOW`
 * @param blend `GFX_BLEND_NONE`, `GFX_BLEND_ALPHA` or `GFX_BLEND_ADD`
 * @param depth `GFX_DEPTH_OFF`, `GFX_DEPTH_TEST` or `GFX_DEPTH_TEST_WRITE`
 * @returns the shader's id, or -1 for an unknown blend or depth mode, an
 * empty source, an unknown format, a game that already has
 * `GFX_MAX_SHADERS`, or WGSL past `GFX_MAX_SHADER_BYTES` in all
 */
export const gfxShaderDepth = (wgsl: string, colorFormat: i32, blend: i32, depth: i32): i32 => {
  if (colorFormat === GFX_FORMAT_NONE) {
    return -1
  }
  if (depth !== GFX_DEPTH_OFF && depth !== GFX_DEPTH_TEST && depth !== GFX_DEPTH_TEST_WRITE) {
    return -1
  }
  const id = gfxPassDeclareShader(wgsl, colorFormat, blend, depth === GFX_DEPTH_OFF ? 0 : GFX_FORMAT_DEPTH24)
  gfxPassShaderDepthState(id, GFX_COMPARE_LESS, depth === GFX_DEPTH_TEST_WRITE, 0, 0)
  return id
}

/**
 * For `nish/gfx/mesh` and this module: whether `compare` is a `GFX_COMPARE_*`
 * value.
 *
 * @param compare the number asked about
 * @returns whether one of the six has it
 */
export const gfxPassCompareKnown = (compare: i32): boolean =>
  // 6 is WGPUCompareFunction_NotEqual, which has no name here: neither back end
  // is asked for it.
  compare >= GFX_COMPARE_LESS && compare <= GFX_COMPARE_ALWAYS && compare !== 6

/**
 * For `nish/gfx/mesh` and this module: sets what declared shader `id` does
 * with the depth of its target. A shader with no depth format keeps the
 * values that neither test nor write, and so does one given a compare or a
 * slope that the native backend and a page both refuse to build.
 *
 * @param id the shader's id; a bad one does nothing
 * @param compare a `GFX_COMPARE_*` value; another does nothing
 * @param write whether a kept fragment's depth becomes the target's
 * @param bias the constant depth bias
 * @param slope the `f32` bits of the slope-scaled one; an infinity or a NaN does nothing
 */
export const gfxPassShaderDepthState = (
  id: i32,
  compare: i32,
  write: boolean,
  bias: i32,
  slope: i32
): void => {
  if (id < 0 || id >= GFX_MAX_SHADERS || !gfxPassCompareKnown(compare)) {
    return
  }
  // Every exponent bit set is an infinity or a NaN.
  if ((slope & 0x7f800000) === 0x7f800000) {
    return
  }
  const at: i32 = id * GFX_SHADER_INTS
  const to: i32 = at + GFX_SHADER_COMPARE_AT
  if (to + 3 >= toI32(GFX_PASS_SHADERS.length) || GFX_PASS_SHADERS[at + GFX_SHADER_DEPTH_AT] === 0) {
    return
  }
  GFX_PASS_SHADERS[to] = compare
  GFX_PASS_SHADERS[to + 1] = write ? toI32(1) : 0
  GFX_PASS_SHADERS[to + 2] = bias
  GFX_PASS_SHADERS[to + 3] = slope
}

/**
 * For `nish/gfx/mesh` and this module: whether a target or a shader may have
 * `samples` samples: 1 or 4, the two counts every WebGPU device takes.
 *
 * @param samples the count asked about
 * @returns whether it is one of the two
 */
export const gfxPassSamplesKnown = (samples: i32): boolean => samples === 1 || samples === 4

/**
 * For `nish/gfx/mesh`: sets the samples of the targets declared shader `id`
 * draws into, 1 until then.
 *
 * @param id the shader's id; a bad one does nothing
 * @param samples 1 or 4; another does nothing
 */
export const gfxPassShaderSamples = (id: i32, samples: i32): void => {
  if (id < 0 || id >= GFX_MAX_SHADERS || !gfxPassSamplesKnown(samples)) {
    return
  }
  const at: i32 = id * GFX_SHADER_INTS + GFX_SHADER_SAMPLES_AT
  if (at < toI32(GFX_PASS_SHADERS.length)) {
    GFX_PASS_SHADERS[at] = samples
  }
}

/**
 * For `nish/gfx/mesh` and this module: declares a shader of depth format
 * `depth`, 0 for none, that neither tests nor writes it until
 * `gfxPassShaderDepthState` says how.
 *
 * @param wgsl the source
 * @param colorFormat the format of the targets it draws into, `GFX_FORMAT_NONE` and `GFX_FORMAT_WINDOW` included
 * @param blend a `GFX_BLEND_*` value
 * @param depth `GFX_FORMAT_DEPTH24`, `GFX_FORMAT_DEPTH32F` or 0
 * @returns the shader's id, or -1 for what `gfxShaderDepth` refuses or an unknown depth format
 */
export const gfxPassDeclareShader = (wgsl: string, colorFormat: i32, blend: i32, depth: i32): i32 => {
  const format: i32 =
    colorFormat === GFX_FORMAT_NONE || colorFormat === GFX_FORMAT_WINDOW
      ? colorFormat
      : gfxPassResolve(colorFormat)
  const n: f64 = GFX_PASS_STATE[GFX_PASS_SHADERS_AT]
  if (blend !== GFX_BLEND_NONE && blend !== GFX_BLEND_ALPHA && blend !== GFX_BLEND_ADD) {
    return -1
  }
  if (depth !== 0 && !depthKnown(depth)) {
    return -1
  }
  if (format < 0 || !(n >= 0.0) || n >= toF64(GFX_MAX_SHADERS)) {
    return -1
  }
  const id: i32 = toI32(n)
  if (id < 0 || id >= GFX_MAX_SHADERS) {
    return -1
  }
  const at: i32 = id * GFX_SHADER_INTS
  if (at < 0 || at + 18 >= toI32(GFX_PASS_SHADERS.length)) {
    return -1
  }
  const shared = gfxPassSameSource(wgsl)
  let start: i32 = toI32(GFX_PASS_STATE[GFX_PASS_BYTES_AT])
  let to: i32 = -1
  if (shared >= 0 && shared < GFX_MAX_SHADERS) {
    const from: i32 = shared * GFX_SHADER_INTS
    if (from >= 0 && from + 1 < toI32(GFX_PASS_SHADERS.length)) {
      start = GFX_PASS_SHADERS[from]
      to = GFX_PASS_SHADERS[from + 1]
    }
  } else {
    to = gfxPassCopyBytes(wgsl)
  }
  if (to < 0) {
    return -1
  }
  if (shared < 0) {
    GFX_PASS_STATE[GFX_PASS_BYTES_AT] = toF64(to)
  }
  GFX_PASS_SHADERS[at] = start
  GFX_PASS_SHADERS[at + 1] = to
  GFX_PASS_SHADERS[at + 2] = format
  GFX_PASS_SHADERS[at + 3] = GFX_SHADER_PENDING
  GFX_PASS_SHADERS[at + 4] = blend
  GFX_PASS_SHADERS[at + 5] = depth
  GFX_PASS_SHADERS[at + 6] = 0
  GFX_PASS_SHADERS[at + 7] = 0
  GFX_PASS_SHADERS[at + 8] = 0
  GFX_PASS_SHADERS[at + 9] = 0
  GFX_PASS_SHADERS[at + 10] = 0
  GFX_PASS_SHADERS[at + 11] = 0
  GFX_PASS_SHADERS[at + 12] = 0
  GFX_PASS_SHADERS[at + 13] = 0
  GFX_PASS_SHADERS[at + 14] = GFX_COMPARE_ALWAYS
  GFX_PASS_SHADERS[at + 15] = 0
  GFX_PASS_SHADERS[at + 16] = 0
  GFX_PASS_SHADERS[at + 17] = 0
  GFX_PASS_SHADERS[at + 18] = 1
  const errorAt: i32 = id * GFX_SHADER_ERROR_BYTES
  if (errorAt >= 0 && errorAt < toI32(GFX_PASS_SHADER_ERRORS.length)) {
    GFX_PASS_SHADER_ERRORS[errorAt] = 0
  }
  GFX_PASS_STATE[GFX_PASS_SHADERS_AT] = n + 1.0
  return id
}

/** The declared shader whose WGSL is `wgsl`, or -1: the shaders of one source share its bytes. */
const gfxPassSameSource = (wgsl: string): i32 => {
  const length: i32 = toI32(wgsl.length)
  if (length > GFX_MAX_SHADER_BYTES) {
    return -1
  }
  for (let id: i32 = 0; id < GFX_MAX_SHADERS && toF64(id) < GFX_PASS_STATE[GFX_PASS_SHADERS_AT]; id++) {
    const at: i32 = id * GFX_SHADER_INTS
    if (at < 0 || at + 1 >= toI32(GFX_PASS_SHADERS.length)) {
      break
    }
    const start: i32 = GFX_PASS_SHADERS[at]
    if (start < 0 || start > GFX_MAX_SHADER_BYTES || GFX_PASS_SHADERS[at + 1] !== start + length) {
      continue
    }
    let from: i32 = start
    let same = true
    for (let i: i32 = 0; i < length; i++) {
      if (from >= GFX_MAX_SHADER_BYTES || GFX_PASS_SHADER_BYTES[from] !== toI32(wgsl.charCodeAt(i))) {
        same = false
        break
      }
      from++
    }
    if (same) {
      return id
    }
  }
  return -1
}

/**
 * For nish/gfx/mesh: copies `text`'s bytes into `GFX_PASS_SHADER_BYTES`
 * after those already declared, without claiming them.
 *
 * @param text the bytes to store
 * @returns the past-last byte, or -1 for empty text or text past `GFX_MAX_SHADER_BYTES` in all
 */
export const gfxPassCopyBytes = (text: string): i32 => {
  const used: f64 = GFX_PASS_STATE[GFX_PASS_BYTES_AT]
  const length: i32 = toI32(text.length)
  if (length < 1 || !(used >= 0.0)) {
    return -1
  }
  const start: i32 = toI32(used)
  if (start < 0 || start > GFX_MAX_SHADER_BYTES || length > GFX_MAX_SHADER_BYTES - start) {
    return -1
  }
  let to: i32 = start
  for (let i: i32 = 0; i < length; i++) {
    if (to < 0 || to >= GFX_MAX_SHADER_BYTES) {
      return -1
    }
    GFX_PASS_SHADER_BYTES[to] = toI32(text.charCodeAt(i))
    to++
  }
  return to
}

/**
 * Declares a storage buffer of `bytes`, zeroed, that compute shaders read
 * and write at `@binding(id)` and pass shaders read at binding 6 after a
 * `gfxStorageBind`. Call it from `App.setup`; the runner makes it once
 * `setup` returns, and it lives on the GPU only: nothing reads it back.
 *
 * @param bytes its size, 1 to `GFX_MAX_STORAGE_BYTES`, rounded up to a multiple of 4
 * @returns the storage's id, or -1 for a size out of range or a game that
 * already has `GFX_MAX_STORAGES`
 */
export const gfxStorage = (bytes: i32): i32 => {
  const n: f64 = GFX_PASS_STATE[GFX_PASS_STORAGES_AT]
  if (bytes < 1 || bytes > GFX_MAX_STORAGE_BYTES) {
    return -1
  }
  if (!(n >= 0.0) || n >= toF64(GFX_MAX_STORAGES)) {
    return -1
  }
  const id: i32 = toI32(n)
  if (id < 0 || id >= GFX_MAX_STORAGES || id >= toI32(GFX_PASS_STORAGES.length)) {
    return -1
  }
  GFX_PASS_STORAGES[id] = Math.ceil(toF64(bytes) / 4.0) * 4.0
  GFX_PASS_STATE[GFX_PASS_STORAGES_AT] = n + 1.0
  return id
}

/** Whether `storage` is a storage the game declared. */
const gfxPassStorageDeclared = (storage: i32): boolean =>
  storage >= 0 && storage < GFX_MAX_STORAGES && toF64(storage) < GFX_PASS_STATE[GFX_PASS_STORAGES_AT]

/**
 * Declares a compute shader: the `@compute` entry `entry` of `wgsl`, in the
 * compute layout (storage `i` at `@binding(i)`, the uniform block at
 * `GFX_COMPUTE_UNIFORM_BINDING`, group 0). Call it from `App.setup`. Two
 * entries of one module are two calls, two ids. The runner compiles it once
 * `setup` returns; WGSL that does not compile, or a game with no storage,
 * marks it dead rather than ending the game, and `gfxComputeError` reads
 * why.
 *
 * @param wgsl the module's source
 * @param entry the name of its `@compute` entry point
 * @returns the compute shader's id, or -1 for an empty source or entry, a
 * game that already has `GFX_MAX_COMPUTES`, or WGSL and entry names past
 * `GFX_MAX_SHADER_BYTES` in all, with every shader's
 */
export const gfxCompute = (wgsl: string, entry: string): i32 => {
  const n: f64 = GFX_PASS_STATE[GFX_PASS_COMPUTES_AT]
  if (!(n >= 0.0) || n >= toF64(GFX_MAX_COMPUTES)) {
    return -1
  }
  const id: i32 = toI32(n)
  if (id < 0 || id >= GFX_MAX_COMPUTES) {
    return -1
  }
  const at: i32 = id * GFX_COMPUTE_INTS
  if (at < 0 || at + 3 >= toI32(GFX_PASS_COMPUTES.length)) {
    return -1
  }
  const used: f64 = GFX_PASS_STATE[GFX_PASS_BYTES_AT]
  const start: i32 = toI32(used)
  const entryStart = gfxPassCopyBytes(wgsl)
  if (entryStart < 0) {
    return -1
  }
  GFX_PASS_STATE[GFX_PASS_BYTES_AT] = toF64(entryStart)
  const end = gfxPassCopyBytes(entry)
  if (end < 0) {
    GFX_PASS_STATE[GFX_PASS_BYTES_AT] = used
    return -1
  }
  GFX_PASS_COMPUTES[at] = start
  GFX_PASS_COMPUTES[at + 1] = entryStart
  GFX_PASS_COMPUTES[at + 2] = end
  GFX_PASS_COMPUTES[at + 3] = GFX_SHADER_PENDING
  const errorAt: i32 = id * GFX_SHADER_ERROR_BYTES
  if (errorAt >= 0 && errorAt < toI32(GFX_PASS_COMPUTE_ERRORS.length)) {
    GFX_PASS_COMPUTE_ERRORS[errorAt] = 0
  }
  GFX_PASS_STATE[GFX_PASS_COMPUTES_AT] = n + 1.0
  GFX_PASS_STATE[GFX_PASS_BYTES_AT] = toF64(end)
  return id
}

/** `compute`'s state, `GFX_SHADER_PENDING`, `GFX_SHADER_BUILT` or `GFX_SHADER_DEAD`, or -1 for no compute shader. */
const gfxPassComputeState = (compute: i32): i32 => {
  if (compute < 0 || compute >= GFX_MAX_COMPUTES || toF64(compute) >= GFX_PASS_STATE[GFX_PASS_COMPUTES_AT]) {
    return -1
  }
  const at: i32 = compute * GFX_COMPUTE_INTS + 3
  return at < toI32(GFX_PASS_COMPUTES.length) ? GFX_PASS_COMPUTES[at] : toI32(-1)
}

/**
 * Why `compute`'s WGSL did not build, once the runner has tried it, as
 * `gfxShaderError` reports a shader's: the first `GFX_SHADER_ERROR_BYTES`
 * bytes of the device's message. It allocates the string, so read it once,
 * not every frame.
 *
 * @param compute the compute shader's id
 * @returns the message, "" for one that built or is not built yet, or
 * `GFX_COMPUTE_UNDECLARED` for an id no `gfxCompute` answered
 */
export const gfxComputeError = (compute: i32): string => {
  const state = gfxPassComputeState(compute)
  if (state < 0 || compute < 0 || compute >= GFX_MAX_COMPUTES) {
    return GFX_COMPUTE_UNDECLARED
  }
  return state === GFX_SHADER_DEAD
    ? gfxPassErrorText(GFX_PASS_COMPUTE_ERRORS, compute * GFX_SHADER_ERROR_BYTES)
    : ""
}

/** The 0-ended message at `start` of `errors`, at most `GFX_SHADER_ERROR_BYTES` bytes. */
const gfxPassErrorText = (errors: Int32Array, start: i32): string => {
  const total: i32 = toI32(errors.length)
  let n: i32 = 0
  let at: i32 = start
  for (let i: i32 = 0; i < GFX_SHADER_ERROR_BYTES; i++) {
    if (at < 0 || at >= total) {
      break
    }
    if (errors[at] === 0) {
      break
    }
    n++
    at++
  }
  const bytes = new Array<u8>(n)
  at = start
  for (let i: i32 = 0; i < n && i < toI32(bytes.length); i++) {
    if (at < 0 || at >= total) {
      break
    }
    bytes[i] = toU8(errors[at])
    at++
  }
  return String.fromBytes(bytes, 0, toI32(bytes.length))
}

/**
 * Why `shader`'s WGSL did not compile, once the runner has tried it: the
 * first `GFX_SHADER_ERROR_BYTES` bytes of the device's message. It
 * allocates the string, so read it once, not every frame.
 *
 * @param shader the shader's id
 * @returns the message, "" for a shader that compiled or is not built
 * yet, or `GFX_SHADER_UNDECLARED` for an id no `gfxShader` answered
 */
export const gfxShaderError = (shader: i32): string => {
  if (shader < 0 || shader >= GFX_MAX_SHADERS || shader >= toI32(GFX_PASS_STATE[GFX_PASS_SHADERS_AT])) {
    return GFX_SHADER_UNDECLARED
  }
  if (gfxPassShaderState(shader) !== GFX_SHADER_DEAD) {
    return ""
  }
  return gfxPassErrorText(GFX_PASS_SHADER_ERRORS, shader * GFX_SHADER_ERROR_BYTES)
}

/** `shader`'s state, `GFX_SHADER_PENDING`, `GFX_SHADER_BUILT` or `GFX_SHADER_DEAD`, or -1 for no shader. */
const gfxPassShaderState = (shader: i32): i32 => {
  if (shader < 0 || shader >= GFX_MAX_SHADERS || toF64(shader) >= GFX_PASS_STATE[GFX_PASS_SHADERS_AT]) {
    return -1
  }
  const at: i32 = shader * GFX_SHADER_INTS + 3
  return at < toI32(GFX_PASS_SHADERS.length) ? GFX_PASS_SHADERS[at] : toI32(-1)
}

/** Appends a command of `op` and eleven operands, or answers false when the frame has `GFX_MAX_COMMANDS`. */
const gfxPassPut = (
  op: i32,
  a: f64,
  b: f64,
  c: f64,
  d: f64,
  e: f64,
  f: f64,
  g: f64,
  h: f64,
  i: f64,
  j: f64,
  k: f64
): boolean => {
  const n: f64 = GFX_PASS_STATE[GFX_PASS_COMMANDS_AT]
  if (!(n >= 0.0) || n >= toF64(GFX_MAX_COMMANDS)) {
    return false
  }
  const index: i32 = toI32(n)
  if (index < 0 || index >= GFX_MAX_COMMANDS) {
    return false
  }
  const at: i32 = index * GFX_COMMAND_FLOATS
  if (at < 0 || at + 11 >= toI32(GFX_PASS_COMMANDS.length)) {
    return false
  }
  GFX_PASS_COMMANDS[at] = toF64(op)
  GFX_PASS_COMMANDS[at + 1] = a
  GFX_PASS_COMMANDS[at + 2] = b
  GFX_PASS_COMMANDS[at + 3] = c
  GFX_PASS_COMMANDS[at + 4] = d
  GFX_PASS_COMMANDS[at + 5] = e
  GFX_PASS_COMMANDS[at + 6] = f
  GFX_PASS_COMMANDS[at + 7] = g
  GFX_PASS_COMMANDS[at + 8] = h
  GFX_PASS_COMMANDS[at + 9] = i
  GFX_PASS_COMMANDS[at + 10] = j
  GFX_PASS_COMMANDS[at + 11] = k
  GFX_PASS_STATE[GFX_PASS_COMMANDS_AT] = n + 1.0
  return true
}

/** The width of `target` this frame, the scene's, the window's or a declared target's, or 0. */
const gfxPassSide = (target: i32, height: boolean): f64 => {
  if (target === GFX_TARGET_SCENE) {
    return height ? GFX_PASS_STATE[GFX_PASS_SCENE_HEIGHT_AT] : GFX_PASS_STATE[GFX_PASS_SCENE_WIDTH_AT]
  }
  if (target === GFX_TARGET_WINDOW) {
    return height ? GFX_PASS_STATE[GFX_PASS_WINDOW_HEIGHT_AT] : GFX_PASS_STATE[GFX_PASS_WINDOW_WIDTH_AT]
  }
  if (target < 0 || target >= GFX_MAX_TARGETS || !gfxPassTargetDeclared(target)) {
    return 0.0
  }
  const at: i32 = target * GFX_TARGET_FLOATS
  if (at < 0 || at + 1 >= GFX_MAX_TARGETS * GFX_TARGET_FLOATS) {
    return 0.0
  }
  return height ? GFX_PASS_TARGETS[at + 1] : GFX_PASS_TARGETS[at]
}

/**
 * Opens a pass into `target`: the draws that follow, until the next
 * `gfxPass`, draw into it. Clears the bindings the next draw samples and
 * the storage it reads. After it, the frame takes no `gfxDispatch`. A
 * target with no colour ignores the clear colour.
 *
 * A frame's first pass into `GFX_TARGET_WINDOW` clears it, and a frame with
 * one shows neither the scene nor a target `gfxPassPresent` names.
 *
 * @param target a declared target, `GFX_TARGET_SCENE` or `GFX_TARGET_WINDOW`
 * @param load `GFX_LOAD_CLEAR` to clear the target first, or `GFX_LOAD_KEEP`
 * @param r the clear colour's red, 0 to 1
 * @param g the clear colour's green, 0 to 1
 * @param b the clear colour's blue, 0 to 1
 * @param a the clear colour's alpha, 0 to 1
 * @returns false, and the frame is not ready, for an unknown target or
 * load, a first pass into the window that keeps it, the window in a frame
 * that has drawn into or sampled the scene or presented a target, the scene
 * in one that has drawn into the window, or a frame with `GFX_MAX_COMMANDS`
 * already
 */
export const gfxPass = (target: i32, load: i32, r: f64, g: f64, b: f64, a: f64): boolean => {
  GFX_PASS_STATE[GFX_PASS_TARGET_AT] = -1.0
  GFX_PASS_STATE[GFX_PASS_WIDTH_AT] = 0.0
  GFX_PASS_STATE[GFX_PASS_HEIGHT_AT] = 0.0
  GFX_PASS_STATE[GFX_PASS_PASSED_AT] = 1.0
  gfxPassClearBinds()
  if (load !== GFX_LOAD_CLEAR && load !== GFX_LOAD_KEEP) {
    return gfxPassRefuse()
  }
  if (target === GFX_TARGET_WINDOW) {
    const drawn: boolean = GFX_PASS_STATE[GFX_PASS_WINDOW_DRAWN_AT] !== 0.0
    // The window's texture is another one each frame, with nothing in it to keep.
    if (GFX_PASS_STATE[GFX_PASS_SCENE_USED_AT] !== 0.0 || (!drawn && load === GFX_LOAD_KEEP)) {
      return gfxPassRefuse()
    }
  } else if (!gfxPassTargetKnown(target) || (target === GFX_TARGET_SCENE && !useScene())) {
    return gfxPassRefuse()
  }
  if (!gfxPassPut(GFX_OP_PASS, toF64(target), toF64(load), r, g, b, a, 1.0, 0.0, 0.0, 0.0, 0.0)) {
    return gfxPassRefuse()
  }
  if (target === GFX_TARGET_WINDOW) {
    GFX_PASS_STATE[GFX_PASS_WINDOW_DRAWN_AT] = 1.0
  }
  GFX_PASS_STATE[GFX_PASS_TARGET_AT] = toF64(target)
  GFX_PASS_STATE[GFX_PASS_WIDTH_AT] = gfxPassSide(target, false)
  GFX_PASS_STATE[GFX_PASS_HEIGHT_AT] = gfxPassSide(target, true)
  return true
}

/**
 * Sets the depth the pass just opened clears its target to, in place of 1.0.
 * Reversed depth clears to 0.0, its farthest. Call it after `gfxPass` and
 * before the pass's first draw.
 *
 * @param depth the depth, 0 to 1
 * @returns false, and the frame is not ready, for a depth out of range, no
 * pass open, a pass that has drawn, one that keeps its target
 * (`GFX_LOAD_KEEP`), or a target with no depth
 */
export const gfxPassDepth = (depth: f64): boolean => {
  const n: f64 = GFX_PASS_STATE[GFX_PASS_COMMANDS_AT]
  if (!(depth >= 0.0) || depth > 1.0 || !(n >= 1.0) || n > toF64(GFX_MAX_COMMANDS)) {
    return gfxPassRefuse()
  }
  const last: i32 = toI32(n)
  if (last < 1 || last > GFX_MAX_COMMANDS) {
    return gfxPassRefuse()
  }
  const at: i32 = (last - 1) * GFX_COMMAND_FLOATS
  if (at < 0 || at + 7 >= toI32(GFX_PASS_COMMANDS.length)) {
    return gfxPassRefuse()
  }
  if (GFX_PASS_COMMANDS[at] !== toF64(GFX_OP_PASS) || GFX_PASS_COMMANDS[at + 2] !== toF64(GFX_LOAD_CLEAR)) {
    return gfxPassRefuse()
  }
  if (targetDepthFormat(toI32(GFX_PASS_STATE[GFX_PASS_TARGET_AT])) === 0) {
    return gfxPassRefuse()
  }
  GFX_PASS_COMMANDS[at + 7] = depth
  return true
}

/** Unbinds bindings 1 to 3, the storage, the depth and the images. */
const gfxPassClearBinds = (): void => {
  for (let i: i32 = 0; i < 5 && i < toI32(GFX_PASS_BINDS.length); i++) {
    GFX_PASS_BINDS[i] = -1
  }
  if (toI32(GFX_PASS_BINDS.length) > 5) {
    GFX_PASS_BINDS[5] = 0
  }
}

/**
 * Names the target the next draws sample at `binding`, until the next
 * `gfxBind` of it or `gfxPass`.
 *
 * @param binding the shader's binding, 1, 2 or 3
 * @param target a declared target, `GFX_TARGET_SCENE`, or -1 for the placeholder
 * @returns false, and the frame is not ready, for a binding past 1 to 3 or
 * a target that is unknown or has no colour, or the scene in a frame that
 * has drawn into the window
 */
export const gfxBind = (binding: i32, target: i32): boolean => {
  if (binding < 1 || binding > 3 || (target !== -1 && !targetColored(target))) {
    return gfxPassRefuse()
  }
  if (target === GFX_TARGET_SCENE && !useScene()) {
    return false
  }
  const at: i32 = binding - 1
  if (at < toI32(GFX_PASS_BINDS.length)) {
    GFX_PASS_BINDS[at] = target
  }
  return true
}

/**
 * Names the target whose depth the next draws sample at binding 8
 * (`GFX_DEPTH_BINDING`, `texture_depth_2d`), until the next bind or
 * `gfxPass`. The sampler at binding 9 (`GFX_DEPTH_SAMPLER_BINDING`,
 * `sampler_comparison`) answers how much of the depth around a point the
 * reference is no farther than, so `textureSampleCompareLevel` of a map drawn
 * from a light is 1 in its light, 0 in shadow and between them at an edge. A
 * map of a size of its own that does not change is drawn in one frame and
 * bound in every later one.
 *
 * @param target a target declared with `GfxTargetDesc.sampled`, or -1 for the placeholder, a depth of 1 everywhere
 * @returns false, and the frame is not ready, for a target that is unknown or not `sampled`
 */
export const gfxBindDepth = (target: i32): boolean => {
  if (target !== -1 && !targetSampled(target)) {
    return gfxPassRefuse()
  }
  if (toI32(GFX_PASS_BINDS.length) > 4) {
    GFX_PASS_BINDS[4] = target
  }
  return true
}

/**
 * For nish/gfx/image: binds `image` at `slot` for the next draws. The four
 * bound images are one number, 7 bits a slot from the lowest: the image's
 * number plus 1, 0 for none.
 *
 * @param slot 0 to 3, bindings 10 to 13
 * @param image an image made, or -1 for the placeholder
 * @returns false, and the frame is not ready, for a slot past 0 to 3 or an unknown image
 */
export const gfxPassBindImage = (slot: i32, image: i32): boolean => {
  if (slot < 0 || slot > 3) {
    return gfxPassRefuse()
  }
  // 63 is the last image nish/gfx/image makes, so a number plus 1 fits its 7 bits.
  if (image < -1 || image > 63 || toF64(image) >= GFX_PASS_STATE[GFX_PASS_IMAGES_AT]) {
    return gfxPassRefuse()
  }
  const shift: i32 = slot * 7
  if (toI32(GFX_PASS_BINDS.length) > 5) {
    GFX_PASS_BINDS[5] = (GFX_PASS_BINDS[5] & ~(127 << shift)) | ((image + 1) << shift)
  }
  return true
}

/**
 * Names the storage the next draws read at binding 6 (`GFX_STORAGE_BINDING`,
 * `var<storage, read>`, in either stage), until the next bind or `gfxPass`.
 *
 * @param storage a declared storage, or -1 for the placeholder
 * @returns false, and the frame is not ready, for an unknown storage
 */
export const gfxStorageBind = (storage: i32): boolean => {
  if (storage !== -1 && !gfxPassStorageDeclared(storage)) {
    return gfxPassRefuse()
  }
  if (toI32(GFX_PASS_BINDS.length) > 3) {
    GFX_PASS_BINDS[3] = storage
  }
  return true
}

/**
 * Sets float `index` of the uniform block the next draw or dispatch takes, binding 4:
 * `array<vec4<f32>, 4>`, so float `i` is component `i % 4` of vector
 * `i / 4`; a compute shader reads it at `GFX_COMPUTE_UNIFORM_BINDING`. A
 * shader that reads floats 16 to 31 declares the block
 * `array<vec4<f32>, 8>`. The block keeps its floats from draw to draw
 * within a frame, and starts each frame at 0.
 *
 * @param index the float, 0 to 31
 * @param value its value
 * @returns false for an index past 0 to 31, which sets nothing
 */
export const gfxUniform = (index: i32, value: f64): boolean => {
  if (index < 0 || index >= GFX_PASS_UNIFORM_FLOATS || index >= toI32(GFX_PASS_PENDING.length)) {
    return false
  }
  GFX_PASS_PENDING[index] = toF32(value)
  return true
}

/**
 * Draws `vertexCount` vertices of `shader` into the open pass, sampling
 * the bound targets and reading the uniform block as it is now.
 *
 * @param shader a declared shader whose format is the pass's target's
 * @param vertexCount the vertices, 1 to `GFX_MAX_PASS_VERTICES`
 * @returns false, and the frame is not ready, for no open pass, an
 * unknown or dead shader, a shader with a vertex stride, which only
 * `gfxDrawMesh` draws, a format or a sample count other than the target's,
 * a bound target or bound depth that is the pass's own, a count out of range, or a frame with
 * `GFX_MAX_DRAWS` draws and dispatches or `GFX_MAX_COMMANDS` commands already
 */
export const gfxDraw = (shader: i32, vertexCount: i32): boolean =>
  gfxPassDraw(GFX_OP_DRAW, shader, vertexCount, 1, 0)

/**
 * Draws `vertexCount` vertices of `shader` `instances` times into the open
 * pass, as `gfxDraw` does: the shader tells the instances apart by
 * `@builtin(instance_index)`, typically to read its own element of the
 * storage `gfxStorageBind` named, with no vertex buffer. A count may change
 * from frame to frame.
 *
 * @param shader a declared shader whose format is the pass's target's
 * @param vertexCount the vertices of each instance, 1 to `GFX_MAX_PASS_VERTICES`
 * @param instances the instances, 1 to `GFX_MAX_INSTANCES`
 * @returns false, and the frame is not ready, for `instances` out of range
 * and for each refusal of `gfxDraw`
 */
export const gfxDrawInstanced = (shader: i32, vertexCount: i32, instances: i32): boolean => {
  if (instances < 1 || instances > GFX_MAX_INSTANCES) {
    return gfxPassRefuse()
  }
  return gfxPassDraw(GFX_OP_DRAW, shader, vertexCount, instances, 0)
}

/** The next free uniform slot, taken by a draw or a dispatch, or -1 for a frame with `GFX_MAX_DRAWS`. */
const gfxPassNextSlot = (): i32 => {
  const draws: f64 = GFX_PASS_STATE[GFX_PASS_DRAWS_AT]
  if (!(draws >= 0.0) || draws >= toF64(GFX_MAX_DRAWS)) {
    return -1
  }
  const slot: i32 = toI32(draws)
  return slot >= 0 && slot < GFX_MAX_DRAWS ? slot : toI32(-1)
}

/** Copies the pending uniform block into `slot` and claims it. */
const gfxPassTakeSlot = (slot: i32): void => {
  if (slot < 0 || slot >= GFX_MAX_DRAWS) {
    return
  }
  const base: i32 = slot * GFX_PASS_SLOT_FLOATS
  for (let i: i32 = 0; i < GFX_PASS_UNIFORM_FLOATS && i < toI32(GFX_PASS_PENDING.length); i++) {
    if (base + i >= 0 && base + i < toI32(GFX_PASS_UNIFORMS.length)) {
      GFX_PASS_UNIFORMS[base + i] = GFX_PASS_PENDING[i]
    }
  }
  GFX_PASS_STATE[GFX_PASS_DRAWS_AT] = toF64(slot) + 1.0
}

/**
 * For nish/gfx/mesh, and what `gfxDraw` and `gfxDrawInstanced` record: a
 * draw into the open pass, with every check that is the same for both ops.
 * A shader that reads a vertex buffer is drawn only as a mesh and one that
 * reads none only without one, since a device refuses the whole frame's
 * commands for a draw whose vertex buffer is not set.
 *
 * @param op `GFX_OP_DRAW` or `GFX_OP_MESH`
 * @param shader a declared shader
 * @param vertices the vertex count, or for `GFX_OP_MESH` the mesh, which the caller checked
 * @param instances the instances, already in range
 * @param first the first instance, already in range
 * @returns false, and the frame is not ready, for each refusal of `gfxDraw`
 */
export const gfxPassDraw = (op: i32, shader: i32, vertices: i32, instances: i32, first: i32): boolean => {
  const target: i32 = toI32(GFX_PASS_STATE[GFX_PASS_TARGET_AT])
  const state = gfxPassShaderState(shader)
  if (target < 0 || shader < 0 || shader >= GFX_MAX_SHADERS || state < 0 || state === GFX_SHADER_DEAD) {
    return gfxPassRefuse()
  }
  if (op === GFX_OP_DRAW && (vertices < 1 || vertices > GFX_MAX_PASS_VERTICES)) {
    return gfxPassRefuse()
  }
  const layoutAt: i32 = shader * GFX_SHADER_INTS + GFX_SHADER_LAYOUT_AT
  if (layoutAt >= toI32(GFX_PASS_SHADERS.length) || GFX_PASS_SHADERS[layoutAt] > 0 !== (op === GFX_OP_MESH)) {
    return gfxPassRefuse()
  }
  const formatAt: i32 = shader * GFX_SHADER_INTS + 2
  if (
    formatAt >= toI32(GFX_PASS_SHADERS.length) ||
    GFX_PASS_SHADERS[formatAt] !== gfxPassTargetFormat(target)
  ) {
    return gfxPassRefuse()
  }
  if (formatAt + 3 >= toI32(GFX_PASS_SHADERS.length)) {
    return gfxPassRefuse()
  }
  const depth: i32 = GFX_PASS_SHADERS[formatAt + 3]
  if (depth !== 0 && depth !== targetDepthFormat(target)) {
    return gfxPassRefuse()
  }
  const samplesAt: i32 = shader * GFX_SHADER_INTS + GFX_SHADER_SAMPLES_AT
  const samples: i32 = targetSamples(target)
  if (samplesAt >= toI32(GFX_PASS_SHADERS.length)) {
    return gfxPassRefuse()
  }
  if (samples !== 0 && samples !== GFX_PASS_SHADERS[samplesAt]) {
    return gfxPassRefuse()
  }
  for (let i: i32 = 0; i < 3 && i < toI32(GFX_PASS_BINDS.length); i++) {
    if (GFX_PASS_BINDS[i] === target) {
      return gfxPassRefuse()
    }
  }
  const slot = gfxPassNextSlot()
  if (slot < 0 || toI32(GFX_PASS_BINDS.length) < 6 || GFX_PASS_BINDS[4] === target) {
    return gfxPassRefuse()
  }
  if (
    !gfxPassPut(
      op,
      toF64(shader),
      toF64(vertices),
      toF64(slot),
      toF64(GFX_PASS_BINDS[0]),
      toF64(GFX_PASS_BINDS[1]),
      toF64(GFX_PASS_BINDS[2]),
      toF64(instances),
      toF64(GFX_PASS_BINDS[3]),
      toF64(first),
      toF64(GFX_PASS_BINDS[4]),
      toF64(GFX_PASS_BINDS[5])
    )
  ) {
    return gfxPassRefuse()
  }
  gfxPassTakeSlot(slot)
  return true
}

/**
 * Records a dispatch of `compute` over `x` by `y` by `z` workgroups,
 * reading the uniform block as it is now at `GFX_COMPUTE_UNIFORM_BINDING`.
 * Record it before the frame's first `gfxPass`: the runner runs the
 * frame's dispatches in one compute pass, in the order recorded, before
 * its first render pass. A dispatch takes a uniform block like a draw and
 * counts against `GFX_MAX_DRAWS`. The counts may change from frame to
 * frame.
 *
 * @param compute a declared compute shader
 * @param x workgroups along x, 1 to `GFX_MAX_WORKGROUPS`
 * @param y workgroups along y, 1 to `GFX_MAX_WORKGROUPS`
 * @param z workgroups along z, 1 to `GFX_MAX_WORKGROUPS`
 * @returns false, and the frame is not ready, for a frame that has recorded
 * a `gfxPass`, an unknown or dead compute shader, a count out of range, or
 * a frame with `GFX_MAX_DRAWS` draws and dispatches or `GFX_MAX_COMMANDS`
 * commands already
 */
export const gfxDispatch = (compute: i32, x: i32, y: i32, z: i32): boolean => {
  if (GFX_PASS_STATE[GFX_PASS_PASSED_AT] !== 0.0) {
    return gfxPassRefuse()
  }
  const state = gfxPassComputeState(compute)
  if (state < 0 || state === GFX_SHADER_DEAD) {
    return gfxPassRefuse()
  }
  if (x < 1 || y < 1 || z < 1 || x > GFX_MAX_WORKGROUPS || y > GFX_MAX_WORKGROUPS || z > GFX_MAX_WORKGROUPS) {
    return gfxPassRefuse()
  }
  const slot = gfxPassNextSlot()
  if (slot < 0) {
    return gfxPassRefuse()
  }
  if (
    !gfxPassPut(
      GFX_OP_DISPATCH,
      toF64(compute),
      toF64(x),
      toF64(y),
      toF64(z),
      toF64(slot),
      0.0,
      0.0,
      0.0,
      0.0,
      0.0,
      0.0
    )
  ) {
    return gfxPassRefuse()
  }
  gfxPassTakeSlot(slot)
  return true
}

/**
 * Records a write of the first `count` floats of `data` into `storage`,
 * starting `byteOffset` bytes in. The floats are copied as the call
 * returns, into memory made before the first frame, so `data` may be
 * reused at once. Record a write before the frame's
 * first `gfxDispatch` or `gfxPass`: the runner makes each write one queue
 * write, in the order recorded, before the frame's dispatches and passes
 * run, so they read what it wrote. A storage a compute shader writes may
 * be written too. A write is never clamped: one that does not fit is
 * refused whole.
 *
 * @param storage a declared storage
 * @param byteOffset where the first float goes, a multiple of 4 from 0
 * @param data the floats to copy
 * @param count how many of them, 1 to `data.length`
 * @returns false, and the frame is not ready, for an unknown storage, an
 * offset that is negative or not a multiple of 4, a count out of range, a
 * range that ends past the storage, a frame whose writes would stage more
 * than `GFX_MAX_WRITE_FLOATS` floats, a frame that has recorded a dispatch
 * or a pass, or a frame with `GFX_MAX_COMMANDS` commands already
 */
export const gfxStorageWrite = (storage: i32, byteOffset: i32, data: Float32Array, count: i32): boolean => {
  if (GFX_PASS_STATE[GFX_PASS_COMMANDS_AT] !== GFX_PASS_STATE[GFX_PASS_WRITES_AT]) {
    return gfxPassRefuse()
  }
  if (!gfxPassStorageDeclared(storage) || storage >= toI32(GFX_PASS_STORAGES.length)) {
    return gfxPassRefuse()
  }
  if (byteOffset < 0 || byteOffset % 4 !== 0 || count < 1 || count > toI32(data.length)) {
    return gfxPassRefuse()
  }
  if (toF64(byteOffset) + toF64(count) * 4.0 > GFX_PASS_STORAGES[storage]) {
    return gfxPassRefuse()
  }
  const staged: f64 = GFX_PASS_STATE[GFX_PASS_WRITE_FLOATS_AT]
  if (!(staged >= 0.0) || staged + toF64(count) > toF64(GFX_MAX_WRITE_FLOATS)) {
    return gfxPassRefuse()
  }
  const first: i32 = toI32(staged)
  if (first < 0 || first > GFX_MAX_WRITE_FLOATS || count > GFX_MAX_WRITE_FLOATS - first) {
    return gfxPassRefuse()
  }
  if (
    !gfxPassPut(
      GFX_OP_WRITE,
      toF64(storage),
      toF64(byteOffset),
      staged,
      toF64(count),
      0.0,
      0.0,
      0.0,
      0.0,
      0.0,
      0.0,
      0.0
    )
  ) {
    return gfxPassRefuse()
  }
  let to: i32 = first
  for (let i: i32 = 0; i < count && i < toI32(data.length); i++) {
    if (to < 0 || to >= GFX_MAX_WRITE_FLOATS) {
      return gfxPassRefuse()
    }
    GFX_PASS_WRITES[to] = data[i]
    to++
  }
  GFX_PASS_STATE[GFX_PASS_WRITE_FLOATS_AT] = staged + toF64(count)
  GFX_PASS_STATE[GFX_PASS_WRITES_AT] = GFX_PASS_STATE[GFX_PASS_WRITES_AT] + 1.0
  return true
}

/**
 * Names the target the window shows this frame, stretched over it: the
 * scene unless the post hook names another. Call it from `App.post`.
 *
 * @param target a declared target, or `GFX_TARGET_SCENE`
 * @returns false, and the frame is not ready, for a target that is unknown
 * or has no colour, or a frame that has drawn into the window
 */
export const gfxPassPresent = (target: i32): boolean => {
  if (!targetColored(target)) {
    return gfxPassRefuse()
  }
  if (!useScene()) {
    return false
  }
  GFX_PASS_STATE[GFX_PASS_PRESENT_AT] = toF64(target)
  return true
}

/**
 * The open pass's target's width, in pixels.
 *
 * @returns the width, or 0 with no pass open
 */
export const gfxPassWidth = (): i32 => toI32(GFX_PASS_STATE[GFX_PASS_WIDTH_AT])

/**
 * The open pass's target's height, in pixels.
 *
 * @returns the height, or 0 with no pass open
 */
export const gfxPassHeight = (): i32 => toI32(GFX_PASS_STATE[GFX_PASS_HEIGHT_AT])

/**
 * The fraction of each side of the scene the frame draws, under dynamic
 * resolution (`App.dynamicResolution`): the sprites fill the scene's top
 * left `gfxPassScale()` of each side, to within a pixel, so a shader that
 * samples the scene scales its coordinates by it. 1 without dynamic
 * resolution.
 *
 * @returns the fraction, above 0 to 1
 */
export const gfxPassScale = (): f64 => GFX_PASS_STATE[GFX_PASS_SCALE_AT]

/**
 * Whether the frame's passes will be drawn: false once a record was
 * refused, and for a frame that draws a dead shader.
 *
 * @returns true while every record this frame was taken
 */
export const gfxPassesReady = (): boolean => GFX_PASS_STATE[GFX_PASS_READY_AT] !== 0.0

/**
 * The bind groups the runner made for the last frame's draws: one each
 * time a draw binds a set of targets, storage, depth and images none of its
 * 16 kept groups holds. A chain that binds the same sets every frame, 16 or
 * fewer, answers 0 after its first. Read it in `draw`, for the frame before.
 *
 * @returns how many groups the last frame rebuilt
 */
export const gfxPassGroupsRebuilt = (): i32 => toI32(GFX_PASS_STATE[GFX_PASS_GROUPS_BUILT_AT])

/**
 * For a runner: sets the scene's format, before `App.setup` declares
 * anything in `GFX_FORMAT_SCENE`.
 *
 * @param format the scene's format, `GFX_FORMAT_RGBA8` or `GFX_FORMAT_RGBA8_SRGB`
 */
export const gfxPassSceneFormat = (format: i32): void => {
  GFX_PASS_STATE[GFX_PASS_SCENE_FORMAT_AT] = toF64(
    gfxPassSceneFormatKnown(format) ? format : GFX_FORMAT_RGBA8
  )
}

/**
 * Whether the scene's target encodes what is drawn into it as sRGB. It does
 * in a native window whose surface does, and not in a page. A shader that
 * draws into the scene writes linear light where this answers `true` and
 * encodes its colour where it answers `false`, so that a colour is encoded
 * once. Call it in `App.setup` or later: the format is not known before.
 *
 * @returns whether the scene's target encodes
 */
export const gfxSceneEncodes = (): boolean =>
  toI32(GFX_PASS_STATE[GFX_PASS_SCENE_FORMAT_AT]) === GFX_FORMAT_RGBA8_SRGB

/**
 * For a runner: sets the scene's size and resizes every scaled target to
 * it, before the targets are made at a window size.
 *
 * @param width the scene's width in pixels
 * @param height the scene's height in pixels
 */
export const gfxPassSceneSize = (width: i32, height: i32): void => {
  GFX_PASS_STATE[GFX_PASS_SCENE_WIDTH_AT] = toF64(width < 1 ? toI32(1) : width)
  GFX_PASS_STATE[GFX_PASS_SCENE_HEIGHT_AT] = toF64(height < 1 ? toI32(1) : height)
  for (let id: i32 = 0; id < GFX_MAX_TARGETS && toF64(id) < GFX_PASS_STATE[GFX_PASS_TARGETS_AT]; id++) {
    gfxPassSizeTarget(id)
  }
}

/**
 * For a runner: says what a pass into `GFX_TARGET_WINDOW` draws into, before
 * `App.setup` and at every window size.
 *
 * @param width the window's width in pixels
 * @param height the window's height in pixels
 * @param depth `App.windowDepth`; a value that is no depth format is none
 */
export const gfxPassWindow = (width: i32, height: i32, depth: i32): void => {
  GFX_PASS_STATE[GFX_PASS_WINDOW_WIDTH_AT] = toF64(width < 1 ? toI32(1) : width)
  GFX_PASS_STATE[GFX_PASS_WINDOW_HEIGHT_AT] = toF64(height < 1 ? toI32(1) : height)
  GFX_PASS_STATE[GFX_PASS_WINDOW_DEPTH_AT] = toF64(depthKnown(depth) ? depth : toI32(0))
}

/**
 * For a runner: whether the frame just recorded draws into the window's own
 * texture and is ready to be, so it has no scene and no upscale.
 *
 * @returns true for a window frame
 */
export const gfxPassWindowFrame = (): boolean =>
  GFX_PASS_STATE[GFX_PASS_WINDOW_DRAWN_AT] !== 0.0 && gfxPassesReady()

/**
 * For a runner: begins a frame's recording, with nothing recorded, the
 * scene presented, the frame ready, and the uniform block and bindings
 * cleared.
 *
 * @param scale the fraction of each side of the scene the frame draws
 */
export const gfxPassBeginFrame = (scale: f64): void => {
  GFX_PASS_STATE[GFX_PASS_COMMANDS_AT] = 0.0
  GFX_PASS_STATE[GFX_PASS_DRAWS_AT] = 0.0
  GFX_PASS_STATE[GFX_PASS_PRESENT_AT] = toF64(GFX_TARGET_SCENE)
  GFX_PASS_STATE[GFX_PASS_READY_AT] = 1.0
  GFX_PASS_STATE[GFX_PASS_WIDTH_AT] = 0.0
  GFX_PASS_STATE[GFX_PASS_HEIGHT_AT] = 0.0
  GFX_PASS_STATE[GFX_PASS_SCALE_AT] = scale > 0.0 && scale <= 1.0 ? scale : 1.0
  GFX_PASS_STATE[GFX_PASS_TARGET_AT] = -1.0
  GFX_PASS_STATE[GFX_PASS_SPLIT_AT] = 0.0
  GFX_PASS_STATE[GFX_PASS_SCENE_DRAWN_AT] = 0.0
  GFX_PASS_STATE[GFX_PASS_WINDOW_DRAWN_AT] = 0.0
  GFX_PASS_STATE[GFX_PASS_SCENE_USED_AT] = 0.0
  GFX_PASS_STATE[GFX_PASS_PASSED_AT] = 0.0
  GFX_PASS_STATE[GFX_PASS_WRITE_FLOATS_AT] = 0.0
  GFX_PASS_STATE[GFX_PASS_WRITES_AT] = 0.0
  GFX_PASS_STATE[GFX_PASS_MESH_INSTANCE_FLOATS_AT] = 0.0
  gfxPassClearBinds()
  for (let i: i32 = 0; i < GFX_PASS_UNIFORM_FLOATS && i < toI32(GFX_PASS_PENDING.length); i++) {
    GFX_PASS_PENDING[i] = 0.0
  }
}

/**
 * For a runner: marks where the post hook's commands begin, after the
 * scene hook, and closes the scene hook's open pass. It records whether
 * a command before the mark opens a pass into `GFX_TARGET_SCENE`: only
 * then does the sprite pass keep the scene, and a scene hook that drew
 * only into its own targets leaves the sprites a cleared scene.
 */
export const gfxPassMarkPost = (): void => {
  const split: i32 = toI32(GFX_PASS_STATE[GFX_PASS_COMMANDS_AT])
  let drawn: f64 = 0.0
  for (let c: i32 = 0; c < split && c < GFX_MAX_COMMANDS; c++) {
    const at: i32 = c * GFX_COMMAND_FLOATS
    if (at < 0 || at + 1 >= toI32(GFX_PASS_COMMANDS.length)) {
      break
    }
    if (
      toI32(GFX_PASS_COMMANDS[at]) === GFX_OP_PASS &&
      toI32(GFX_PASS_COMMANDS[at + 1]) === GFX_TARGET_SCENE
    ) {
      drawn = 1.0
    }
  }
  GFX_PASS_STATE[GFX_PASS_SPLIT_AT] = toF64(split)
  GFX_PASS_STATE[GFX_PASS_SCENE_DRAWN_AT] = drawn
  GFX_PASS_STATE[GFX_PASS_TARGET_AT] = -1.0
  GFX_PASS_STATE[GFX_PASS_WIDTH_AT] = 0.0
  GFX_PASS_STATE[GFX_PASS_HEIGHT_AT] = 0.0
  gfxPassClearBinds()
}

/**
 * For a runner: records whether `shader` built, and for one that did not,
 * the first bytes of why.
 *
 * @param shader the shader's id
 * @param built whether its pipeline built
 * @param message the device's message, ended by a 0 or by its length
 */
export const gfxPassShaderBuilt = (shader: i32, built: boolean, message: u8[]): void => {
  if (shader < 0 || shader >= GFX_MAX_SHADERS || gfxPassShaderState(shader) < 0) {
    return
  }
  const at: i32 = shader * GFX_SHADER_INTS + 3
  if (at < toI32(GFX_PASS_SHADERS.length)) {
    GFX_PASS_SHADERS[at] = built ? GFX_SHADER_BUILT : GFX_SHADER_DEAD
  }
  gfxPassErrorWrite(GFX_PASS_SHADER_ERRORS, shader * GFX_SHADER_ERROR_BYTES, built, message)
}

/** Writes `message`, or nothing when `built`, at `start` of `errors`, ended by a 0. */
const gfxPassErrorWrite = (errors: Int32Array, start: i32, built: boolean, message: u8[]): void => {
  const total: i32 = toI32(errors.length)
  let to: i32 = start
  for (let i: i32 = 0; !built && i < toI32(message.length) && i < GFX_SHADER_ERROR_BYTES - 1; i++) {
    if (message[i] === 0 || to < 0 || to >= total) {
      break
    }
    errors[to] = toI32(message[i])
    to++
  }
  if (to >= 0 && to < total) {
    errors[to] = 0
  }
}

/**
 * For a runner: records whether `compute` built, and for one that did not,
 * the first bytes of why.
 *
 * @param compute the compute shader's id
 * @param built whether its pipeline built
 * @param message the device's message, ended by a 0 or by its length
 */
export const gfxPassComputeBuilt = (compute: i32, built: boolean, message: u8[]): void => {
  if (gfxPassComputeState(compute) < 0 || compute < 0 || compute >= GFX_MAX_COMPUTES) {
    return
  }
  const at: i32 = compute * GFX_COMPUTE_INTS + 3
  if (at >= 0 && at < toI32(GFX_PASS_COMPUTES.length)) {
    GFX_PASS_COMPUTES[at] = built ? GFX_SHADER_BUILT : GFX_SHADER_DEAD
  }
  gfxPassErrorWrite(GFX_PASS_COMPUTE_ERRORS, compute * GFX_SHADER_ERROR_BYTES, built, message)
}

/**
 * For a runner: forgets every target, shader, compute shader, storage,
 * mesh, image and skeleton, before a game's `setup`.
 */
export const gfxPassReset = (): void => {
  GFX_PASS_STATE[GFX_PASS_TARGETS_AT] = 0.0
  GFX_PASS_STATE[GFX_PASS_SHADERS_AT] = 0.0
  GFX_PASS_STATE[GFX_PASS_COMPUTES_AT] = 0.0
  GFX_PASS_STATE[GFX_PASS_STORAGES_AT] = 0.0
  GFX_PASS_STATE[GFX_PASS_BYTES_AT] = 0.0
  GFX_PASS_STATE[GFX_PASS_MESHES_AT] = 0.0
  GFX_PASS_STATE[GFX_PASS_MESH_VERTEX_WORDS_AT] = 0.0
  GFX_PASS_STATE[GFX_PASS_MESH_INDEX_WORDS_AT] = 0.0
  GFX_PASS_STATE[GFX_PASS_IMAGES_AT] = 0.0
  GFX_PASS_STATE[GFX_PASS_IMAGE_BYTES_AT] = 0.0
  GFX_PASS_STATE[GFX_PASS_SKELETONS_AT] = 0.0
  GFX_PASS_STATE[GFX_PASS_SKELETON_JOINTS_AT] = 0.0
  GFX_PASS_STATE[GFX_PASS_SKIN_JOINTS_AT] = 0.0
  GFX_PASS_STATE[GFX_PASS_GROUPS_BUILT_AT] = 0.0
  gfxPassBeginFrame(1.0)
}

/**
 * For a runner: the WGSL of `shader`, as `gfxShader` took it.
 *
 * @param shader the shader's id
 * @returns its source, or "" for no shader
 */
export const gfxPassShaderSource = (shader: i32): string => {
  if (shader < 0 || shader >= GFX_MAX_SHADERS || gfxPassShaderState(shader) < 0) {
    return ""
  }
  const at: i32 = shader * GFX_SHADER_INTS
  return at >= 0 && at + 1 < toI32(GFX_PASS_SHADERS.length)
    ? gfxPassBytesText(GFX_PASS_SHADERS[at], GFX_PASS_SHADERS[at + 1])
    : ""
}

/**
 * For a runner: the name of `shader`'s vertex or fragment entry point.
 *
 * @param shader the shader's id
 * @param fragment whether to read the fragment entry's
 * @returns the name, `vs` or `fs` for a shader that names none, or "" for no
 * shader or the fragment entry of one that draws depth only
 */
export const gfxPassShaderEntry = (shader: i32, fragment: boolean): string => {
  if (shader < 0 || shader >= GFX_MAX_SHADERS || gfxPassShaderState(shader) < 0) {
    return ""
  }
  const at: i32 = shader * GFX_SHADER_INTS + GFX_SHADER_ENTRIES_AT + (fragment ? toI32(2) : 0)
  if (at < 0 || at + 1 >= toI32(GFX_PASS_SHADERS.length)) {
    return ""
  }
  if (GFX_PASS_SHADERS[at + 1] === 0) {
    return fragment ? "fs" : "vs"
  }
  return gfxPassBytesText(GFX_PASS_SHADERS[at], GFX_PASS_SHADERS[at + 1])
}

/** The bytes from `start` to before `end` of `GFX_PASS_SHADER_BYTES`, as a string, or "" for a range past them. */
const gfxPassBytesText = (start: i32, end: i32): string => {
  if (start < 0 || end < start || end > GFX_MAX_SHADER_BYTES) {
    return ""
  }
  const n: i32 = end - start
  if (n < 0 || n > GFX_MAX_SHADER_BYTES) {
    return ""
  }
  const bytes = new Array<u8>(n)
  let from: i32 = start
  for (let i: i32 = 0; i < n && i < toI32(bytes.length); i++) {
    if (from < 0 || from >= GFX_MAX_SHADER_BYTES) {
      break
    }
    bytes[i] = toU8(GFX_PASS_SHADER_BYTES[from])
    from++
  }
  return String.fromBytes(bytes, 0, toI32(bytes.length))
}

/**
 * For a runner: the WGSL of `compute`, as `gfxCompute` took it.
 *
 * @param compute the compute shader's id
 * @returns its source, or "" for no compute shader
 */
export const gfxPassComputeSource = (compute: i32): string => {
  if (gfxPassComputeState(compute) < 0 || compute < 0 || compute >= GFX_MAX_COMPUTES) {
    return ""
  }
  const at: i32 = compute * GFX_COMPUTE_INTS
  return at >= 0 && at + 1 < toI32(GFX_PASS_COMPUTES.length)
    ? gfxPassBytesText(GFX_PASS_COMPUTES[at], GFX_PASS_COMPUTES[at + 1])
    : ""
}

/**
 * For a runner: the entry point's name of `compute`, as `gfxCompute` took it.
 *
 * @param compute the compute shader's id
 * @returns the name, or "" for no compute shader
 */
export const gfxPassComputeEntry = (compute: i32): string => {
  if (gfxPassComputeState(compute) < 0 || compute < 0 || compute >= GFX_MAX_COMPUTES) {
    return ""
  }
  const at: i32 = compute * GFX_COMPUTE_INTS
  return at >= 0 && at + 2 < toI32(GFX_PASS_COMPUTES.length)
    ? gfxPassBytesText(GFX_PASS_COMPUTES[at + 1], GFX_PASS_COMPUTES[at + 2])
    : ""
}
