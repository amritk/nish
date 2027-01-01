# Characters that move on a skeleton

`nish/gfx/skin` moves one mesh with a skeleton: a person who walks, a flag, a
reed in the wind. Your program says how each joint is turned, and a vertex
shader moves every corner of the mesh with the joints it follows. Many
characters, each in its own pose, share a mesh and one draw.

| You need | Use |
| --- | --- |
| a skeleton, from its joints at rest | [`gfxSkeleton`](#a-skeleton-and-its-poses) |
| a pose between two others | [`gfxPoseMix`](#a-skeleton-and-its-poses) |
| a character drawn in a pose | [`gfxSkinPose`, `WGSL_SKIN`](#many-characters-in-one-draw) |
| a sword in a hand | [`gfxSkinJoint`](#something-a-joint-carries) |

The [`nish/gfx/skin` reference](../../reference/gfx/skin.md) gives every
parameter. How a program describes a mesh and draws it is in
[Meshes](gfx-games.md#meshes).

## A skeleton and its poses

A pose is a `Float32Array` of `GFX_POSE_FLOATS` floats a joint, ten of them:

| Floats | What |
| --- | --- |
| 0 to 2 | the joint's place |
| 3 to 6 | its turn, a quaternion: x, y, z, w |
| 7 to 9 | its size along each axis, 1 for none |

Each is relative to the joint's parent, so turning a shoulder carries the
elbow and the hand along. This program bends an arm and asks where its hand
went:

<!-- nish:ok -->
```ts
import { quatFromAxis } from "nish/gfx/quat"
import { gfxPoseMix, gfxSkeleton, gfxSkinJoint, gfxSkinPose } from "nish/gfx/skin"

/** `x` to two decimals. */
const round = (x: f32): f64 => Math.round(toF64(x) * 100.0) / 100.0

export const main = (): i32 => {
  // Ten floats a joint: a place, a turn, a size. Each is relative to the parent.
  const rest: Float32Array = [
    0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 1.0, 1.0, 1.0, 1.0, // the shoulder
    2.0, 0.0, 0.0, 0.0, 0.0, 0.0, 1.0, 1.0, 1.0, 1.0, // the elbow, 2 along
    1.0, 0.0, 0.0, 0.0, 0.0, 0.0, 1.0, 1.0, 1.0, 1.0, // the hand, 1 further
  ]
  const arm = gfxSkeleton([-1, 0, 1], rest)

  // The same arm with its elbow turned a quarter about z.
  const bent: Float32Array = [
    0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 1.0, 1.0, 1.0, 1.0,
    2.0, 0.0, 0.0, 0.0, 0.0, 0.0, 1.0, 1.0, 1.0, 1.0,
    1.0, 0.0, 0.0, 0.0, 0.0, 0.0, 1.0, 1.0, 1.0, 1.0,
  ]
  quatFromAxis(bent, 13, 0.0, 0.0, 1.0, toF32(Math.PI / 2.0))

  const pose = new Float32Array(30)
  const hand = new Float32Array(16)
  for (let step: i32 = 0; step <= 2; step++) {
    gfxPoseMix(pose, rest, bent, toF32(toF64(step) / 2.0))
    gfxSkinPose(arm, pose, 0, 0)
    gfxSkinJoint(hand, arm, 2, 0)
    console.log(`hand at ${round(hand[12])}, ${round(hand[13])}`)
  }
  return 0
}
```

```
hand at 3, 0
hand at 2.71, 0.71
hand at 2, 1
```

- `gfxSkeleton(parents, rest)` takes the parent of every joint and the pose the
  mesh was modelled in. A joint comes after its parent, and a joint with no
  parent has -1. It answers the skeleton's id, or -1 when it refuses.
- `gfxPoseMix(out, a, b, amount)` blends two poses: 0 is `a` and 1 is `b`.
  `out` may be `a`, so a third pose mixes into the result of two.
- Call `gfxSkeleton` in `app.setup`. Poses are your own numbers: work them out
  in code as here, or keep the frames of an animation in one array and mix the two
  nearest. `gfxSkinPose(skeleton, pose, at, first)` reads from float `at`, so
  one array holds as many poses as you like.

## Many characters in one draw

`gfxSkinPose` puts a character's joints in one block that every draw of the
frame reads. `first` says where in the block they start. Give each character a
place of its own, and hand the shader that number with the character's other
instance floats. This program draws twelve reeds, each in its own pose:

<!-- nish:ok -->
```ts
import { App, runApp } from "nish/gfx"
import { GFX_MESH_INSTANCES, GFX_VERTEX_F32X3, GFX_VERTEX_F32X4, GfxShaderDesc, gfxDrawMesh, gfxMesh, gfxShaderFrom } from "nish/gfx/mesh"
import { GFX_FORMAT_SCENE, GFX_LOAD_CLEAR, GFX_TARGET_SCENE, gfxPass } from "nish/gfx/pass"
import { quatFromAxis } from "nish/gfx/quat"
import { WGSL_SKIN, gfxPoseMix, gfxSkeleton, gfxSkinPose } from "nish/gfx/skin"

const REEDS: string = `
@vertex fn vs(@location(0) place: vec3<f32>, @location(1) joints: vec4<f32>, @location(2) weights: vec4<f32>,
              @location(3) own: vec4<f32>) -> @builtin(position) vec4<f32> {
  let p = gfxSkinPlace(place, joints, weights, own.w); // own.w is the reed's first joint
  return vec4<f32>(p.xy * own.z + own.xy, 0.5, 1.0);
}
@fragment fn fs() -> @location(0) vec4<f32> {
  return vec4<f32>(0.4, 0.8, 0.4, 1.0);
}
`
const COUNT: i32 = 12
const JOINTS: i32 = 3
const IDS = new Int32Array(3) // the shader, the mesh, the skeleton
const LEFT = new Float32Array(30)
const RIGHT = new Float32Array(30)
const POSE = new Float32Array(30)
const TIME = new Float64Array(1)

/** Writes a reed whose every joint turns by `turn` radians. */
const bend = (pose: Float32Array, turn: f64): void => {
  for (let at: i32 = 0; at < toI32(pose.length) - 9; at += 10) {
    pose[at + 1] = at === 0 ? 0.0 : 1.0 // each joint stands 1 above its parent
    quatFromAxis(pose, at + 3, 0.0, 0.0, 1.0, toF32(turn))
    pose[at + 7] = 1.0
    pose[at + 8] = 1.0
    pose[at + 9] = 1.0
  }
}

export const setup = (): void => {
  const reeds = new GfxShaderDesc(WGSL_SKIN + REEDS)
  reeds.format = GFX_FORMAT_SCENE
  reeds.vertexStride = 44
  reeds.attribute(GFX_VERTEX_F32X3, 0, 0) // where the resting pose puts it
  reeds.attribute(GFX_VERTEX_F32X4, 12, 1) // four joints
  reeds.attribute(GFX_VERTEX_F32X4, 28, 2) // how much it follows each
  reeds.instanceStride = 16
  reeds.instanceAttribute(GFX_VERTEX_F32X4, 0, 3)
  IDS[0] = gfxShaderFrom(reeds)
  const reed: Float32Array = [
    -0.1, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0,
    0.1, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0,
    -0.1, 1.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.5, 0.5, 0.0, 0.0, // half of each joint
    0.1, 1.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.5, 0.5, 0.0, 0.0,
    -0.1, 2.0, 0.0, 1.0, 2.0, 0.0, 0.0, 0.5, 0.5, 0.0, 0.0,
    0.1, 2.0, 0.0, 1.0, 2.0, 0.0, 0.0, 0.5, 0.5, 0.0, 0.0,
    0.0, 3.0, 0.0, 2.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0,
  ]
  IDS[1] = gfxMesh(reed, [0, 1, 2, 2, 1, 3, 2, 3, 4, 4, 3, 5, 4, 5, 6])
  bend(POSE, 0.0)
  IDS[2] = gfxSkeleton([-1, 0, 1], POSE)
  bend(LEFT, 0.3)
  bend(RIGHT, -0.3)
}

export const update = (seconds: f64): void => {
  TIME[0] = TIME[0] + seconds
}

export const draw = (alpha: f64): void => {}

export const scene = (alpha: f64): void => {
  for (let i: i32 = 0; i < COUNT; i++) {
    const sway = 0.5 + 0.5 * Math.sin(TIME[0] * 2.0 + toF64(i) * 0.5)
    gfxPoseMix(POSE, LEFT, RIGHT, toF32(sway))
    gfxSkinPose(IDS[2], POSE, 0, i * JOINTS)
    GFX_MESH_INSTANCES[i * 4] = toF32(toF64(i) * 0.15 - 0.825)
    GFX_MESH_INSTANCES[i * 4 + 1] = toF32(-0.6)
    GFX_MESH_INSTANCES[i * 4 + 2] = toF32(0.3)
    GFX_MESH_INSTANCES[i * 4 + 3] = toF32(i * JOINTS)
  }
  gfxPass(GFX_TARGET_SCENE, GFX_LOAD_CLEAR, 0.0, 0.0, 0.0, 1.0)
  gfxDrawMesh(IDS[0], IDS[1], 0, COUNT)
}

export const start = (): i32 => {
  const app = new App(draw)
  app.setup = setup
  app.update = update
  app.scene = scene
  return runApp(app)
}

export const main = (): i32 => start()
```

`WGSL_SKIN` is WGSL you join in front of your own. It declares the joint block,
at binding 15, and two functions:

- `gfxSkinPlace(place, joints, weights, first)` answers where a corner goes.
- `gfxSkinTurn(normal, joints, weights, first)` answers which way its normal
  faces, one long. It is right for a joint that stretches one axis more than another.

A corner follows up to four joints. `joints` holds their numbers in the
skeleton, and `weights` how much it follows each, which add up to 1. Give a
joint a corner does not need a weight of 0. Both functions answer in the
character's own space, so place and turn the character after them, as `vs` does.

## Something a joint carries

`gfxSkinJoint(out, skeleton, joint, first)` writes the 4 by 4 matrix of a joint in
the pose `gfxSkinPose` last put at `first`. Column by column, as `nish/gfx/mat4`
has it, it takes what is modelled around the joint to where the joint is. The
first program reads the joint's place from floats 12 to 14. To draw a sword in
a hand, multiply the character's own matrix by this one and hand the result to
the sword's draw.

## What it holds and refuses

- A program has at most 64 skeletons, and 1,024 joints in all of them together.
- A frame holds 1,024 joints, `GFX_MAX_JOINTS`: 60 characters of 17 joints.
  A frame sends the block up to the last joint it posed, so start at 0 and
  leave no gaps.
- `gfxSkeleton` answers -1 for no joints, a joint before its parent, a rest pose
  shorter than its joints, a joint with a size of 0, or too many of either.
- `gfxSkinPose` answers false for an id `gfxSkeleton` did not give, a pose with
  too few floats from `at`, or joints past the block. That frame is not drawn.
- `gfxSkinJoint` answers false and leaves `out` alone for a joint the skeleton
  does not have.
- Two poses at the same `first` in one frame do not add up: every draw of the
  frame reads the later one.
- Declare every skeleton in `app.setup`, and call `gfxSkinPose` from
  `app.scene`. A native game that declares its first skeleton later allocates
  once, in the first frame that poses it.
