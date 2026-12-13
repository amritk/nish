# Matrices for a 3D camera

`nish/gfx/mat4` builds the 4x4 matrices a 3D scene needs: a perspective
projection, a camera that looks at a point, and the translate, scale and
turn that place a thing in the world. A matrix is a `Float32Array` of 16
that your program owns, so its bytes go to a shader as they are, and no call
allocates: a game makes its matrices once and fills them again each frame.

| You need | Reach for |
| --- | --- |
| the projection of a camera's lens | [`mat4Perspective`](#the-camera) |
| the view from an eye toward a point | [`mat4LookAt`](#the-camera) |
| a thing moved, sized or turned | [`mat4Translate`, `mat4Scale`, `mat4RotateY`](#placing-a-thing) |
| two matrices as one | [`mat4Multiply`](#one-matrix-from-two) |
| a matrix that changes nothing | `mat4Identity` |

Every function is listed, with its parameters, in the
[`nish/gfx/mat4` reference](../../reference/gfx/mat4.md). A `Float32Array`
is the language's `f32[]`
([Types](../../reference/language/types.md)).

## The layout

A matrix is column-major: element `column * 4 + row`, so `m[12]`, `m[13]`
and `m[14]` are the translation. That is the layout of WGSL's `mat4x4<f32>`,
so a matrix written into a uniform buffer is read by a shader with no
transpose. The space is right-handed with `+Y` up, a camera looks down its
own `-Z`, and a projected depth runs from 0 at the near plane to 1 at the
far one, as WebGPU clips it.

## The camera

`mat4Perspective(out, fovY, aspect, near, far)` takes the vertical field of
view in radians, the width over the height of what is drawn, and the
distances of the near and far planes, both above zero. `mat4LookAt(out,
eyeX, eyeY, eyeZ, atX, atY, atZ)` puts the eye at one point looking at
another, with `+Y` up. The two multiplied, projection first, take a point of
the world to clip space:

<!-- nish:ok -->
```ts
import { mat4LookAt, mat4Multiply, mat4Perspective } from "nish/gfx/mat4"

export function main(): i32 {
  const projection = new Float32Array(16)
  const view = new Float32Array(16)
  const viewProjection = new Float32Array(16)

  // A lens a quarter turn tall, on a frame twice as wide as it is tall.
  mat4Perspective(projection, 1.5707964, 2.0, 1.0, 3.0)
  // An eye five units back on +Z, looking at the origin.
  mat4LookAt(view, 0.0, 0.0, 5.0, 0.0, 0.0, 0.0)
  mat4Multiply(viewProjection, projection, view)

  // The eye's distance, as the view matrix moves the world away from it.
  console.log(view[14])
  // The origin's clip w is its distance in front of the eye.
  console.log(viewProjection[15])
  return 0
}
```

```
-5
5
```

An eye at its own target looks down `-Z`, and an eye straight above or below
its target keeps `+X` on its right, so neither gives a matrix of NaNs. A
`near` equal to `far`, a zero `aspect` or a zero `fovY` is not checked: the
matrix then holds an infinity or a NaN, as the division gives it.

## Placing a thing

`mat4Translate(out, x, y, z)`, `mat4Scale(out, x, y, z)` and
`mat4RotateY(out, radians)` each write a whole matrix, replacing what `out`
held. A positive angle turns `+Z` toward `+X`: counter-clockwise seen from
above, looking down `-Y`.

## One matrix from two

`mat4Multiply(out, a, b)` writes `a * b`: the matrix that applies `b` first,
then `a`. A model matrix that scales a thing, turns it and then moves it is
`translate * (rotate * scale)`. `out` must be a third array: it is written
while `a` and `b` are still being read, so passing `a` or `b` as `out` gives
a wrong product, and nothing reports it.

## An array that is too short

Each function needs 16 elements in every array it is given. A shorter one
is not an error and not a panic: the call returns with `out` as it was. A
program built with `--deny-panics` can call the module, since no call can
panic.
