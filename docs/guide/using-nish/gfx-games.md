# Games with `nish/gfx`

`nish/gfx` runs a game: a fixed-step loop, sprites drawn on the GPU, and
keys, mouse, touch and gamepads read each step. The same source runs in a
window of its own and, compiled for `wasm32`, in a browser page. It is built
on [`nish/gpu`](gpu.md), which it opens and closes for you; a game that
draws its own pixels instead of sprites can still use the loop, through
[`nish/gfx/framebuffer`](#a-frame-of-pixels).

| You need | Reach for |
| --- | --- |
| the loop: steps, frames, the window | [`App`, `runApp`](#the-loop) |
| sprites, an atlas and a camera | [`SpriteBatch`, `TextureAtlas`, `Camera2D`](#sprites) |
| an image of your own on the GPU | [`gfxAddTexture`, `gfxUpdateTexture`](#textures) |
| keys, the mouse, touches and gamepads | [`gfxReadInput`](#input) |
| a frame painted pixel by pixel | [`gfxPresent`, `gfxPresentPixels`](#a-frame-of-pixels) |
| your own WGSL, into the scene and after it | [`gfxShader`, `gfxPass`, `gfxDraw`](#your-own-shaders) |
| boxes, figures and other meshes in 3D | [`gfxMesh`, `gfxDrawMesh`](#meshes) |
| cloth, ribbons, water, trails | [`gfxMeshMoving`, `gfxMeshWrite`](#a-mesh-that-changes-every-frame) |
| characters that move on a skeleton | [`gfxSkeleton`, `gfxSkinPose`](gfx-characters.md) |
| pictures on your own shapes | [`gfxImage`, `gfxBindImage`](gfx-images.md) |
| the game in a browser | [`startGfx` from `nish/page/gfx`](#in-a-browser) |
| a screen that stays on, and room for the notch | [`app.keepAwake`, `app.landscape`, `safeLeft`](#on-a-phone) |

Its modules are `nish/gfx` (the loop), `nish/gfx/sprite`, `nish/gfx/texture`,
`nish/gfx/input`, `nish/gfx/framebuffer`, `nish/gfx/pass`, `nish/gfx/mesh`,
`nish/gfx/skin`, `nish/gfx/image`, `nish/gfx/audio`, `nish/gfx/stream`,
`nish/gfx/clock` and `nish/gfx/text`, whose `gfxSetClipboard` puts a text on
the clipboard.
[`examples/gfx/sprites.ts`](https://github.com/amritk/nish/blob/main/examples/gfx/sprites.ts)
is a whole game that uses the sprites, and
[`examples/game-starter/native.ts`](https://github.com/amritk/nish/blob/main/examples/game-starter/native.ts)
runs a [`nish/page/game`](browser-games.md) game in a window with a frame of
pixels.

The [gfx demos gallery](https://demos.nishlang.com/) runs the `examples/gfx`
demos in the browser, each with its WebAssembly size on its card. Each demo
also has its own address to share, such as
[demos.nishlang.com/fluid](https://demos.nishlang.com/fluid), which opens it
straight away; Close returns to the gallery's. Its Info
button, or the I key, shows how the running demo runs: its frame rate and
worst frame, its canvas's sizes, its scales, its steps, its GPU and its
threads ([How a game runs](#how-a-game-runs)).

## The loop

A game is three hooks and an `App` that holds them. `step` runs at a fixed
rate, `stepsPerSecond` (60 by default); `update(dt)` runs once a frame with
the frame's time in seconds; `draw(alpha)` draws the frame, `alpha` being how
far it lies between the last step and the next, 0 to 1, so a moving thing
can be drawn between where it was and where it is.

<!-- nish:ok -->
```ts
import { App, runApp } from "nish/gfx";
import { Camera2D, SpriteBatch } from "nish/gfx/sprite";

// The square's x now and a step ago.
const PLACE = new Float64Array(2);
const SIDE: f64 = 16.0;
const SPEED: f64 = 2.0;
const ZERO: f64 = 0.0;
const ONE: f64 = 1.0;
const DARK: f64 = 0.2;
const VIEW_W: f64 = 160.0;
const VIEW_H: f64 = 90.0;

export const step = (): void => {
  PLACE[1] = PLACE[0];
  PLACE[0] = PLACE[0] + SPEED > VIEW_W ? ZERO : PLACE[0] + SPEED;
};

export const draw = (alpha: f64): void => {
  const x = PLACE[1] + (PLACE[0] - PLACE[1]) * alpha;
  const batch = new SpriteBatch(new Camera2D(VIEW_W, VIEW_H));
  batch.clear(ZERO, ZERO, DARK);
  batch.rect(x - VIEW_W / 2.0, ZERO, SIDE, SIDE, ONE, ONE, ONE, ONE);
  batch.end();
};

export const start = (): i32 => {
  const app = new App(draw);
  app.step = step;
  app.title = "square";
  app.width = 640;
  app.height = 360;
  return runApp(app);
};

export const main = (): i32 => start();
```

`runApp` opens the window and the GPU, runs the loop until the window
closes, closes everything it opened, and answers the program's exit code: 0,
or 77 (`GFX_EXIT_NO_ADAPTER`) when the machine has no GPU adapter to draw
with. The hooks are top-level functions, because a hook names a function and
the browser calls them by their export names; an `App`'s fields but `draw`
have defaults.

The loop's limits are the browser page's: a frame runs at most
`maxStepsPerFrame` steps (8 by default), and a frame longer than a quarter of
a second counts as a quarter second, so a game that stalls slows down rather
than running hundreds of steps to catch up. `framesInFlight` (1 to 3, 2 by
default) is how many frames the GPU may be drawing while the next is
written. With `app.mode = GFX_RUN_WAIT_EVENTS` (from `nish/gfx/clock`) the loop
sleeps until an event arrives or the game calls `requestRedraw()`, for a
game that only moves when its player does; the default,
`GFX_RUN_CONTINUOUS`, draws every frame the display shows. The mode is a
number you set on `app.mode`, not an enum. Any number of events and
`requestRedraw()` calls before a frame draw one frame, and the first frame
after a wait runs no `step`: a long sleep is not a burst of steps to catch
up, so a waiting game reacts to its input in `update`.

Linking a game needs the GPU libraries [`nish/gpu`](gpu.md#linking-a-program-that-draws)
needs: `scripts/fetch-gfx.sh` downloads them, or `NISH_GFX_PREFIX` names an
install of your own.

```console
$ NISH_GFX_PREFIX=build/gfx/linux-x86_64 nish square.ts --link square
$ ./square
```

The same game links for Windows from Linux, drawn with Direct3D 12, for the
target `x86_64-w64-windows-gnu`:

```console
$ sh scripts/fetch-gfx.sh --target x86_64-w64-windows-gnu
$ nish square.ts --link square.exe --target x86_64-w64-windows-gnu
```

[Cross-compiling](cross-compiling.md#a-program-that-draws) names the compilers
the fetch needs and where the libraries go.

## Sprites

A `SpriteBatch` collects one frame's sprites and `end()` hands them to the
GPU: one record a sprite, sorted by texture so each texture is one draw.
`clear(r, g, b)` sets the frame's background, `rect(x, y, width, height, r,
g, b, a)` draws a plain rectangle, and `draw(sprite)` draws a `Sprite`. A
frame draws at most `GFX_MAX_SPRITES` (16384) sprites; `draw` and `rect`
answer `false` for one past that, which is not drawn.

A `Sprite` names its texture and the part of it to draw, and has a place
(`x`, `y`), an origin it turns about (`originX`, `originY`), a `rotation` in
radians, a scale (`scaleX`, `scaleY`) and a tint (`r`, `g`, `b`, `a`, 1 by
default). A `TextureAtlas` cuts one texture into rectangles: `add(x, y,
width, height)` names a rectangle in texels and answers its index, and
`sprite(index)` answers a sprite of it, or `null` for an index it never
gave.

The `Camera2D` the batch is built with says which part of the world the
window shows: `viewWidth` by `viewHeight` world units around (`x`, `y`),
scaled by `zoom` and turned by `rotation`. `worldX(px, py)` and
`worldY(px, py)` turn a window pixel, such as the mouse's, back into world
units.

## Textures

`gfxAddTexture(rgba, width, height)` puts an image on the GPU, four bytes a
texel from the top-left, and answers its id, 1 or above, or -1 when a side
is outside 1 to 4096, the bytes are not `width * height * 4`, or the
textures (`GFX_MAX_TEXTURES`, 256) or their texels (`GFX_MAX_TEXELS`, a
million) are full. Add a game's textures
in `start`, before `runApp`; the runner opens them with the GPU. Texture 0,
`GFX_TEXTURE_WHITE`, is one white texel, which `rect` draws with.
`gfxUpdateTexture(id, rgba)` replaces a texture's texels, same size, from the
next frame, and answers `false` for an id it never gave or bytes of another
size.

## Input

`gfxReadInput()` answers what happened since the last call, read in `step`:

- `isDown(key, code)` for a key held, with the key names of `nish/term`
  (`KEY_LEFT`, `KEY_SPACE`, ...), and `step`, a `StepInput` of
  [`nish/input`](browser-games.md#input-gamereadinput) with the step's presses and releases;
- `mouseX` and `mouseY`, the pointer's pixel in the window;
- `touch(i)` for touch slot `i`, 0 to `GFX_TOUCHES - 1` (10 slots), each
  with its `down`, `x` and `y`, whether it was `pressed` or `released` this
  step, and [when](#when-a-touch-happened), and `touchCount()` for how many
  are down;
- `at`, the moment the step stands for, in milliseconds since the app opened;
- `pad(i)` for gamepad `i`, 0 to `GFX_PADS - 1` (4 pads), with `connected`,
  `isDown(GFX_PAD_SOUTH)` and the other `GFX_PAD_*` buttons, and
  `axis(GFX_AXIS_LEFT_X)` and the other axes, -1 to 1;
- `width` and `height`, the window's size in pixels, and `quit`, true once
  the player closed it. They are set before `setup` runs, in a browser, in a
  native window and offscreen, and they follow each resize;
- `safeLeft`, `safeTop`, `safeRight` and `safeBottom`, the pixels of each edge
  that [a phone's notch, corners or bars cover](#on-a-phone).

`touch` and `pad` answer `null` for an index out of range, so a game reads
them with no panic site.

An input event the game does not read before the queue fills
(`GFX_INPUT_EVENTS`, 256) is dropped, never written past it. What would leave
the game wrong for good is kept instead and read once there is room: a
release, a change of the pointer's lock, and a locked mouse's motion.

### The wheel and the window's focus

`wheelX` and `wheelY` are the step's scroll in pixels, summed over its wheel
events and 0 on a step with none; `wheelY` is positive scrolling down. A
native window counts each notch of a wheel as 48 pixels and a trackpad by its
own fraction of one. A browser gives a delta in pixels as is, one in lines as
16 pixels a line and one in pages as the canvas height a page. A delta that
is not a number is dropped, and one past 65536 pixels is held to it. The
`MOUSE_WHEEL_UP` and `MOUSE_WHEEL_DOWN` buttons in `step` still fire, one a
wheel event.

`focused` is false while the window or tab has lost the keyboard focus. A
native window that loses it releases every key, mouse button and finger it
held, as a browser tab does, so a game never sees a key stuck down after the
player switched away.

### When a touch happened

A step is a sixtieth of a second long, and a finger lands somewhere inside
one. Each touch says when, on the clock `input.at` reads, which is 0 when the
app opens and counts milliseconds:

- `pressed` is true on the one step that first reads the finger, and
  `released` on the one that reads it lifting. A tap that lands and
  lifts between two steps has both true on the same step, and `down` false, so
  a game that looks for a tap reads `pressed` and not `down`.
- `downAt` is when the finger landed, and `changedAt` when it last landed,
  moved or lifted. Both keep their values after the finger lifts, until another
  finger takes the slot.

A finger that lands while the first one's lift is still being read takes
another slot, so a quick double tap can be in slots 0 and 1: look at every slot
for a `pressed`. An eleventh finger is dropped while all ten slots are taken.

To judge a player's timing, compare `downAt` with the moment the thing on the
screen was due, and not with a count of steps. Here a ball reaches the plate
every two seconds, and a tap swings at it:

<!-- nish:ok -->
```ts
import { App, runApp } from "nish/gfx";
import { gfxReadInput, GFX_TOUCHES } from "nish/gfx/input";
import { Camera2D, SpriteBatch } from "nish/gfx/sprite";

// When the ball reaches the plate, the step's moment, and how early the last
// swing was, all in milliseconds.
const PITCH = new Float64Array(3);
const EVERY: f64 = 2000.0;
const GOOD: f64 = 40.0;
const VIEW_W: f64 = 640.0;
const VIEW_H: f64 = 360.0;
const PLATE_X: f64 = VIEW_W / 2.0;

export const step = (): void => {
  const input = gfxReadInput();
  PITCH[1] = input.at;
  for (let i: i32 = 0; i < GFX_TOUCHES; i++) {
    const touch = input.touch(i);
    if (touch !== null && touch.pressed) {
      // Below 0 when the swing is late.
      PITCH[2] = PITCH[0] - touch.downAt;
    }
  }
  // The next pitch, once this one is well past the plate.
  if (input.at > PITCH[0] + EVERY / 4.0) {
    PITCH[0] += EVERY;
  }
};

export const draw = (alpha: f64): void => {
  const batch = new SpriteBatch(new Camera2D(VIEW_W, VIEW_H));
  batch.clear(0.0, 0.2, 0.1);
  batch.rect(PLATE_X, 100.0, 60.0, 4.0, 1.0, 1.0, 1.0, 1.0);
  // The ball is on the plate at PITCH[0].
  batch.rect(PLATE_X, 100.0 - (PITCH[0] - PITCH[1]) / 5.0, 12.0, 12.0, 1.0, 1.0, 1.0, 1.0);
  // Where the last swing met it, right of the plate when early and left when
  // late: green when it was close.
  const green: f64 = Math.abs(PITCH[2]) <= GOOD ? 1.0 : 0.0;
  batch.rect(PLATE_X + PITCH[2] / 5.0, 150.0, 8.0, 8.0, 1.0 - green, green, 0.0, 1.0);
  batch.end();
};

export const start = (): i32 => {
  PITCH[0] = EVERY;
  const app = new App(draw);
  app.step = step;
  app.title = "swing";
  return runApp(app);
};

export const main = (): i32 => start();
```

A touch's time can be later than the `input.at` of the step that reads it. A
step reads every event that has arrived, and it stands for a moment a little
before the frame it runs in; when a slow frame runs several steps to catch up,
the first of them reads the touches of the whole frame. So subtract two times,
as the swing does, and do not expect a touch to fall between one step's `at`
and the next.

The time is the event's own, in eighths of a millisecond. A browser may round
its events' times further, and an event with no time of its own gets the time
it arrived.

### Mouse look

A 3D camera turns with the mouse's motion, not with where its cursor is.
`gfxLockPointer(true)` asks for the pointer: the player's next click in the
window hides the cursor and holds it there, and from then on the mouse gives
its motion.

- `lookX` and `lookY` are the step's motion in the mouse's own pixels, summed,
  and 0 on a step with none; `lookY` is positive moving the mouse down.
- `locked` is true while the window has the pointer. While it is, `mouseX`
  and `mouseY` stay where they were.
- `gfxLateLook()` is the motion that has arrived since the last step. Read it
  in the `App`'s `scene` hook, or in `draw`, and add it to the angle that frame
  draws with.

The late look is what makes a camera feel quick. At 60 steps a second on a 144
Hz display, more than half the frames run no step, and a camera turned only in
`step` would draw them where the last one was. `gfxLateLook` takes nothing
away: the next step counts the same motion once in `lookX`, so add it to the
drawn angle and never to the stored one.

<!-- nish:ok -->
```ts
import { App, runApp } from "nish/gfx";
import { gfxLateLook, gfxLockPointer, gfxReadInput, GFX_KEY_D, GFX_KEY_A } from "nish/gfx/input";
import { Camera2D, SpriteBatch } from "nish/gfx/sprite";

// The camera's yaw in radians, and its x.
const CAMERA = new Float64Array(2);
const RADIANS_PER_PIXEL: f64 = 0.002;
const SPEED: f64 = 1.5;
const VIEW_W: f64 = 640.0;
const VIEW_H: f64 = 360.0;

export const step = (): void => {
  const input = gfxReadInput();
  CAMERA[0] += input.lookX * RADIANS_PER_PIXEL;
  if (input.isKeyDown(GFX_KEY_D)) {
    CAMERA[1] += SPEED;
  }
  if (input.isKeyDown(GFX_KEY_A)) {
    CAMERA[1] -= SPEED;
  }
};

export const draw = (alpha: f64): void => {
  // The step's yaw and the motion since: what the hand is doing now.
  const yaw = CAMERA[0] + gfxLateLook().x * RADIANS_PER_PIXEL;
  const batch = new SpriteBatch(new Camera2D(VIEW_W, VIEW_H));
  batch.clear(0.0, 0.0, 0.1);
  // A post 400 units ahead, which slides left as the camera turns right.
  batch.rect(-400.0 * Math.tan(yaw) - CAMERA[1], 0.0, 8.0, 120.0, 1.0, 0.8, 0.2, 1.0);
  batch.end();
};

export const start = (): i32 => {
  const app = new App(draw);
  app.step = step;
  app.title = "look";
  gfxLockPointer(true);
  return runApp(app);
};

export const main = (): i32 => start();
```

Escape gives the pointer back, and so does a window that loses the focus.
Read `locked` to show a pause menu then. The next click takes the pointer
again while the game still asks for it, so a menu that needs the cursor calls
`gfxLockPointer(false)`, which also gives a held pointer back. A browser may
refuse a lock for about a second after Escape; the click after that takes it.
Natively the end of `runApp` drops the ask, so a program that calls `runApp`
again calls `gfxLockPointer(true)` again.

In a browser the page asks for the mouse's raw motion, without the system's
acceleration, and takes the accelerated kind where the system has no other. A
finger never locks the pointer, and one on the screen under a lock stays a
touch.

### Keys by their place

`isKeyDown(GFX_KEY_W)` is true while the key in the place of W on a US
keyboard is held, whatever letter that key types, so W, A, S and D sit under
the same fingers on a French keyboard. `wasKeyPressed(key)` is true for the
step a key went down in, even if it was let go before the step ran; a key's
repeats do not count. The `GFX_KEY_*` names in `nish/gfx/input` cover the
letters, the digits, F1 to F12, the arrows, the numeric pad and both sides of
Shift, Ctrl, Alt and Meta. For text, or a shortcut the player knows by its
letter, use `isDown` and `step`, which follow the keyboard's layout.

A window that loses the focus releases every held key. Do not make Ctrl or Alt
a game key on a page: with W under the same hand, Ctrl+W closes the tab, and a
page cannot prevent that.

### A phone's orientation

`orientation` is how a phone or tablet is held: `alpha`, `beta` and `gamma`,
the raw angles of the browser's
[`deviceorientation`](https://developer.mozilla.org/en-US/docs/Web/API/Window/deviceorientation_event)
event in degrees, and `screen`, the screen's own rotation from the device's
natural one in degrees. `known` is false, and the angles 0, until one has
arrived. It keeps the newest angles, not a change.

It is off until the page allows it:

```js
await startGfx(canvas, "look.wasm", { orientation: true });
```

An iPhone or iPad asks the player for permission at their first touch. If
they refuse, `known` stays false, so give the game another way to turn. A
native window has no orientation.

### Touch sticks and gestures

`nish/gfx/touch` turns the step's touches into controls. Each is an object
the game keeps and calls `update` on once a step, after `gfxReadInput`:

`new GfxStick(left, top, width, height, radius, deadZone)`, a floating
stick: a touch that lands in its region anchors the ring there. `x` and
`y` run from -1 to 1, 0 inside the dead zone (a fraction of the radius)
and 1 at the rim. The touch that took it keeps it until it lifts.

`new GfxPinch()`: while two fingers are down, `scale` is the change in
their spread since the last step (above 1 spreading) and `dx`, `dy` the
motion of their midpoint.

`new GfxDrag(slop, longPressMs)`, one finger: `dx` and `dy` move it once
it has gone past `slop` pixels. `tapped` is true for one step when it
lifts inside the slop before `longPressMs`, and `longPressed` for one step
once it has stayed that long. A second finger ends the drag with no tap:
from then on `dx` and `dy` read 0 and `moved` keeps its value, and no
finger starts a new one until every finger has lifted, so a pinch never
ends in a tap. A finger that lifts in the same step another lands, with a
third resting, never takes the count to 0, so the drag stays ended. Its
`update` takes the step's milliseconds.

A tap that lands and lifts between two steps sets `tapped` with `down` false.
When another finger lands after that lift and before the same step, the tap
still counts and the drag follows the new finger, so `tapped` and `down` are
both true. Two fingers that both landed since the last step and were down at
one moment, by their own times, tap nothing. A finger held from an earlier
step that lifts while another lands is judged as if it lifted first, so it can
still be a tap.

`tapped` is one flag: two taps between two steps
read as one, so count `pressed` over the slots when each tap matters. A touch
the system cancels counts as a lift, and can be a tap; so can a flick that
starts and ends between two steps, wherever it lifted.

```ts
import { GfxStick } from "nish/gfx/touch"

const stick = new GfxStick(0, 0, 400, 600, 60.0, 0.15)
// in step:
stick.update(input)
player.x += stick.x * speed
```

### An action map

`nish/gfx/actions` names what the player does and binds it to each device,
so the game reads one action whatever the player used:

```ts
import { GfxActionMap } from "nish/gfx/actions"

const map = new GfxActionMap()
const move = map.addAxes("move")
const jump = map.addButton("jump")
map.bindKey(move, KEY_LEFT, 0, -1.0, 0.0)
map.bindKey(move, KEY_RIGHT, 0, 1.0, 0.0)
map.bindPadStick(move, -1, GFX_AXIS_LEFT_X, GFX_AXIS_LEFT_Y, 0.2)
map.bindStick(move, stick)
map.bindKey(jump, KEY_SPACE, 0, 0.0, 0.0)
map.bindPadButton(jump, -1, GFX_PAD_SOUTH, 0.0, 0.0)
// in step, after any touch stick's update:
map.update(input)
if (map.pressed(jump)) { /* ... */ }
player.x += map.x(move) * speed
```

`down`, `pressed` and `released` answer a button action, and `x` and `y` a
two-axis one, held to -1..1. A key or mouse button pressed and let go
within one step still counts: its action is `pressed` and `released` on
that update and is not `down`, so a tap shorter than a step is not lost. A
pad button is read as a level, so one let go before the step is missed.
`bindMouse`, `bindPadAxis` and the pad `-1`
for any connected pad cover the rest. `lastDevice` is the `GFX_DEVICE_` the
player used last, for showing the right prompts. A bind answers `false` for
an action, pad or mouse button out of range.

### Rumble

`gfxPadRumble(pad, low, high, ms)` asks pad `pad` to rumble from the end of
the step: `low` and `high` are the heavy and light motors' strengths, 0 to
1, and `ms` is held to `GFX_RUMBLE_MAX_MS` (10 seconds). A later ask
replaces it, and 0 stops it. A pad with no motors, or none connected, does
nothing; a pad index out of range answers `false`. In a browser it plays
through the pad's `vibrationActuator`, where the browser has one.

## A frame of pixels

`nish/gfx/framebuffer` is for a game that paints its own pixels, with
[`nish/raster`](browser-games.md#drawing-nishraster) or by hand.
`gfxPresent(width, height)` draws the first `width * height` pixels of
`GFX_FRAMEBUFFER` (`0xRRGGBB` each, a row at a time from the top), stretched
over the window, under the frame's sprites; `gfxPresentPixels(pixels, width,
height)` copies a frame of your own there first. Both answer `false`, and
draw nothing, for a side of 0, wider than 960 or taller than 540, wider or
taller than the window's device pixels, or a buffer shorter than the size.
`GFX_FRAMEBUFFER` holds 960 by 540 pixels whatever the window: a smaller
window takes a frame its own size, and a larger one stretches a 960 by 540
frame over it.

`gfxPresentPixels` lends your buffer, never copying it into
`GFX_FRAMEBUFFER`, wherever the runner can take it: natively under `runApp`,
and on a page that `nish/page/gfx` runs. There the frame may be as large as
the window's device pixels, past 960 by 540 (a 2560 by 1440 window takes a
2560 by 1440 frame), and its pixels go to the GPU during the call: natively
in bands of 16 rows through a small staging buffer, on a page straight from
your buffer's memory. So you may paint the next frame into the same buffer as
soon as it returns. A frame one pixel wider or taller than the window is
refused, and so is one past 960 by 8192 pixels in all, the most a GPU texture
is sure to hold: a 3840 by 2048 frame fits, a 3840 by 2160 one does not.
Anywhere else, a `wasm32-wasi` build for one, it copies into
`GFX_FRAMEBUFFER` as before and keeps its 960 by 540 limit.

## Your own shaders

`nish/gfx/pass` lets a game draw its own WGSL: into the scene under the
sprites, and after them in a chain of post passes that ends on the window.
`App` has three hooks for it, each null by default:

- `app.setup` runs once, after the GPU opens and before the first frame.
  Declare every target and shader there: `gfxTarget(width, height, format)`
  makes a fixed-size target, `gfxTargetScaled(divisor, format)` one that
  follows the scene's size divided by `divisor` (and is made again when the
  window is resized), and `gfxShader(wgsl, format)` a shader. Each answers
  an id, or -1 for a refused declaration. A game has at most 8 targets and
  32 shaders, 64 KiB of WGSL in all, and a side of 1 to 16384.
- `app.scene` runs each frame after `draw`. Its passes draw into the scene
  or its own targets. When one of them draws into the scene, the sprites
  are drawn over what it left; when none does, the sprites clear the scene
  first, as with no `scene` hook.
- `app.post` runs after the sprites are in the scene. Its passes read the
  scene, and `gfxPassPresent(target)` names the one the window shows (the
  scene unless it names another).

A frame runs `update` and `draw`, then `scene`, then the sprites, then
`post`; the presented target is stretched over the window, and the sprites
staged after `batch.overlay()` are drawn over it last, at the window's size.

In a hook, `gfxPass(target, load, r, g, b, a)` opens a pass into a target or
`GFX_TARGET_SCENE`, cleared to the colour with `GFX_LOAD_CLEAR` or kept with
`GFX_LOAD_KEEP`. `gfxBind(binding, target)` names the target binding 1, 2
or 3 samples, `gfxUniform(index, value)` sets float 0 to 31 of the next
draw's uniform block, and `gfxDraw(shader, vertexCount)` draws. A shader's
bindings are fixed, in group 0:

| Binding | What |
| --- | --- |
| 0 | a linear sampler |
| 1, 2, 3 | the targets `gfxBind` names, `texture_2d<f32>` |
| 4 | the uniform block, `var<uniform> u: array<vec4<f32>, 4>`, or `array<vec4<f32>, 8>` in a shader that reads floats 16 to 31 |
| 5 | a nearest sampler |
| 6 | the storage `gfxStorageBind` names, `var<storage, read>` |
| 7 | the frame's block that [`gfxFrameUniform`](#meshes) fills, `var<uniform> f: array<vec4<f32>, 64>` |
| 8 | the depth `gfxBindDepth` names, `texture_depth_2d` |
| 9 | the linear `sampler_comparison` that reads binding 8 |
| 10, 11, 12, 13 | the [images](gfx-images.md) `gfxBindImage` names, `texture_2d_array<f32>` |
| 14 | a linear sampler that repeats |
| 15 | the joints [`gfxSkinPose`](gfx-characters.md) fills, which `WGSL_SKIN` declares |

Its entries are `vs` and `fs`, and it writes the format it was declared
with. A full-target triangle needs no vertex buffer:

```ts
import { App, runApp } from "nish/gfx"
import { GFX_FORMAT_SCENE, GFX_LOAD_CLEAR, GFX_TARGET_SCENE, gfxDraw, gfxPass, gfxPassHeight, gfxPassWidth, gfxShader, gfxUniform } from "nish/gfx/pass"

const SKY: string = `
@group(0) @binding(4) var<uniform> u: array<vec4<f32>, 4>;
@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4<f32> {
  let x = f32((i << 1u) & 2u);
  let y = f32(i & 2u);
  return vec4<f32>(x * 2.0 - 1.0, 1.0 - y * 2.0, 0.0, 1.0);
}
@fragment fn fs(@builtin(position) p: vec4<f32>) -> @location(0) vec4<f32> {
  return vec4<f32>(0.2, 0.4, p.y / u[0].y, 1.0);
}
`
const IDS = new Int32Array(1)
const BLACK: f64 = 0.0
const OPAQUE: f64 = 1.0

const draw = (alpha: f64): void => {}

const setup = (): void => {
  IDS[0] = gfxShader(SKY, GFX_FORMAT_SCENE)
}

const scene = (alpha: f64): void => {
  gfxPass(GFX_TARGET_SCENE, GFX_LOAD_CLEAR, BLACK, BLACK, BLACK, OPAQUE)
  gfxUniform(0, toF64(gfxPassWidth()))
  gfxUniform(1, toF64(gfxPassHeight()))
  gfxDraw(IDS[0], 3)
}

export const main = (): i32 => {
  const app = new App(draw)
  app.setup = setup
  app.scene = scene
  return runApp(app)
}
```

A record the pass API refuses answers false (or -1) and marks the frame not
ready: a draw with no pass open, of a shader that did not compile or whose
format is not its target's, of 0 or more than 65536 vertices, or sampling
the target its own pass draws into; a bind past 1 to 3; or a frame past
2,048 records or 512 draws. A frame that is not ready draws none of its
passes: the sprites go into a cleared scene and the window shows it.
`gfxPassesReady()` says whether this frame's passes will be drawn.

WGSL that does not compile does not end the game: the shader is dead, a draw
of it marks the frame not ready, and `gfxShaderError(shader)` reads the
device's message (it allocates, so read it once). It answers `""` for a
shader that compiled, and `GFX_SHADER_UNDECLARED` (`"no such shader"`) for
an id below 0, past the last shader, or never declared.

A target or shader past the caps answers -1 from `gfxTarget` or
`gfxShader`. The runner keeps 16 bind groups, one for each set of targets,
storage, depth and [images](gfx-images.md) that a draw binds, made the first
frame a draw binds them;
`gfxPassGroupsRebuilt()` counts the groups the last frame made, so a
steady chain reads 0 after its first frame, and a frame that binds more
than 16 sets makes some again every frame.

Under `app.dynamicResolution` the frame draws only the top left
`gfxPassScale()` of each side of the scene and of every scaled target. A
pass into either draws through a viewport over that part, so `p.xy` and
`gfxPassWidth()` times the scale agree, and the texels past it keep what an
earlier, larger frame left there. A shader that samples one of those
targets scales its coordinates by the scale and clamps them to that part,
or a blur bleeds the stale texels in. With `u[0]` holding the width, the
height and `gfxPassScale()`:

```wgsl
let edge = (u[0].xy * u[0].z - vec2<f32>(0.5)) / u[0].xy;
let uv = clamp(p.xy / u[0].xy, vec2<f32>(0.0), edge);
```

A fixed target is drawn whole, whatever the scale.

### Bright colours and depth

A target declared `GFX_FORMAT_RGBA16F` holds half floats, not 8-bit colour, so
a shader can write a value above 1.0 into it and a later pass reads that value
back: a glow that is brighter than white before a tone-mapping pass brings it
into range. It is sampled linearly and blended like any other target. A
shader that draws into one is declared with the same format. The scene and
the window stay 8-bit, so the last pass of a chain draws into
`GFX_FORMAT_SCENE`.

`gfxTargetDepth(width, height, format)` and
`gfxTargetScaledDepth(divisor, format)` declare a target with a depth
attachment of its own size. `gfxShaderDepth(wgsl, format, blend, depth)`
declares a shader with one of three depth modes:

- `GFX_DEPTH_OFF`: no test and no write, what `gfxShader` and
  `gfxShaderBlend` declare. It draws into any target, with depth or without.
- `GFX_DEPTH_TEST`: a fragment is drawn only where its depth is less than
  the depth already there, and leaves that depth as it was. It suits
  additive particles behind solid geometry.
- `GFX_DEPTH_TEST_WRITE`: the same test, and a fragment that passes writes
  its depth.

The depth is the `z` of the position the vertex stage returns, 0.0 nearest
and 1.0 farthest. A pass opened with `GFX_LOAD_CLEAR` clears depth to 1.0,
and one opened with `GFX_LOAD_KEEP` keeps it.

```ts
app.setup = (): void => {
  IDS[0] = gfxTargetScaledDepth(1, GFX_FORMAT_RGBA16F)
  IDS[1] = gfxShaderDepth(SOLID, GFX_FORMAT_RGBA16F, GFX_BLEND_NONE, GFX_DEPTH_TEST_WRITE)
  IDS[2] = gfxShaderDepth(SPARKS, GFX_FORMAT_RGBA16F, GFX_BLEND_ADD, GFX_DEPTH_TEST)
  IDS[3] = gfxShader(TONEMAP, GFX_FORMAT_SCENE)
}
```

A draw of a depth-testing shader into a target with no depth, the scene
among them, is refused: `gfxDraw` answers false and the frame is not ready.
`gfxShaderDepth` answers -1 for a depth mode it does not know.

A frame's records go into fixed tables, the targets and pipelines are made
before the first frame, and a bind group is made the first frame a draw binds
it, so the passes allocate nothing in your program. In a browser, `nish/page/gfx` draws the same records on WebGPU and refuses the
same frames.

### Meshes

`nish/gfx/mesh` draws indexed triangle meshes, many copies of one mesh in a
single draw. `GfxShaderDesc` describes a shader that reads vertices, and three
functions do the rest:

```ts
import { App, runApp } from "nish/gfx"
import { GFX_CULL_BACK, GFX_MESH_INSTANCES, GFX_VERTEX_F32X3, GFX_VERTEX_F32X4, GfxShaderDesc, gfxDrawMesh, gfxFrameUniform, gfxMesh, gfxShaderFrom } from "nish/gfx/mesh"
import { GFX_FORMAT_SCENE, GFX_LOAD_CLEAR, GFX_TARGET_SCENE, gfxPass } from "nish/gfx/pass"

const TILES: string = `
@group(0) @binding(7) var<uniform> f: array<vec4<f32>, 64>;
@vertex fn vs(@location(0) corner: vec3<f32>, @location(1) at: vec4<f32>) -> @builtin(position) vec4<f32> {
  return vec4<f32>(corner.xy * at.w + at.xy + f[0].xy, corner.z, 1.0);
}
@fragment fn fs() -> @location(0) vec4<f32> {
  return vec4<f32>(0.9, 0.6, 0.2, 1.0);
}
`
const IDS = new Int32Array(2)
const COUNT: i32 = 10
const BLACK: f64 = 0.0
const OPAQUE: f64 = 1.0

const draw = (alpha: f64): void => {}

const setup = (): void => {
  const tiles = new GfxShaderDesc(TILES)
  tiles.format = GFX_FORMAT_SCENE
  tiles.vertexStride = 12 // bytes from one vertex to the next
  tiles.attribute(GFX_VERTEX_F32X3, 0, 0) // format, byte, @location
  tiles.instanceStride = 16 // a place, and a size in w
  tiles.instanceAttribute(GFX_VERTEX_F32X4, 0, 1)
  tiles.cull = GFX_CULL_BACK
  IDS[0] = gfxShaderFrom(tiles)
  const quad: Float32Array = [-1.0, -1.0, 0.0, 1.0, -1.0, 0.0, 1.0, 1.0, 0.0, -1.0, 1.0, 0.0]
  IDS[1] = gfxMesh(quad, [0, 1, 2, 0, 2, 3])
}

const scene = (alpha: f64): void => {
  for (let i: i32 = 0; i < COUNT; i++) {
    GFX_MESH_INSTANCES[i * 4] = toF32(toF64(i) * 0.18 - 0.8)
    GFX_MESH_INSTANCES[i * 4 + 1] = toF32(0.0)
    GFX_MESH_INSTANCES[i * 4 + 3] = toF32(0.07)
  }
  gfxFrameUniform(1, 0.25)
  gfxPass(GFX_TARGET_SCENE, GFX_LOAD_CLEAR, BLACK, BLACK, BLACK, OPAQUE)
  gfxDrawMesh(IDS[0], IDS[1], 0, COUNT)
}

export const main = (): i32 => {
  const app = new App(draw)
  app.setup = setup
  app.scene = scene
  return runApp(app)
}
```

- `gfxMesh(vertices, indices)` sends a mesh to the GPU and answers its id. Call
  it in `setup`: a mesh declared by a later frame is drawn too, but that frame
  then makes the mesh's GPU copy, and natively the first one of all also makes
  what the instances cross in. A program holds up to 1,024 meshes, with 128 MiB of vertices
  and 64 MiB of indices between them, at 2 bytes an index. An index is at most
  65,535, so a mesh has at most 65,536 vertices: split a larger one.
- Nish keeps no copy of a mesh. Build and send each large one in a function of
  its own, and its arrays are freed when that function returns. The memory you
  give a page with `--memory` then has to fit the largest mesh, not all of them.
- `GFX_MESH_INSTANCES` is an array of 65,536 floats. Fill it in place each
  frame, four floats an instance in the shader above. The runner sends the part
  the frame's draws read to the GPU in one write.
- `gfxDrawMesh(shader, mesh, first, count)` draws `count` instances, starting
  at instance `first`. It goes into the open pass, so `gfxPass`, `gfxBind` and
  `gfxUniform` work as they do for `gfxDraw`, and it counts as one of the
  frame's 512 draws.
- `gfxFrameUniform(index, value)` sets float 0 to 255 of a block that every
  draw of the frame shares: `@binding(7) var<uniform> f: array<vec4<f32>, 64>`.
  Put the camera and the lights there.

`cull` is `GFX_CULL_NONE` unless you set it. A triangle whose corners run
counter-clockwise on the target faces the viewer: `GFX_CULL_BACK` skips the
triangles that face away, which is half of a closed shape, and
`GFX_CULL_FRONT` skips the ones that face the viewer. The descriptor's
`format`, `blend` and `depth` take the values `gfxShaderDepth` takes, and
`format` also takes `GFX_FORMAT_NONE`, for a shader that draws depth alone.
`vertex` and `fragment` name the entries, `vs` and `fs` unless you set them.
Two descriptors with the same WGSL share one compiled module, so a source can
hold several pairs of entries.

`gfxShaderFrom` answers -1 for an attribute that does not fit its stride, a
location used twice, or a format or cull mode it does not know. `gfxMesh`
answers -1 for an index below 0, past 65,535 or not below the number of floats
in the vertices, for a mesh with no vertices or no indices, for one past the
limits above, and when there is no GPU to send it to. A page whose game sets
neither `scene` nor `post` has none for meshes, so `gfxMesh` answers -1 there.

`gfxMesh` does not know the stride the mesh will be drawn with, so an index past
the last vertex is `gfxDrawMesh`'s to refuse. It answers false, and the frame is
not ready, for a mesh with fewer vertices at the shader's stride than its indices
name, for a shader with no vertex layout or that did not compile, and for
instances past `GFX_MESH_INSTANCES`.

`bench/realtime/scene.ts` is a whole program: 450 boxes and 100 walking figures
made of 8 meshes, in 20 instanced draws. Each is drawn twice, once for depth and
once for colour, so a frame holds 40 draws.

#### A mesh that changes every frame

`gfxMeshMoving` declares a mesh whose vertices you write again, for cloth, a
ribbon, water or a trail, and `gfxMeshWrite` writes them. This ribbon waves, and
it grows to its full length over the first 128 frames:

<!-- nish:ok -->
```ts
import { App, runApp } from "nish/gfx"
import { GFX_VERTEX_F32X3, GfxShaderDesc, gfxDrawMesh, gfxMeshMoving, gfxMeshWrite, gfxShaderFrom } from "nish/gfx/mesh"
import { GFX_FORMAT_SCENE, GFX_LOAD_CLEAR, GFX_TARGET_SCENE, gfxPass } from "nish/gfx/pass"

const CLOTH: string = `
@vertex fn vs(@location(0) corner: vec3<f32>) -> @builtin(position) vec4<f32> {
  return vec4<f32>(corner, 1.0);
}
@fragment fn fs() -> @location(0) vec4<f32> {
  return vec4<f32>(0.9, 0.3, 0.3, 1.0);
}
`
const SEGMENTS: i32 = 32
const RIBBON = new Float32Array(198) // 33 pairs of corners, 3 floats each
const IDS = new Int32Array(2)
const FRAMES = new Float64Array(1)
const BLACK: f64 = 0.0
const OPAQUE: f64 = 1.0

const draw = (alpha: f64): void => {}

const setup = (): void => {
  const cloth = new GfxShaderDesc(CLOTH)
  cloth.format = GFX_FORMAT_SCENE
  cloth.vertexStride = 12
  cloth.attribute(GFX_VERTEX_F32X3, 0, 0)
  IDS[0] = gfxShaderFrom(cloth)
  const indices = new Int32Array(192) // two triangles a segment
  for (let i: i32 = 0; i < SEGMENTS; i++) {
    const top: i32 = i * 2
    indices[i * 6] = top
    indices[i * 6 + 1] = top + 1
    indices[i * 6 + 2] = top + 2
    indices[i * 6 + 3] = top + 1
    indices[i * 6 + 4] = top + 3
    indices[i * 6 + 5] = top + 2
  }
  IDS[1] = gfxMeshMoving(toI32(RIBBON.length), indices)
}

const wave = (frame: f64): void => {
  const shown: i32 = toI32(Math.min(frame / 4.0, toF64(SEGMENTS)))
  for (let i: i32 = 0; i <= SEGMENTS; i++) {
    // Past the end every corner is the same point, so nothing is drawn there.
    const at: i32 = Math.min(i, shown)
    const x: f64 = toF64(at) * 0.05 - 0.8
    const y: f64 = Math.sin(toF64(at) * 0.3 + frame * 0.1) * 0.2
    const half: f64 = i > shown ? 0.0 : 0.1
    RIBBON[i * 6] = toF32(x)
    RIBBON[i * 6 + 1] = toF32(y + half)
    RIBBON[i * 6 + 3] = toF32(x)
    RIBBON[i * 6 + 4] = toF32(y - half)
  }
}

const scene = (alpha: f64): void => {
  FRAMES[0] += 1.0
  wave(FRAMES[0])
  gfxMeshWrite(IDS[1], 0, RIBBON, toI32(RIBBON.length))
  gfxPass(GFX_TARGET_SCENE, GFX_LOAD_CLEAR, BLACK, BLACK, BLACK, OPAQUE)
  gfxDrawMesh(IDS[0], IDS[1], 0, 1)
}

export const main = (): i32 => {
  const app = new App(draw)
  app.setup = setup
  app.scene = scene
  return runApp(app)
}
```

- `gfxMeshMoving(floats, indices)` makes room for that many floats, all 0 until
  you write them. The triangles stay as you declare them. It takes one of the
  same 1,024 ids as `gfxMesh`, counts against the same limits, and answers -1
  for the same reasons.
- `gfxMeshWrite(mesh, to, data, count)` writes the first `count` floats of
  `data` from float `to` of the mesh. What you do not write keeps its floats, so
  you can write only the part that changed.
- A write lands before every draw of its frame, also one you called before it.
  Of two writes to one place, every draw of the frame shows the second. To draw
  a ribbon twice in two shapes, declare two meshes.
- A draw takes all of a mesh's triangles. To show fewer, move the corners of the
  rest to one point, as the ribbon does past its end.
- A write of a whole array of up to 65,536 floats, or of part of an array up to
  1,024 floats, allocates nothing. A longer one is copied through temporary
  memory, 65,536 floats at a time, each freed in the call.
- A few large writes cost a page less than many small ones. On a page built with
  two memories, the default, every call to the page copies the module's storage
  out and back, and each write makes at least one.

`gfxMeshWrite` answers false for a mesh `gfxMeshMoving` did not declare, for a
`to` below 0, for a `count` below 1 or past the end of `data`, and for floats
past the mesh's end. When that happens in `scene` or `post`, the frame is not
ready either. Anywhere else, such as in `update` or `draw`, the answer is the
only sign, so check it there.

A mesh whose corners follow a skeleton, so that one draw holds many characters
in poses of their own, is in [Characters that move on a skeleton](gfx-characters.md).

### Depth formats and a depth pre-pass

A shader of `gfxShaderDepth` that tests depth always tests for less, in 24-bit
depth cleared to 1.0. A descriptor chooses the format and the test, and
`gfxPassDepth` the value a pass clears to. `GfxTargetDesc` describes a target,
and `GfxShaderDesc` has fields for a shader's depth:

| Field | Values |
| --- | --- |
| `GfxTargetDesc.depthFormat` | `GFX_FORMAT_DEPTH24`, `GFX_FORMAT_DEPTH32F`, or 0 for no depth |
| `GfxTargetDesc.format` | a colour format, or `GFX_FORMAT_NONE` for depth alone |
| `depthFormat` | the depth format of the target the shader draws into |
| `depthCompare` | `GFX_COMPARE_LESS`, `EQUAL`, `LESS_EQUAL`, `GREATER`, `GREATER_EQUAL` or `ALWAYS`, against the depth already there |
| `depthWrite` | whether a fragment that passes writes its depth |
| `depthBias`, `depthBiasSlope` | added to each fragment's depth: a constant, and a multiple of the triangle's slope |
| `fragment = ""` | no fragment entry: the shader draws depth and leaves colour alone |

This program uses them for two common things at once. Its depth is reversed:
1.0 is nearest and 0.0 is farthest, which with 32-bit depth keeps far surfaces
from flickering through each other. `gfxPassDepth(0.0)`, called straight after
`gfxPass`, clears the depth to the far end, and the compare is
`GFX_COMPARE_GREATER`. It also draws the scene twice. The first draw is depth
only. The second colours only the fragment that won, with `GFX_COMPARE_EQUAL`,
so a costly fragment stage runs once a pixel however many shapes overlap there.

```ts
import { App, runApp } from "nish/gfx"
import { GFX_MESH_INSTANCES, GFX_VERTEX_F32X3, GFX_VERTEX_F32X4, GfxShaderDesc, gfxDrawMesh, gfxMesh, gfxShaderFrom } from "nish/gfx/mesh"
import { GFX_COMPARE_EQUAL, GFX_COMPARE_GREATER, GFX_FORMAT_DEPTH32F, GFX_LOAD_CLEAR, GfxTargetDesc, gfxPass, gfxPassDepth, gfxPassPresent, gfxTargetWith } from "nish/gfx/pass"

const CARDS: string = `
struct Out { @invariant @builtin(position) at: vec4<f32>, @location(0) shade: f32 }
@vertex fn vs(@location(0) corner: vec3<f32>, @location(1) at: vec4<f32>) -> Out {
  return Out(vec4<f32>(corner.xy * 0.3 + at.xy, at.z, 1.0), at.w);
}
@fragment fn fs(in: Out) -> @location(0) vec4<f32> {
  return vec4<f32>(in.shade, 0.5, 1.0 - in.shade, 1.0);
}
`
const IDS = new Int32Array(4)
const COUNT: i32 = 5
const FAR: f64 = 0.0
const BLACK: f64 = 0.0
const OPAQUE: f64 = 1.0

const cards = (colour: boolean): i32 => {
  const desc = new GfxShaderDesc(CARDS)
  desc.vertexStride = 12
  desc.attribute(GFX_VERTEX_F32X3, 0, 0)
  desc.instanceStride = 16
  desc.instanceAttribute(GFX_VERTEX_F32X4, 0, 1)
  desc.depthFormat = GFX_FORMAT_DEPTH32F
  desc.depthCompare = colour ? GFX_COMPARE_EQUAL : GFX_COMPARE_GREATER
  desc.depthWrite = !colour
  desc.fragment = colour ? "fs" : ""
  return gfxShaderFrom(desc)
}

const draw = (alpha: f64): void => {}

const setup = (): void => {
  const target = new GfxTargetDesc() // the scene's size and format
  target.depthFormat = GFX_FORMAT_DEPTH32F
  IDS[0] = gfxTargetWith(target)
  IDS[1] = cards(false)
  IDS[2] = cards(true)
  const quad: Float32Array = [-1.0, -1.0, 0.0, 1.0, -1.0, 0.0, 1.0, 1.0, 0.0, -1.0, 1.0, 0.0]
  IDS[3] = gfxMesh(quad, [0, 1, 2, 0, 2, 3])
}

const scene = (alpha: f64): void => {
  for (let i: i32 = 0; i < COUNT; i++) {
    GFX_MESH_INSTANCES[i * 4] = toF32(toF64(i) * 0.25 - 0.5)
    GFX_MESH_INSTANCES[i * 4 + 1] = toF32(0.0)
    GFX_MESH_INSTANCES[i * 4 + 2] = toF32(0.9 - toF64(i) * 0.1) // the first is nearest
    GFX_MESH_INSTANCES[i * 4 + 3] = toF32(toF64(i) * 0.2)
  }
  gfxPass(IDS[0], GFX_LOAD_CLEAR, BLACK, BLACK, BLACK, OPAQUE)
  gfxPassDepth(FAR)
  gfxDrawMesh(IDS[1], IDS[3], 0, COUNT) // depth alone
  gfxDrawMesh(IDS[2], IDS[3], 0, COUNT) // colour where the depth is equal
  gfxPassPresent(IDS[0])
}

export const main = (): i32 => {
  const app = new App(draw)
  app.setup = setup
  app.scene = scene
  return runApp(app)
}
```

An equal compare needs both draws to work out the same depth to the last bit.
Give the two shaders the same source and vertex entry, and mark the position
`@invariant` as above. If one of them is not, parts of the shape go missing.

A positive `depthBias` raises the depth. That is away from the viewer, or
towards them in reversed depth, so a decal or a shadow map changes its sign.

A target with no colour, for a shadow map or a pre-pass of its own, takes only
shaders with `format = GFX_FORMAT_NONE` and `fragment = ""`. It has no colour
to bind or present. With `sampled` set, its depth can be bound instead, as the
next section shows.

`gfxTargetWith` and `gfxShaderFrom` answer -1 for a format or compare they do
not know, for a compare, write or bias with no `depthFormat`, for a
`depthFormat` in a descriptor that also sets `depth`, and for a shader with
neither a fragment entry nor depth. `gfxPassDepth` answers false, and the
frame is not ready, for a value outside 0 to 1, for a target with no depth, for
a pass opened with `GFX_LOAD_KEEP`, and after the pass's first draw. A draw is
refused in the same way when the shader has a depth format that is not its
target's. The older `depth` field stands for 24-bit depth: a shader that sets it
to anything but `GFX_DEPTH_OFF` draws only into a `GFX_FORMAT_DEPTH24` target. A
shader with no `depthFormat` and `depth` off draws into any target of its colour
format, with depth or without, and neither tests nor writes that depth.

### Shadows and an antialiased window

A shadow map is the depth of the scene as the light sees it. Describe a target
with a `depthFormat` and `sampled = true`, draw the shapes that cast shadows
into it, then call `gfxBindDepth(target)` in a later pass. The draws after it
read the map at two fixed bindings:

```wgsl
@group(0) @binding(8) var map: texture_depth_2d;
@group(0) @binding(9) var nearer: sampler_comparison;
```

`textureSampleCompareLevel(map, nearer, uv, depth)` answers 1.0 where `depth` is
no farther than the map's and 0.0 where something is nearer to the light. It
compares four texels and blends the answers, so a shadow's edge is soft over
one texel. `gfxBindDepth(-1)` takes the map away.

The passes of the sections above end in a texture that the runner copies into
the window. A pass on `GFX_TARGET_WINDOW` draws into the window itself, which
saves that copy and can take four samples a pixel to smooth the edges of
shapes. `App` says what the window has, and is read once, by `runApp`:

| Field of `App` | Values |
| --- | --- |
| `windowSamples` | 1, or 4 to smooth edges |
| `windowDepth` | `GFX_FORMAT_DEPTH24`, `GFX_FORMAT_DEPTH32F`, or 0 for no depth |
| `windowSrgb` | true when the shaders write linear light, which the GPU then blends and encodes |

A shader for the window sets `format = GFX_FORMAT_WINDOW`, and its `depthFormat`
is `windowDepth` or 0. It leaves `samples` at 1: the runner fills in the
window's own count.

Not every GPU driver can encode for a native window. After `setup`, `runApp`
sets `app.windowSrgb` to whether the GPU encodes what the window's shaders
write, so where it reads false the shader has to encode the colour itself. A
page's window can always encode. A native program that declares no shader for
the window gets no encoding, and the colour its window pass clears to is stored
as given.

This program draws a floor and two boxes twice: from the sun into the map, then
from the eye into the window. It exports `start` and its hooks, so the same file
runs [in a browser](#in-a-browser).

```ts
import { App, runApp } from "nish/gfx"
import { GFX_MESH_INSTANCES, GFX_VERTEX_F32X3, GfxShaderDesc, gfxDrawMesh, gfxMesh, gfxShaderFrom } from "nish/gfx/mesh"
import { GFX_COMPARE_LESS, GFX_FORMAT_DEPTH32F, GFX_FORMAT_NONE, GFX_FORMAT_WINDOW, GFX_LOAD_CLEAR, GFX_TARGET_WINDOW, GfxTargetDesc, gfxBindDepth, gfxPass, gfxTargetWith } from "nish/gfx/pass"

const BOXES: string = `
@group(0) @binding(8) var map: texture_depth_2d;
@group(0) @binding(9) var nearer: sampler_comparison;
// Where the sun sees a point: straight down, sheared by the sun's slant.
fn sunlit(p: vec3<f32>) -> vec4<f32> {
  return vec4<f32>((p.xz + p.y * vec2<f32>(0.6, 0.3)) / 5.0, (4.0 - p.y) / 5.0, 1.0);
}
struct Out { @builtin(position) at: vec4<f32>, @location(0) world: vec3<f32>, @location(1) paint: vec3<f32> }
@vertex fn sun(@location(0) corner: vec3<f32>, @location(1) middle: vec3<f32>, @location(2) half: vec3<f32>) -> @builtin(position) vec4<f32> {
  return sunlit(middle + corner * half);
}
@vertex fn vs(@location(0) corner: vec3<f32>, @location(1) middle: vec3<f32>, @location(2) half: vec3<f32>, @location(3) paint: vec3<f32>) -> Out {
  let world = middle + corner * half;
  let q = world - vec3<f32>(0.0, 4.0, 6.0); // from the eye, which looks down at the middle
  let far = -0.555 * q.y - 0.832 * q.z;
  return Out(vec4<f32>(q.x, (0.832 * q.y - 0.555 * q.z) * 1.78, (far - 1.0) * 1.1, far), world, paint);
}
@fragment fn fs(in: Out) -> @location(0) vec4<f32> {
  let s = sunlit(in.world);
  let uv = vec2<f32>(0.5 + s.x * 0.5, 0.5 - s.y * 0.5);
  let lit = textureSampleCompareLevel(map, nearer, uv, s.z - 0.01);
  return vec4<f32>(in.paint * (0.25 + 0.75 * lit), 1.0);
}
`
const IDS = new Int32Array(4)
const FLOATS: i32 = 9
const COUNT: i32 = 3
/** The floor, then two boxes: the middle, the half sides and the colour of each. */
const PLACES: readonly f64[] = [
  0.0, -0.1, 0.0, 4.0, 0.1, 4.0, 0.6, 0.6, 0.55,
  -1.0, 0.6, 0.0, 0.5, 0.6, 0.5, 0.8, 0.2, 0.1,
  1.2, 1.4, 0.5, 0.7, 0.2, 0.4, 0.1, 0.3, 0.8,
]

const boxes = (sun: boolean): i32 => {
  const desc = new GfxShaderDesc(BOXES)
  desc.vertexStride = 12
  desc.attribute(GFX_VERTEX_F32X3, 0, 0)
  desc.instanceStride = FLOATS * 4
  desc.instanceAttribute(GFX_VERTEX_F32X3, 0, 1)
  desc.instanceAttribute(GFX_VERTEX_F32X3, 12, 2)
  desc.instanceAttribute(GFX_VERTEX_F32X3, 24, 3)
  desc.vertex = sun ? "sun" : "vs"
  desc.fragment = sun ? "" : "fs"
  desc.format = sun ? GFX_FORMAT_NONE : GFX_FORMAT_WINDOW
  desc.depthFormat = GFX_FORMAT_DEPTH32F
  desc.depthCompare = GFX_COMPARE_LESS
  desc.depthWrite = true
  return gfxShaderFrom(desc)
}

export const draw = (alpha: f64): void => {}

export const setup = (): void => {
  const map = new GfxTargetDesc()
  map.width = 1024
  map.height = 1024
  map.format = GFX_FORMAT_NONE
  map.depthFormat = GFX_FORMAT_DEPTH32F
  map.sampled = true // so gfxBindDepth takes it
  IDS[0] = gfxTargetWith(map)
  IDS[1] = boxes(true)
  IDS[2] = boxes(false)
  // The corners of a box from -1 to 1, then two triangles a side.
  const corners: Float32Array = [-1.0, -1.0, -1.0, 1.0, -1.0, -1.0, 1.0, 1.0, -1.0, -1.0, 1.0, -1.0, -1.0, -1.0, 1.0, 1.0, -1.0, 1.0, 1.0, 1.0, 1.0, -1.0, 1.0, 1.0]
  IDS[3] = gfxMesh(corners, [0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7, 0, 1, 5, 0, 5, 4, 3, 2, 6, 3, 6, 7, 0, 3, 7, 0, 7, 4, 1, 2, 6, 1, 6, 5])
}

export const scene = (alpha: f64): void => {
  for (let i: i32 = 0; i < PLACES.length; i++) {
    GFX_MESH_INSTANCES[i] = toF32(PLACES[i])
  }
  gfxPass(IDS[0], GFX_LOAD_CLEAR, 0.0, 0.0, 0.0, 1.0) // the map: depth alone, from the sun
  gfxDrawMesh(IDS[1], IDS[3], 0, COUNT)
  gfxPass(GFX_TARGET_WINDOW, GFX_LOAD_CLEAR, 0.2, 0.4, 0.7, 1.0)
  gfxBindDepth(IDS[0])
  gfxDrawMesh(IDS[2], IDS[3], 0, COUNT)
}

export const start = (): i32 => {
  const app = new App(draw)
  app.windowSamples = 4
  app.windowDepth = GFX_FORMAT_DEPTH32F
  app.windowSrgb = true // the shader writes linear light
  app.setup = setup
  app.scene = scene
  return runApp(app)
}

export const main = (): i32 => start()
```

The shader compares against `s.z - 0.01`, a little nearer to the sun than the
surface. Without it a lit surface shades itself in stripes. `depthBias` and
`depthBiasSlope` on the shader that draws the map do the same.

A target with a size of its own keeps what it holds until a pass clears it, and
a resized window does not change that. When nothing in the map moves, draw it in
one frame and leave its pass out of the ones after. A target that follows the
scene's size is made again, empty, when a resize changes that size. A frame that
is not ready, or whose window is minimised, draws none of its passes, so a map
recorded only then stays empty. Drawing it every frame, as here, is always safe.

A frame that draws into the window has these limits:

- Its first pass on `GFX_TARGET_WINDOW` clears. Later ones may keep, and draw
  over what is there.
- It does not draw into `GFX_TARGET_SCENE`, bind the scene or call
  `gfxPassPresent`.
- It is drawn at the window's full size, whatever `dynamicResolution` says. On a
  page, a lower `maxPixelRatio` draws fewer pixels. Natively that setting does
  nothing.
- `gfxPassScale()` can still be below 1 in a frame that draws into the window, and
  the scaled targets are then drawn at that scale.
- Sprites and the overlay are drawn on top, and are not smoothed by the four
  samples.
- The scene's texture still takes its memory.

An ordinary target takes four samples too, with `GfxTargetDesc.samples = 4` and
the same `samples` on each shader that draws into it. Its colour can be bound
and presented as usual. Its depth cannot be `sampled`.

`runApp` answers 1 for a `windowSamples` or `windowDepth` it does not know. A
native program then opens no window. A page still runs, with one sample in place
of the unknown count and no depth in place of the unknown format.
`gfxTargetWith` and `gfxShaderFrom` answer -1 for `samples` other than 1 or 4,
and `gfxTargetWith` for `sampled` with no depth or with four samples.
`gfxBindDepth` answers false, and the frame is not ready, for a target that is
not `sampled`. A draw does the same when the depth it reads is its own pass's,
when its shader's `samples` are not the target's, and when a shader of
`GFX_FORMAT_WINDOW` draws into another target or another shader into the window.
So does a call that breaks one of the first two limits above.

## Compute on the GPU

A game can step a simulation on the GPU each frame and draw it from there,
with nothing read back. In `app.setup`, `gfxStorage(bytes)` declares a
storage buffer, zeroed, of 1 to 134,217,728 bytes (up to 8 of them), and
`gfxCompute(wgsl, entry)` a compute shader: the `@compute` entry `entry` of
a WGSL module (up to 8). Two entries of one module, a `seed` and a `step`,
are two calls and two ids over the same storage. A compute shader's
bindings are fixed, in group 0: storage `i` at `@binding(i)` as
`var<storage, read_write>` for every storage the game declared, and the
uniform block at `@binding(8)`.

In `scene`, `gfxDispatch(compute, x, y, z)` records a dispatch of 1 to
65535 workgroups an axis, before the frame's first `gfxPass`. The runner
runs every dispatch of the frame, in the order recorded, before any pass,
so the frame's draws read what they wrote. Each dispatch reads the uniform
block as `gfxUniform` left it at that dispatch, never a draw's, and counts
against the 512 draws a frame.

To draw it, `gfxStorageBind(storage)` names the storage the next draws
read at binding 6, in the vertex stage, the fragment stage or both, and `gfxDrawInstanced(shader, vertexCount, instances)`
draws `vertexCount` vertices once for each of 1 to 4,194,304 instances. A
shader reads its own element by `@builtin(instance_index)`, with no vertex
buffer: a quad is 6 vertices an instance. Declare it with
`gfxShaderBlend(wgsl, format, GFX_BLEND_ADD)` and overlapping instances add
up (source one, destination one, for colour and alpha), in any order. The
workgroups and the instances can change from frame to frame, and nothing
allocates.

<!-- nish:ok -->
```ts
import { App, runApp } from "nish/gfx"
import {
  GFX_BLEND_ADD,
  GFX_FORMAT_SCENE,
  GFX_LOAD_CLEAR,
  GFX_TARGET_SCENE,
  gfxCompute,
  gfxDispatch,
  gfxDrawInstanced,
  gfxPass,
  gfxShaderBlend,
  gfxStorage,
  gfxStorageBind,
  gfxUniform,
} from "nish/gfx/pass"

const COUNT: i32 = 4096
const SIM: string = `
@group(0) @binding(0) var<storage, read_write> parts: array<vec4<f32>>;
@group(0) @binding(8) var<uniform> u: array<vec4<f32>, 4>;
@compute @workgroup_size(64) fn step(@builtin(global_invocation_id) id: vec3<u32>) {
  let i = id.x;
  let a = f32(i) * 0.01 + u[0].x;
  parts[i] = vec4<f32>(cos(a) * f32(i) / 4096.0, sin(a) * f32(i) / 4096.0, 0.0, 1.0);
}
`
const DOTS: string = `
@group(0) @binding(6) var<storage, read> parts: array<vec4<f32>>;
@vertex fn vs(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> @builtin(position) vec4<f32> {
  var corners = array<vec2<f32>, 6>(
    vec2<f32>(0.0, 0.0), vec2<f32>(1.0, 0.0), vec2<f32>(0.0, 1.0),
    vec2<f32>(0.0, 1.0), vec2<f32>(1.0, 0.0), vec2<f32>(1.0, 1.0)
  );
  return vec4<f32>(parts[i].xy + corners[v] * 0.004, 0.0, 1.0);
}
@fragment fn fs() -> @location(0) vec4<f32> {
  return vec4<f32>(0.05, 0.03, 0.01, 1.0);
}
`
const IDS = new Int32Array(3)
const TIME = new Float64Array(1)
const BLACK: f64 = 0.0
const OPAQUE: f64 = 1.0
const TICK: f64 = 0.01

const draw = (alpha: f64): void => {}

const setup = (): void => {
  IDS[0] = gfxStorage(COUNT * 16)
  IDS[1] = gfxCompute(SIM, "step")
  IDS[2] = gfxShaderBlend(DOTS, GFX_FORMAT_SCENE, GFX_BLEND_ADD)
}

const scene = (alpha: f64): void => {
  TIME[0] = TIME[0] + TICK
  gfxUniform(0, TIME[0])
  gfxDispatch(IDS[1], COUNT / 64, 1, 1)
  gfxPass(GFX_TARGET_SCENE, GFX_LOAD_CLEAR, BLACK, BLACK, BLACK, OPAQUE)
  gfxStorageBind(IDS[0])
  gfxDrawInstanced(IDS[2], 6, COUNT)
}

export const main = (): i32 => {
  const app = new App(draw)
  app.setup = setup
  app.scene = scene
  return runApp(app)
}
```

A storage of 0 bytes or past the cap, and a compute shader with an empty
source or entry, answer -1. A dispatch after the frame's first `gfxPass`,
of a compute shader that did not compile, or with 0 or too many
workgroups; a draw of 0 or more than 4,194,304 instances; and a bind of a
storage never declared answer false and mark the frame not ready, as the
other refusals do. WGSL that does not compile marks the compute shader
dead, and `gfxComputeError(compute)` reads why, as `gfxShaderError` does
for a shader; it answers `GFX_COMPUTE_UNDECLARED` (`"no such compute
shader"`) for an id never declared. In a browser, `nish/page/gfx` runs the
same dispatches on WebGPU and refuses the same frames.

### Writing a storage from the game

`gfxStorageWrite(storage, byteOffset, data, count)` copies the first `count`
floats of a `Float32Array` into a storage, starting `byteOffset` bytes in,
and leaves the rest of the storage as it was. Use it for what the CPU
decides each frame and a shader reads: a few new particles, a list of
lights, a row of a table.

<!-- nish:ok -->
```ts
import { App, runApp } from "nish/gfx"
import {
  GFX_FORMAT_SCENE,
  GFX_LOAD_CLEAR,
  GFX_TARGET_SCENE,
  gfxDrawInstanced,
  gfxPass,
  gfxShader,
  gfxStorage,
  gfxStorageBind,
  gfxStorageWrite,
} from "nish/gfx/pass"

const COUNT: i32 = 64
const DOTS: string = `
@group(0) @binding(6) var<storage, read> parts: array<vec4<f32>>;
@vertex fn vs(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> @builtin(position) vec4<f32> {
  var corners = array<vec2<f32>, 6>(
    vec2<f32>(0.0, 0.0), vec2<f32>(1.0, 0.0), vec2<f32>(0.0, 1.0),
    vec2<f32>(0.0, 1.0), vec2<f32>(1.0, 0.0), vec2<f32>(1.0, 1.0)
  );
  return vec4<f32>(parts[i].xy + corners[v] * 0.02, 0.0, 1.0);
}
@fragment fn fs() -> @location(0) vec4<f32> {
  return vec4<f32>(1.0, 0.8, 0.2, 1.0);
}
`
const IDS = new Int32Array(2)
// Made once: the scene hook fills it and hands it over every frame.
const MOVED = new Float32Array(4)
const TIME = new Float64Array(1)
const BLACK: f64 = 0.0
const OPAQUE: f64 = 1.0
const TICK: f64 = 0.01

const draw = (alpha: f64): void => {}

const setup = (): void => {
  IDS[0] = gfxStorage(COUNT * 16)
  IDS[1] = gfxShader(DOTS, GFX_FORMAT_SCENE)
}

const scene = (alpha: f64): void => {
  TIME[0] = TIME[0] + TICK
  MOVED[0] = toF32(Math.cos(TIME[0]) * 0.5)
  MOVED[1] = toF32(Math.sin(TIME[0]) * 0.5)
  // The 4 floats go to bytes 32 to 47: part 2, and no other.
  gfxStorageWrite(IDS[0], 32, MOVED, 4)
  gfxPass(GFX_TARGET_SCENE, GFX_LOAD_CLEAR, BLACK, BLACK, BLACK, OPAQUE)
  gfxStorageBind(IDS[0])
  gfxDrawInstanced(IDS[1], 6, COUNT)
}

export const main = (): i32 => {
  const app = new App(draw)
  app.setup = setup
  app.scene = scene
  return runApp(app)
}
```

Record every write before the frame's first `gfxDispatch` or `gfxPass`. The
runner makes each write one queue write, in the order recorded, before the
frame's dispatches and passes run, so they read what the frame wrote. A
storage a compute shader writes may be written too: the shader then starts
from the written floats.

The floats are copied as the call returns, so the array is yours to fill
again at once. A frame's writes carry at most 65,536 floats all together
(`GFX_MAX_WRITE_FLOATS`).

A write is never clamped. `gfxStorageWrite` answers false and marks the
frame not ready for a storage never declared, an offset that is negative or
not a multiple of 4, a count below 1 or above `data.length`, a range that
ends past the storage, a frame whose writes would carry more than
`GFX_MAX_WRITE_FLOATS` floats, a write recorded after a dispatch or a
pass, and a write past the frame's 2,048 commands. In a browser the page
checks each write again before it draws the frame.

A native build counts what its device makes: `app.buffersCreated` and
`app.texturesCreated` are the GPU buffers and textures made so far, read
after setup and after each frame. A count that still rises while the game
plays is a buffer or a texture made every frame. In a browser both stay 0.

## Frame rate and resolution

`app.vsync` (true by default) makes each frame wait for the display's
refresh, WebGPU's Fifo present mode. With `vsync` false the window presents
in Mailbox mode where the display offers it, showing the newest frame at
each refresh and dropping older ones, else Immediate, which may tear, else
Fifo after all. Once `runApp` has opened the window, `app.presentMode` says
which it chose: `GFX_PRESENT_FIFO`, `GFX_PRESENT_MAILBOX` or
`GFX_PRESENT_IMMEDIATE`, or 0 offscreen and in a browser, where the page
picks.

`frameCpuMs()` answers the last frame's CPU time in milliseconds, measured
on the loop's thread from the turn's start through `update`, `draw` and the
sprite upload. The GPU's own time is not in it, nor the wait for the
display. It is native only: in a browser it answers 0.

With `app.dynamicResolution = true` (false by default) each frame is drawn
into a target smaller than the window and stretched over it, and the scale
of each side moves between `app.minScale` (0.5) and `app.maxScale` (1) in
sixteenths: frames that run over 85% of the refresh interval lower it, and
frames with room raise it again, one step at a time; `app.scale` is the
last frame's. The controller is `ScaleController` in `nish/gfx/scale`.
Natively it reads `frameCpuMs()`, so a scene the GPU is slow to fill while
the CPU is quick keeps its scale. The refresh interval is the display's:
`app.refreshHz` is its rate, read when the loop starts and again when the
window moves to another display, or 0 where the display reports none, and
then the controller budgets against 60 Hz. In a browser the page runs the
same controller on the GPU's time instead: a frame's time runs until the GPU
reports its work done, from the frame's start or, when it was queued behind
another, from that one's end. The budget is 60 Hz's and `app.refreshHz` is
0, and at most `framesInFlight` frames are drawing at once, so a slow adapter
lowers the scale after its first few frames rather than queueing frames at
full size.

The game draws at its surface's device pixels, not its points. On a HiDPI
display a native window asks for high pixel density (every window the
runtime opens does, a `nish/gpu` one too), so a window of
`app.width` by `app.height` points has a surface of twice those sides at a
density of 2, and `width`, `height` and the mouse are in those pixels. In a
browser the canvas is sized to its CSS box times `devicePixelRatio` and
follows its device-pixel box as the page resizes or turns, with no restart.
A canvas no stylesheet sizes keeps `app.width` by `app.height`.

A phone may report a `devicePixelRatio` of 3, which is nine times the pixels
of its CSS box. `app.maxPixelRatio` caps the ratio the canvas is backed at:
with `app.maxPixelRatio = 2.0` a canvas of 400 by 300 CSS pixels on that
phone is 800 by 600, at its first size and after every resize. A cap above
the device's ratio changes nothing, and 0, the default, is no cap. A page
can set the cap for a game that set none, or over the game's own, with
`startGfx(canvas, url, { maxPixelRatio: 2 })`. Natively the setting is
stored and unused: a window's size is already in pixels.

To draw fewer pixels and keep them sharp, call `setRenderDivisor(d)` from
`nish/gfx/scale` before `runApp`. The scene is then drawn at
`ceil(width / d)` by `ceil(height / d)` and stretched with nearest sampling,
so each scene pixel is an exact `d` by `d` block with no blur at its edges.
`d` is held to 1 to 4 (`GFX_RENDER_DIVISOR_MAX`), and `setRenderDivisor`
answers the divisor it holds; `renderDivisor()` reads it back, 1 until set.
With `dynamicResolution` the scale applies below the divided size. To keep a
game at its full size however slow its frames, leave `dynamicResolution`
false, or pin it with `app.minScale = app.maxScale = 1`.

```ts
import { setRenderDivisor } from "nish/gfx/scale";

setRenderDivisor(2); // a 1920x1080 window draws a 960x540 scene, upscaled 2x
```

`bench/gfx-sprites` draws 10,000 sprites a frame and `bench/gfx-idle` times a
waiting app; [`bench/README.md`](https://github.com/amritk/nish/blob/main/bench/README.md#games-nishgfx) has
their figures.

A hook holds no `App`, so the loop's status has getters a hook can call:
`frameScale()` is the scale this frame draws at, as `app.scale` is
(natively 1 before the first frame; in a browser the page's scale under
`dynamicResolution` and 1 without it),
`framePresentMode()` is `app.presentMode`, `frameRefreshHz()` is
`app.refreshHz`, `frameTimeMs()` is the milliseconds from the last frame's
start to this one's on the loop's own clock (0 on the first frame, and never
clamped as the steps are), and `adapterName(out)` copies the GPU adapter's name into a
`u8[]`, cut to its length, and answers the bytes copied (0 before `runApp`
opens the GPU). `stopApp()` ends the loop after the frame being drawn, which
is presented first, and `runApp` then returns 0 as it does when the window
closes. In a browser `framePresentMode()`, `frameRefreshHz()` and
`adapterName(out)` answer 0, `frameTimeMs()` is the page's own frame clock,
and `stopApp` does nothing: the page runs the loop.

## Measuring a demo

`examples/gfx/demos/harness.ts` is the harness the `examples/gfx` demos share
(`examples/gfx/demos/harness-sprites.ts` runs the sprites game on it, as the harness's own fixture rather than a gallery demo; `examples/gfx/sprites.ts` stays the page module, since a wasm32 build has no arguments or standard output for the harness to read and print). By default a demo runs borderless
fullscreen at the display's size with vsync off, and prints the present mode
it got. Its flags:

| Flag | What |
| --- | --- |
| `--bench SECONDS` | Stop after `SECONDS` of frames, 0 to 86400 (0: run to `--frames` or the window's close), and print one JSON line of statistics. |
| `--vsync` | Wait for the display's refresh. |
| `--windowed` | A window of `--size`, not borderless fullscreen. |
| `--offscreen` | No window: draw into a target. |
| `--size WxH` | The window's or target's size, each side a whole number from 1 to 16384. |
| `--time T` | Fix the clock at `T` seconds, 0 to 86400, so every frame is the same. |
| `--frames N` | Stop after `N` turns of the loop, a whole number from 0 (no limit) to 2147483647. |
| `--hud` | Start with the HUD shown; F1 toggles it. |

A flag that takes a value refuses a missing one and one out of the range
the table gives (a flag, an empty string or `NaN` in its place is no number,
and `Infinity` is past every range): the demo prints one line to stderr and exits 2
before it opens the GPU.

```sh
NISH_GFX_PREFIX=$PWD/build/gfx/linux-x86_64 nish examples/gfx/demos/harness-sprites.ts --link sprites
./sprites --offscreen --frames 600 --bench 0
```

```json
{"demo":"sprites","adapter":"llvmpipe (LLVM 20.1.2, 256 bits)","presentMode":"none","width":512,"height":512,"displayHz":0,"frames":600,"fpsMedian":...,"fpsLow1":...,"frameP99Ms":...,"cpuMsMedian":...,"gpuMsMedian":null,"scale":1,"allocsPerFrame":0,"drawArenaBytes":...}
```

The statistics cover the last 4,096 frame times, read from `frameTimeMs()`,
with the first two draws left out (the first has no frame before it, and
the second times the first frame, which holds the pipelines' and the
textures' first use), so a run of `N` frames has `N - 2`: `fpsMedian` is 1000 over the median frame time, `fpsLow1` is 1000 over
the mean of the slowest 1% (at least one frame), `frameP99Ms` is the 99th
percentile by nearest rank, and `cpuMsMedian` is the median of
`frameCpuMs()`. `gpuMsMedian` is `null`: no GPU timestamp is read.
`allocsPerFrame` is the arena bytes a frame leaves behind, the growth of
`Arena.mark` at `demoFrame` across the timed draws over their count: 0 when
every draw frees what it made. `drawArenaBytes` is the arena bytes a draw
holds while it runs, the mean of `Arena.mark` at `demoFrameEnd` less
`Arena.mark` at `demoFrame`; the draw's scope frees them when it returns. The HUD shows the frame rate, a graph of the last 240 frames,
the CPU time, the scale, the present mode and the adapter, in a
bitmap font drawn with `SpriteBatch`.

`--bench` ends a run through `stopApp`, so it ends a run only natively. In a
browser the page keeps drawing, and a demo there stops with `--frames` or
not at all.

### A frame as a grid

Most demos take `--grid`: an offscreen run then prints its last frame after
the `--bench` line as a 16 by 9 grid of each cell's mean colour, a row a
line. The gfx tests read a demo's picture through it.

### Smoke from stable fluids

`examples/gfx/demos/fluid.ts` solves stable fluids on the GPU with
[compute shaders](#compute-on-the-gpu) and draws the result as white smoke
on a dark ground. The grid is 256 by 144 cells natively, or the size
`--cells` sets. In the gallery it takes the canvas's shape, at most 36864
cells (256 by 144 on a 16:9 page, 128 by 288 on a phone held upright), so a
portrait page gets a portrait grid, not a 16:9 one stretched, and no page
steps more cells than that budget. A stir's size and push
scale with the grid's long side. The grid lives in seven storages:
two for the velocity, one for the pressure, one for the divergence (which
later holds the curl), and over the density's grid one for the density's
two grids, one for its plain advect and one for that advect's trace. The
density is finer than the rest, two by two dye cells to each cell of the
velocity, so the smoke's edges are sharper than the flow that carries it.
Only the dispatches that touch the density run over the finer grid; the
pressure solve stays on the coarse one. Each frame runs these dispatches,
in order:

1. One splat for each stir, at most eight. A splat adds the stir's push to
   the velocity and its smoke to the density, along the whole segment the
   pointer moved since the last frame. It runs only over the box the
   segment's reach covers.
2. One advect, which traces the velocity back along itself, adds the lift
   of the smoke each cell holds, and adds vorticity confinement: a push
   along the curl's gradient that puts back the small eddies the advect
   smooths away.
3. One divergence of that velocity.
4. Sixteen relax half-sweeps, which solve for the pressure in place, red
   cells then black cells like a checkerboard, each over-relaxed by 1.5.
   A half-sweep reads only cells of the other colour, so one pressure
   storage serves and no order of the GPU's invocations changes the
   answer.
5. One project, which subtracts the pressure's gradient so the velocity
   has no divergence, and writes the curl the next frame's confinement
   reads.
6. One advect of the smoke along the new velocity, over the dye grid. It
   keeps where each dye cell came from and the least and most of the four
   cells it sampled there.
7. One MacCormack correction: it advects that result forward again,
   adds back half of what it misses the old smoke by, and clamps the
   answer to those least and most values. A plain advect blurs the smoke a
   little every frame; the correction takes most of that blur back, and
   the clamp keeps it from ringing.

A frame with one stir records 22 dispatches, one with no stir 21, and one
with eight stirs 29.
Then one full-screen draw reads the density. The draw smooths it and takes
its gradient. That gradient tilts a normal for the light, so thick smoke
facing away from the light shades darker. Every kernel only gathers: it
reads other cells and writes only its own, so no order of the GPU's
invocations changes the answer.

To stir the smoke, drag with the left button, or touch with any number of
fingers. Each finger stirs on its own. A fast stroke leaves one continuous
trail, not a row of dots, because each stir covers the segment from the
pointer's last position to its new one. Leave it alone for a second and a
half and a stir of its own fades in over three quarters of a second and
wanders along the bottom. When you stir again, it fades out over the same
time. The solver steps by the frame's measured time, at most 1/30 of a
second. Its fade is set by the second, not by the frame, so the smoke
thins the same at 60 and at 120 frames a second; a test checks that. The
idle stir's push and smoke, and a drag's push and smoke, are rates by the
second too, scaled by the time they cover. The pointer is read 60
times a second whatever the display's rate: a press puffs smoke once where
it lands, a drag pushes in proportion to its speed, up to a cap, and a
release finishes the stroke at the point where the button came up.

Besides the harness's flags, the demo takes these:

| Flag | What |
| --- | --- |
| `--cells NXxNY` | Sets the grid, 8 to 512 cells a side. A value that is missing, not a whole number or out of range exits 2. |
| `--fit` | Picks the grid the gallery does: the frame's shape, at most 36864 cells, each side a multiple of 8 and at most 512. Given with `--cells`, it exits 2. |
| `--drive` | Plays a scripted mouse drag, then a finger's drag, then one fast mouse stroke. |
| `--held` | Prints the stirs by kind, the longest segment a stir covered, the dispatches, the storages' bytes and the largest, and the storages and computes the frame declared. |
| `--grid` | Prints the last offscreen frame as 64 by 36 cells. |

```sh
NISH_GFX_PREFIX=$PWD/build/gfx/linux-x86_64 nish examples/gfx/demos/fluid.ts --link fluid
./fluid --windowed
./fluid --offscreen --size 320x180 --cells 64x36 --time 0 --frames 60 --drive --grid
```

The gfx tests compare the kernels with `fluid-reference.ts`, the same
solver written in Nish. The test runs twelve frames of a 30 by 17 grid on
the GPU and on the CPU, with frames of 1/30 and 1/120 of a second in turn,
and the two must agree within 0.001.

### A ray tracer

`examples/gfx/demos/raytrace.ts` traces glass, mirror and matte spheres on
a checker floor under an area light on the CPU, with no GPU kernel at all.
A frame is one sample a pixel, traced in bands of rows on every core with
`parallelMapInto` and four pixels at a time with f32x4 simd, and added to
an f32 accumulator; a tone map turns the accumulator's mean into the frame,
which the runner presents with `gfxPresentPixels`.

While the camera moves, each frame is one fresh sample at the window's
size. A moving sample takes the middle of every random choice (the centre of
its pixel, the centre of the light, reflection off glass only where more
than half the light reflects), so it has hard shadows and stepped edges and
no grain. When three moving frames in a row miss their budget (the display's
refresh, 60 Hz when it reports none), the moving frames draw at half size
into `GFX_FRAMEBUFFER` and `gfxPresent` upscales them, until eight in a row
would fit at full size again. Once the camera stops, every frame
adds a sample at the window's size with its choices drawn at random, so the
shadows soften and the edges smooth within about a second; past 64 samples
the image stops refining. A half-size frame is traced at half the resolution
and upscaled, so each 2 by 2 block of pixels is one colour.

The full size is at most 1920 by 1080 (`RAYTRACE_WIDTH_MAX` and
`RAYTRACE_HEIGHT_MAX` in `raytrace-kernel.ts`). A larger window's frame is
traced scaled down to fit, keeping its shape, and stretched over the window,
so a 4K window shows it at half its resolution even once the camera stops.

Dragging with the left button or one finger orbits the camera, the wheel
and a two-finger pinch dolly it, the arrow keys turn it and `+` and `-`
dolly it. Input moves an aim, and the camera eases toward it by
`1 - exp(-12 dt)` of the gap a frame, with `dt` the measured frame time (at
most the 1/4 s `nish/gfx` passes), so the motion is the same at 10, at 60
and at 120 frames a second. A released drag keeps spinning, at no more than
2 radians a second, and slows, so a flick turns the camera half a radian at
most. After two seconds without
input the camera orbits by itself, turning for eight seconds and resting for
four, so the image refines between turns.

Besides the harness's flags, the demo takes these:

| Flag | What |
| --- | --- |
| `--drive` | Plays scripted input in the first 3 s: a mouse drag, two wheel notches, a pinch, a touch drag and two keys. |
| `--frame-ms MS` | Times every frame as `MS` milliseconds, more than 0 up to 1000. A value that is missing or out of range exits 2. |
| `--frame-cost MS` | Prices a moving frame at `MS` milliseconds at full size and a quarter of that at half size, for the half-size switch. Same range and exit as `--frame-ms`. |
| `--cost-after N MS` | From drawn frame `N` on (counted from 0, up to 1023), prices a moving frame as `--frame-cost MS` would. Up to three, each at a later frame; a fourth, an earlier frame or a value out of range exits 2. |
| `--scalar` | Traces one pixel at a time instead of four with simd. |
| `--grid` | Prints the last offscreen frame as 64 by 36 cells. |
| `--trace` | Prints a `trace` line a frame: its `dt`, the pose, the aim, the divisor and 1 when the camera moved. |
| `--pixels` | Prints the last offscreen frame's RGBA bytes in hex, a row of pixels a line. |

Without `--grid` or `--pixels`, a run ends with `pose Y P D, samples S,
divisor D, flips F, moving M, still T, refused R`, where `R` counts the
frames whose tone map or present was refused. Under `--time T` the pose is
fixed and every frame refines it.

```sh
NISH_GFX_PREFIX=$PWD/build/gfx/linux-x86_64 nish examples/gfx/demos/raytrace.ts --link raytrace --profile speed
./raytrace --windowed
./raytrace --offscreen --size 320x180 --time 0 --frames 16 --grid
```

`node bench/gfx-raytrace/run.mjs` measures the samples alone, with no GPU
and no tone map or present, on 1, 2, 4 and every core, against a C twin on
pthreads; `bench/README.md` has its flags. The gfx tests hold the simd and
scalar paths, one thread and three, and the C twin to the same hash, and
compare the page's frame on three workers with the native frame.

### A gothic nave in one fragment shader

`examples/gfx/demos/nave.ts` raymarches a gothic nave in a single
full-screen fragment shader (`nave-scene.ts`). The scene is built from
signed distance functions. Rows of piers carry pointed arches under a
pointed vault, and tall windows in the aisles' outer walls let the sun in.
The light lays shafts through the haze and bright patches on a polished
marble floor. The floor reflects the nave with one bounce. Soft shadows
and ambient occlusion are marched in the same shader.

The demo draws at the target's own size: its App pins `minScale` and
`maxScale` to 1. A slow device keeps every pixel and gets fewer march
steps and fewer shadow and occlusion samples instead. The quality runs
from 1 to 4 and starts at 3:

| Quality | March steps | AO samples | Shadow steps |
| --- | --- | --- | --- |
| 1 | 64 | 2 | 8 |
| 2 | 96 | 3 | 16 |
| 3 | 140 | 4 | 24 |
| 4 | 200 | 5 | 40 |

The quality judges a second of frames at a time. It steps down when their
mean is over 1.15 times a 60 Hz frame and steps up when it is under 0.6
times one. Everything the shader reads fits in 16 floats of uniforms: the
target's size, the time, the lens, the eye, the point it looks at, and the
quality's counts.

To look around, drag with the left button or a finger. The camera keeps
turning after you let go, and slows to a stop. The wheel and a two-finger
pinch move it in and out, between 2 and 12 units from the point it looks at.
Left alone for three seconds, the camera starts to orbit slowly by
itself, and the orbit fades in. Every motion eases toward its goal by
`1 - exp(-k·dt)` of the gap, with `dt` the frame's measured time, at most
1/20 of a second. A hitch moves the camera no further than one frame of
1/20 does. The camera reaches the same pose at 60 and at 120 frames a
second; a test checks that.

Besides the harness's flags, the demo takes these:

| Flag | What |
| --- | --- |
| `--quality N` | Holds the quality at N, 1 to 4, instead of letting the frame's time pick it. A value that is missing or not a single digit from 1 to 4 exits 2. |
| `--frame-ms MS` | For tests: judges the quality as if every frame took MS milliseconds, more than 0 up to 1000, whatever the device. The camera keeps the measured time. A bad value exits 2. |
| `--drive` | Plays a scripted mouse drag, wheel steps, a finger's drag and a pinch, one step a frame. |
| `--held` | Prints the scenes drawn, the lowest scale one drew at, the quality and its changes, and the camera's pose. |
| `--grid` | Prints the last offscreen frame as 64 by 36 cells. |
| `--rgba` | Prints the last offscreen frame's RGBA bytes as one line of hex. |

```sh
NISH_GFX_PREFIX=$PWD/build/gfx/linux-x86_64 nish examples/gfx/demos/nave.ts --link nave
./nave --windowed
./nave --offscreen --size 320x180 --time 0 --frames 1 --grid
```

The gfx tests hold a 64 by 36 grid of the first frame, and a build with
its fog or its ambient occlusion changed must miss the demo's frame. A run
whose frames `--frame-ms` reads as taking 40 ms must lower the quality from
3 to 1 and keep the scale at 1, on a fast device as on a slow one. The browser's frame, drawn by `nish/page/gfx`, must match the native
one. `nave-motion.ts` steps the camera through a scripted drag, wheel
step, pinch and a 0.3-second hitch at 60 and at 120 frames a second. It
checks that no frame moves the camera further than its eased share, and
that both rates reach the same pose.

### A neon arena

`examples/gfx/demos/arena.ts` is a twin-stick shooter. A vector ship fights
waves of diamonds, squares and darts in a walled arena. The shapes are
drawn once at start-up into an atlas, each texel averaged from 4 samples of
the shape's distance, and sprites show them at scale 1 or less, so their
edges stay sharp at the window's own size: the camera never zooms past it.
Shots and the sparks they throw are also lights: each frame gathers up to
40 of them and draws them over the floor as soft sprites with
`GFX_BLEND_ALPHA`, so the floor glows where the fight is. Synth sounds pan
with the action, and a HUD shows the score, the wave, the best score and
the lives.

Every device reaches the game through one [action map](#an-action-map):

| Device | Move | Aim | Fire | Pause |
| --- | --- | --- | --- | --- |
| Keyboard and mouse | WASD or the arrows | the mouse | the left button or Space | P or Escape |
| Gamepad | the left stick | the right stick | the right trigger or shoulder | Start |
| Touch | drag on the left half | drag on the right half | — | — |

On a touch screen the two [sticks](#touch-sticks-and-gestures) float: a
stick's ring appears where your finger lands, and the HUD draws it. Aiming
with a stick, a pad's or a touch one, also fires once it is pushed past half
its throw; nearer the middle it only turns the ship. A hit, a kill, a blow
to the ship or a death asks every connected pad to [rumble](#rumble), but
the bot's play asks for none. M, or a tap or click in the speaker box at
the top right, mutes, and that click does not fire. The HUD grows by whole
steps with the window, as far as both its width and its height allow.
Losing the window's focus or unplugging the pad pauses the game, and any
play resumes it. The HUD's bottom line names the controls of the device
you used last.

A bot plays from the start, and again after ten seconds with no input. The
first move, aim or fire you make takes over and starts a fresh round.

Besides the harness's flags, the demo takes these:

| Flag | What |
| --- | --- |
| `--drive D` | The bot pushes its play into the input ring as device D would: `keys`, `pad` (unplugged at step 90), `touch` or `focus` (keys, with the focus lost at step 40). Any other value exits 2. |
| `--bot` | The bot plays whatever the input. |
| `--steps N` | Runs N steps, 1 to 36000, with no window or GPU, and prints the `--held` line. A value that is missing, not a whole number or out of range exits 2. |
| `--held` | Prints the score, round, wave and lives, the most sprites a frame drew and those dropped, the lights and those dropped, the sounds asked and played and the kill sounds, the rumbles, the pauses, and the steps: all, the bot's, the paused and the game's, and the score and the ship's place at the first paused step. |
| `--grid` | Prints the last offscreen frame as 64 by 36 cells. |
| `--pixels` | Prints the last offscreen frame's RGBA bytes as base64. |

```sh
NISH_GFX_PREFIX=$PWD/build/gfx/linux-x86_64 nish examples/gfx/demos/arena.ts --link arena
./arena --windowed
./arena --steps 600 --drive pad
./arena --offscreen --size 16x9 --held --frames 3600 --drive keys --bot
```

The gfx tests drive the game by keys and the mouse, by the pad, by the
touch sticks and through a lost focus. They check that the bot reaches
wave 11 and 12500 points in 3600 steps without losing a life. They pin a
frame of the lit floor as a grid, and fail when the lights blend by
`GFX_BLEND_NONE` or `GFX_BLEND_ADD` instead. A browser build on a fixed
clock must draw the same frame as the native one.

A window taller than it is wide, such as a phone held upright, gets its own
layout. The arena fills the window's width and sits under the HUD's top
lines, and the camera follows the ship from side to side. The touch sticks
rest near the foot of the window, below the arena. Their size is a share of
the window's shorter side, and they stay far enough in that their rings
never run off an edge. The HUD steps up from a 240 by 320 base, and a
prompt too wide for the window wraps onto two lines. `--held` also prints
the sticks' ring edges as the HUD last drew them (`stickLeft`, `stickRight`
and `stickFoot`). A gfx test drives the touch sticks in a 9 by 16 window
and checks that both rings stay inside it.

### Neon trails through HDR bloom

`examples/gfx/demos/trails.ts` is a 3D arena. Four runners cross a dark
grid floor, and each leaves a glowing wall behind it. A runner that meets a
wall, a block or the arena's edge is down, and the last one moving takes the
round. The camera follows your runner from behind, and a HUD shows the
score, the round and the best score.

The keys and the pad reach the game through one [action map](#an-action-map),
and a touch as a tap on a half of the window:

| Device | Turn left or right | Pause |
| --- | --- | --- |
| Keyboard | A and D, or the arrows | P or Escape |
| Gamepad | the shoulders, the d-pad or the left stick | Start |
| Touch | a tap on the left or right half | — |

M mutes. Losing the window's focus or unplugging a pad pauses the game.
A bot rides your runner until you first turn, and again after ten seconds
with no turn.

The frame is fifteen draws. `setup` declares everything they use: a scene
target of [float colour with depth](#bright-colours-and-depth), a
[bloom](gfx-shaders.md#a-glow-around-bright-parts) of five levels, which halve
from a half to a thirty-second of the window, and two storage buffers.

```ts
keep(ID_HDR, gfxTargetScaledDepth(1, GFX_FORMAT_RGBA16F))
gfxBloomSetup(LEVELS)
keep(ID_INSTANCES, gfxStorage(INSTANCE_ROWS * ROW_BYTES))
keep(ID_SEGMENTS, gfxStorage(TRAIL_ROWS * ROW_BYTES))
```

The scene pass is five draws into the float target. The sky and the floor
are one draw each. The sixteen blocks and walls are one instanced draw, the
four runners a second and the 384 trail segments a third, each instance a
row of a storage buffer. The trails blend by `GFX_BLEND_ADD` and test the
depth without writing it, so a block in front hides a trail and trails
never hide each other. Colours above 1 stay above 1 in the float target:
that is what the bloom picks up.

```ts
gfxPass(hdr, GFX_LOAD_CLEAR, 0.0, 0.0, 0.0, 1.0)
uniforms(a, width, height)
gfxUniform(28, toF64(gfxPassWidth()))
gfxUniform(29, toF64(gfxPassHeight()))
gfxDraw(id(ID_SKY), 3)
gfxDraw(id(ID_FLOOR), 6)
gfxStorageBind(id(ID_INSTANCES))
gfxDrawInstanced(id(ID_BOXES), 36, BOX_ROWS)
gfxDrawInstanced(id(ID_RUNNERS), 36, TRAILS_RUNNERS)
gfxStorageBind(id(ID_SEGMENTS))
gfxDrawInstanced(id(ID_TRAILS), 36, TRAIL_ROWS)
```

The bloom is one call. It draws nine times, down five levels and back up four,
and answers the target that holds the glow of what is brighter than the
threshold:

```ts
const glow: i32 = gfxBloom(hdr, THRESHOLD)
```

The final pass is one full-screen triangle into the scene. It adds the glow to
the float scene, maps the sum through the ACES curve and encodes sRGB once: in
the shader, or by the scene target when its format already does.

```ts
gfxPass(GFX_TARGET_SCENE, GFX_LOAD_CLEAR, 0.0, 0.0, 0.0, 1.0)
gfxBind(1, hdr)
gfxBind(2, glow)
gfxUniform(28, toF64(gfxPassWidth()))
gfxUniform(29, toF64(gfxPassHeight()))
gfxDraw(id(ID_FINAL), 3)
```

Each runner's trail is a ring of 96 rows in the segment buffer. When the
game appends a segment, the frame [writes](#writing-a-storage-from-the-game)
that one row, 8 floats at the row's own byte offset, and the ring wraps
onto its oldest row. The buffer is never sent whole.

```ts
const slot: i32 = toI32(serial % toF64(TRAILS_RING))
const row: i32 = r * TRAILS_RING + slot
const offset: i32 = row * ROW_BYTES
gfxStorageWrite(id(ID_SEGMENTS), offset, SEGMENT, floats)
```

The page entry, `examples/gfx/demos/web/trails.ts`, sets
`app.maxPixelRatio = 1.5`. Eleven of the frame's draws fill a whole target, so
a phone's ratio of 3 would cost four times the pixels of 1.5.

Besides the harness's flags, the demo takes these:

| Flag | What |
| --- | --- |
| `--drive D` | The bot pushes its turns into the input ring as device D would: `keys`, `pad` (unplugged at step 90), `touch` or `focus` (keys, with the focus lost at step 40). Any other value exits 2. |
| `--bot` | The bot rides whatever the input. |
| `--steps N` | Runs N steps, 1 to 36000, with no window or GPU, and prints the `--held` line. A value that is missing, not a whole number or out of range exits 2. |
| `--held` | Prints the score, round and best, the steps (run, the bot's, paused), the turns, the pauses, the last device, the sounds asked and played, the rumbles, the trail writes (their count, floats, largest and last byte offset) and the frame's draws, targets, shaders and storage buffers; then a `created` line with the GPU buffers and textures made so far. |
| `--grey` | Draws a flat 0.18 linear grey in place of the arena, through the bloom and the final pass. |
| `--resize` | Resizes an offscreen run to 96 by 54 after its second frame. |
| `--grid` | Prints the last offscreen frame as 64 by 36 cells. |
| `--pixels` | Prints the last offscreen frame's RGBA bytes as base64. |

```sh
NISH_GFX_PREFIX=$PWD/build/gfx/linux-x86_64 nish examples/gfx/demos/trails.ts --link trails
./trails --windowed
./trails --steps 600 --drive pad
./trails --offscreen --size 320x180 --time 2 --frames 3 --grid
```

A frame sends at most 32 trail segments, so a `--time` far into a round
needs frames to catch up before the picture is whole: 16 frames cover any
time.

The gfx tests drive the game by keys, by the pad, by taps and through a
lost focus, and check that the bot reaches round 2 and 824 points in 3600
steps. They pin a frame at 2 seconds and one at 20, when every ring has
wrapped, as grids. Those fail when the threshold or the fog is 0, when the
rows do not wrap, or when the trails skip the depth test. Other tests count
the frame's draws, check that each trail write is one row, and check that a
mid-grey scene leaves the final pass as byte 141. A browser build on a
fixed clock must draw the native frame, within a few edge pixels.

### A courtyard at dusk

`examples/gfx/demos/courtyard.ts` is a 3D scene built from the library's own
parts: basic shapes with images and bumps, one low sun with a soft shadow,
lamps that glow, and a camera you drag, pinch and zoom. Objects wholly outside
the camera's view are not drawn. [Shader functions for
gfx](gfx-shaders.md#all-of-it-in-one-scene) goes through its passes and flags.

### A ballpark made of code

`examples/gfx/demos/ballpark.ts` is a small ballpark that loads no model and no
picture. A click, a tap or the space key hits the ball over the fence, and the
scoreboard counts the home run when it lands, up to 99.

The program makes its own models: the fence, the stands, the trees, a slide and
the curve the ball flies along. [Models made in code](gfx-models.md) shows how
to make and join such shapes. It paints its pictures as well: the mown grass
with its chalk lines, the wire of the fence, the sign and the scoreboard.
[Pictures painted in code](gfx-drawing.md) shows how, and [how to repaint a
scoreboard](gfx-drawing.md#repaint-a-scoreboard) while the game runs.

## In a browser

Compiled for `wasm32`, the same file runs in a page under `nish/page/gfx`,
on WebGPU. Build it as [a browser game](browser-games.md#building) is built,
then start it from the page with `startGfx`:

```js
import { startGfx } from "nish/page/gfx";

const game = await startGfx(document.querySelector("canvas"), "square.wasm");
```

Link a game that draws a lot with `--opt speed --cpu simd128`:

```console
$ $NISH/scripts/build.sh ll/*.ll $NISH/runtime/runtime-wasm.c -o out/game.wasm \
    --profile wasm-host --opt speed --cpu simd128
```

On a test scene of 450 boxes that culls with [`nish:simd`](../language/simd.md),
this build prepared a frame in 10.05 and 8.6 µs in two runs, where the default
build took 12.1 and 12.3 µs (Intel Xeon at 2.10 GHz, headless Chromium). The
download grew by less than 1 kB, and the time to the first frame was about the
same. `--cpu simd128` is the flag that makes `nish:simd` pay: without it the
same scene, built for speed, was no faster than with a plain loop. [The
WebAssembly page](interop.md#in-a-browser) says which browsers can load such a
module.

The page calls the module's `start` once, then its `step`, `update` and
`draw` by their export names, at the clock described above. A `wasm32`
module's loader does not export `main`, which is why the loop's entry is
`start`. `startGfx` rejects with an error whose `code` is `"no-adapter"` when
the browser has no WebGPU adapter, and the `GfxGame` it answers has `stop()`
to end the game and `request()` to ask for a frame. A module that does not import
`nish/gfx` keeps none of its storage, and `startGfx` rejects it before
`start` runs, naming the first name it lacks (``the module keeps no
`GFX_FRAME`; does it import nish/gfx?``).

Unless it is linked with `--threads`, which keeps one shared memory, the
module has two memories: its own, which `--memory <MiB>` pins, and the
one the page reads, which holds a copy of every storage the game keeps
(`nish/gfx`'s textures, sprite instances, sounds and the rest) plus the
1 MiB exchange area through which a call's values cross (`--exchange <MiB>`
sizes it). The page's footprint is `--memory` plus that second memory:
7.7 MB more for [`sprites-game.ts`](https://github.com/amritk/nish/blob/main/examples/gfx/sprites-game.ts).
For Safari, which runs only one memory, pass `--memories 1` to both
commands; the storage then lives in the one memory and counts against
`--memory`.

On a machine with two GPUs, `startGfx` asks for the fast one. A page whose
game would rather spare the battery says so with
`startGfx(canvas, url, { powerPreference: "low-power" })`. Either is a
request, which the browser may answer with the other GPU.

### When the browser cannot run it

A game in a page needs WebGPU, and not every browser that visits has it.
`gfxSupport` asks before any module is fetched, the same way `startGfx`
does, and answers why not: `"insecure"` (the page was served over plain
http from an address other than localhost, and browsers give WebGPU only to
a secure page), `"no-webgpu"` (the browser has no WebGPU, or has it switched
off), `"no-adapter"` (it has WebGPU but no GPU answered:
hardware acceleration off, or the GPU or its driver blocked) or
`"no-device"` (the adapter would not open a device). Its `advice` is a
sentence or two to show the viewer, worded for their browser: Firefox on
Linux, for one, is told the `about:config` setting that turns WebGPU on, and
Chrome the `chrome://flags` entry. The sentence comes from
`page-gfx-advice.mjs`, fetched only when it is needed: if that file does not
load, `advice` is `""`, so give the page a sentence of its own.

```js
import { gfxSupport, startGfx } from "nish/page/gfx";

const support = await gfxSupport();
if (support.ok) {
  await startGfx(document.querySelector("canvas"), "square.wasm");
} else {
  document.querySelector("#notice").textContent = support.advice || "This game needs WebGPU.";
}
```

`startGfx` rejecting with `"no-adapter"` carries the same `reason` and
`advice`, so a page that skips the check can still say why.

For more than a sentence, `nish/page/gfx-help` fills an element with a
screen. Where the viewer's browser can run WebGPU but has it off or is too old,
the screen numbers the steps that turn it on, with a button that copies each
settings address (a page may not link to `chrome://` or `about:`) and one that
reloads the page. Where the browser cannot run it, the screen lists the
browsers that do, those for the viewer's system first:

```js
const support = await gfxSupport();
if (!support.ok) {
  const { showGfxHelp } = await import("nish/page/gfx-help");
  showGfxHelp(document.querySelector("#screen"), support);
}
```

Import it like this, after the refusal, so a page that runs never downloads it.
It imports `page-gfx-advice.mjs`, so a page that copies the files ships both.
Its elements have `gfx-help-*` classes and no styles, so they take your
page's. `gfxHelpOf(reason, userAgent, touchPoints)` answers the same words as
an object, for a page that draws its own. Both go by the user agent, which does
not name the GPU, so a step may not apply to every machine. The
[demos](https://demos.nishlang.com) show it in a browser with WebGPU off.

A game that imports [`nish/host/socket`](standard-library.md#nishhostsocket)
has one WebSocket under `startGfx` as under `startGame`, with nothing more in
the page, and `stop()` closes it. The timing differs: `startGame` carries
messages around each step, and `startGfx` once around each frame, before the
frame's first step and after its `update`. On a frame that runs two or more
steps to catch up, no step after the first finds a new message or a changed
state, and what any of them sends leaves together after `update`.
`startGfx` takes the same `socket` option, `{ url, WebSocket, maxQueuedBytes }`
with every field optional: `url` in place of the URL the game asks for,
`WebSocket` in place of the browser's constructor, and `maxQueuedBytes` in
place of the 4 MiB of inbound messages the page holds for a game that has not
read them yet.
[Talking to a server](browser-games.md#talking-to-a-server) covers the states,
the refused send and the close codes, which are the same on both pages.

### Threads in a browser

A game that uses [`nish/threads`](threads.md) runs its pieces on
real threads in the page when both commands of
[the build](browser-games.md#building) take `--threads`:

```console
$ nish game.ts --target wasm32 --threads --emit-dts out/game.d.ts -o ll/
$ $NISH/scripts/build.sh ll/*.ll $NISH/runtime/runtime-wasm.c -o out/game.wasm \
    --profile wasm-host --threads
```

The module then imports a shared memory (1 GiB at most, unless `--memory`
names a size) and `startGfx` starts a pool of Web Workers on it, one fewer
than `navigator.hardwareConcurrency`, at most 64. `startGfx(canvas, url,
{ workers: N })`, or `?workers=N` in the page's address, picks the pool's
size; `0` runs every piece on the page's own thread. Without `--threads`,
`scripts/build.sh` refuses to link a wasm program that uses `nish/threads`,
naming the flag.

Shared memory needs a page that is cross-origin isolated: served with
`Cross-Origin-Opener-Policy: same-origin` and
`Cross-Origin-Embedder-Policy: require-corp`. On any other page the same
module runs on one thread, correctly, and more slowly. The game's
`threads` says which, as `{ count, reason, stacks }` (`stacks` is where each
worker's stack starts in the module's memory):

```js
const game = await startGfx(canvas, "game.wasm");
console.log(game.threads.count, game.threads.reason); // 8 "" or 1 "not cross-origin isolated"
```

On Cloudflare (Workers static assets or Pages), Netlify and other hosts that read a `_headers` file
beside the page, one rule on `/*` sends them with every path, as the gallery's
[`_headers`](https://github.com/amritk/nish/blob/main/examples/gfx/demos/web/_headers)
does:

```text
/*
  Cross-Origin-Opener-Policy: same-origin
  Cross-Origin-Embedder-Policy: require-corp
```

A host that cannot set headers can use a service worker that adds them, as
the gallery's
[`coi-sw.js`](https://github.com/amritk/nish/blob/main/examples/gfx/demos/web/coi-sw.js)
does when it is served without them. A piece runs on a worker, which has no page: it may not call a GPU
or other page function, and one that does throws. A panic on a worker is
raised on the page's thread, at the end of the range that ran it.

### How a game runs

`info()` on the game `startGfx` returns is a snapshot of how it runs, for a
stats display of your own. It reads what the frame loop already keeps and
changes nothing, so it costs the frames nothing until a page calls it; the
gallery's Info display calls it twice a second while it shows, and not at
all while it is hidden.

```js
const game = await startGfx(canvas, "game.wasm");
const { fps, worstMs, width, height, ratio, adapter, threads, game: own } = game.info();
```

It answers `fps` (1000 over a smoothed mean of the gaps between frames) and
`worstMs` (the longest gap in the last second); `steps`, the fixed steps the
last frame ran, and `stepsPerSecond`; `width` and `height`, the canvas's
backing in device pixels, `cssWidth` and `cssHeight`, its box in CSS pixels,
and `ratio`, the device pixel ratio; `divisor`, the render divisor, and
`scale`, the dynamic-resolution scale (`null` without dynamic resolution);
`framesInFlight` and `inFlight`, the most frames on the GPU at once and
those there now; `adapter`, the WebGPU adapter's name, or `null` where the
browser withholds it, as many do; and `threads`, the threads the game runs on.

`game` holds the module's own figures. A module that exports
`pageInfo(): string` is asked for it inside `info()`, never by the loop, and
each `label: value` line of its answer is one `{ label, value }` entry; a line
with no label is skipped, and at most 16 entries of at most 80 characters are
kept. The gallery's fluid demo names its grids this way:

```ts
export const pageInfo = (): string =>
  `velocity grid: ${cellsX()}x${cellsY()}\ndye grid: ${dyeSide(cellsX())}x${dyeSide(cellsY())}`
```

## On a phone

Two settings on `App`, set before the app starts, ask for a phone's screen:

- `app.keepAwake = true` keeps the screen on while the game shows. The page
  holds a [screen wake lock](https://developer.mozilla.org/en-US/docs/Web/API/Screen_Wake_Lock_API),
  takes it again when the player comes back to the page, and gives it back
  when the game stops.
- `app.landscape = true` holds the screen in landscape. Browsers usually turn
  only [a page in full screen](https://developer.mozilla.org/en-US/docs/Web/API/ScreenOrientation/lock),
  so it needs `app.fullscreen = true` too, which fills the screen when
  the player's first touch lifts or a mouse button goes down. Without
  `fullscreen` it does nothing.

Both are requests. A browser that has no such lock, or refuses it, runs the
game as it is and reports no error.

A phone's notch, round corners and home bar cover part of a page that fills
its screen. `safeLeft`, `safeTop`, `safeRight` and `safeBottom`, on what
`gfxReadInput()` answers, are how much of each edge of the canvas they cover,
in the canvas's own pixels like `width` and `mouseX`. Draw the background to
the edges, and keep buttons and scores inside them. An edge is 0 when nothing
covers it. The page reads them again when it is resized, turned or scrolled and
when it enters or leaves full screen, not when something else moves the canvas.
They are measured from the canvas's outer box, so give the canvas no border or
padding.

A browser may answer 0 for all four unless the page's viewport says
`viewport-fit=cover`:

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
```

This game asks for all of it, and shows a phone that lies down while the
canvas is taller than it is wide:

<!-- nish:ok -->
```ts
import { App, runApp } from "nish/gfx";
import { gfxReadInput } from "nish/gfx/input";
import { Camera2D, SpriteBatch } from "nish/gfx/sprite";

// The canvas's width and height, and its covered left and top edges, in pixels.
const VIEW = new Float64Array(4);

export const step = (): void => {
  const input = gfxReadInput();
  VIEW[0] = toF64(input.width);
  VIEW[1] = toF64(input.height);
  VIEW[2] = toF64(input.safeLeft);
  VIEW[3] = toF64(input.safeTop);
};

// An upright phone, and beside it the same phone lying down.
const turnYourPhone = (batch: SpriteBatch, width: f64, height: f64): void => {
  const long: f64 = width * 0.4;
  const short: f64 = long / 2.0;
  const floor: f64 = (height + long) / 2.0;
  batch.rect(width * 0.1, floor - long, short, long, 0.4, 0.4, 0.5, 1.0);
  batch.rect(width * 0.5, floor - short, long, short, 1.0, 1.0, 1.0, 1.0);
};

export const draw = (alpha: f64): void => {
  const width: f64 = VIEW[0];
  const height: f64 = VIEW[1];
  const batch = new SpriteBatch(new Camera2D(width, height));
  batch.clear(0.0, 0.1, 0.2);
  if (height > width) {
    turnYourPhone(batch, width, height);
  } else {
    // The health bar, clear of the notch.
    const gap: f64 = height / 20.0;
    batch.rect(VIEW[2] + gap, VIEW[3] + gap, width / 4.0, gap, 0.2, 1.0, 0.4, 1.0);
  }
  batch.end();
};

export const start = (): i32 => {
  const app = new App(draw);
  app.step = step;
  app.title = "phone";
  app.fullscreen = true;
  app.landscape = true;
  app.keepAwake = true;
  return runApp(app);
};

export const main = (): i32 => start();
```

An iPhone does less than an Android phone, so a game for both has to work
without these:

- **It does not turn the screen.** Safari has
  [no orientation lock](https://developer.mozilla.org/en-US/docs/Web/API/ScreenOrientation/lock#browser_compatibility),
  so `landscape` does nothing there. Read `width` and `height` and ask the
  player to turn the phone, as the game above does.
- **It does not fill the screen.** Safari lets a page's element fill the
  screen [on an iPad but not on an iPhone](https://developer.mozilla.org/en-US/docs/Web/API/Element/requestFullscreen#browser_compatibility),
  so `fullscreen` leaves the game in the page. Give the canvas the whole page
  in CSS.
- **It does not report a notch it already avoids.** By default Safari
  [insets the page's content](https://webkit.org/blog/7929/designing-websites-for-iphone-x/)
  clear of the notch, and the edges read 0. `viewport-fit=cover` gives the game
  the whole width, and the edges with it.

Its screen can stay on: Safari has had
[the wake lock](https://developer.mozilla.org/en-US/docs/Web/API/WakeLock/request#browser_compatibility)
since before it had WebGPU, which a game needs to draw at all. Any browser may
still refuse the lock or take it back, as when the battery is low.

In a native window, `keepAwake` stops the screen saver through SDL. SDL also
stops it for a game that does not ask, unless `SDL_VIDEO_ALLOW_SCREENSAVER=1`
is set in the environment, and `keepAwake` stops it even then. `landscape`
does nothing in a window, and the edges are the ones SDL reports for it, 0 on
an ordinary desktop.

## Sound

`nish/gfx/audio` plays a game's sounds. Make each one once, at start-up, with
[`nish/synth`](../../reference/synth.md) or from any samples between -1
and 1, add it with `gfxAddSound`, and keep the id it answers. A play names
that id, a volume from 0 to 1 and a pan from -1 (left) to 1 (right), and
answers the voice it took:

```ts
import { gfxAddSound, gfxPlaySound, gfxStopSound, GFX_NO_VOICE } from "nish/gfx/audio"
import { SYNTH_SQUARE, synthSilence, synthTone } from "nish/synth"

const coin = synthSilence(0.15, 44100)
synthTone(coin, 44100, 0.0, 0.15, 988.0, 1319.0, SYNTH_SQUARE, 0.4, 12.0)
const COIN = gfxAddSound(coin, 44100) // -1 if refused

// In the step hook:
const voice = gfxPlaySound(COIN, 0.8, -0.5)
if (voice !== GFX_NO_VOICE) {
  // gfxStopSound(voice) cuts it short.
}
```

`gfxPlaySoundWith` takes a rate and a cutoff as well, for a sound at another
pitch, far off or behind a wall:

```ts
import { gfxMasterVolume, gfxPlaySoundWith } from "nish/gfx/audio"

// Behind a wall: quieter, and muffled, fading out the more it is above 600 Hz.
gfxPlaySoundWith(COIN, 0.5, 0.3, 1.0, 600.0)
// An octave up, so over in half the time, with no filter.
gfxPlaySoundWith(COIN, 0.8, 0.0, 2.0, 20000.0)
// Everything at half its loudness, what already plays too.
gfxMasterVolume(0.5)
```

Samples held as `f32[]` are added with `gfxAddSound32`,
which is `gfxAddSound` in every other way.

The rate runs from 0.25 to 4 times the sound's own speed, and the cutoff of
the low-pass filter from 20 to 20000 Hz, where 20000 is no filter. Both are
set when the sound starts and hold until it ends. For distance, work out the
volume and the cutoff from how far the sound is when you play it.

The limits are fixed, and a sound past one is refused with `GFX_NO_SOUND`
(-1): at most 64 sounds, 1048576 samples between them (about 22 s at 48
kHz), at a rate from 8000 to 96000 Hz. Twenty-four voices play at once; a play
with all of them busy answers `GFX_NO_VOICE` (-1) and is dropped, as is a
play of an id `gfxAddSound` never gave. A volume past 0 to 1 and a pan past
-1 to 1 are held to the nearest end, and a NaN is held to 0. A rate or a
cutoff out of range is held the same way, and a NaN there is the sound's own
speed or no filter. A voice is busy until its sound ends, sooner at a higher
rate, or until `gfxStopSound` frees it.

Many loud sounds at once do not clip. The voices are added up, and a sum up to
0.8 is left as it is; above that it is bent so that it never reaches 1. A sound in the centre is
about 0.7 as loud on a page as natively, because the browser pans by power, so
the same mix starts to bend a little later there. A filtered sound rings on for
a moment after its last sample on a page, and stops at it natively.

`gfxMute(true)` silences every sound, playing or to come, without changing
what plays: a voice a muted play takes stays busy for the sound's length.
`gfxSoundsPlayed`, `gfxSoundsStopped` and `gfxSoundsSilent` count what the
runner did, a play no one heard counted silent.

Natively the runner plays through an SDL audio device, one stream per voice,
after each window turn. A machine with no audio device runs the same game in
silence, every play counted silent; `SDL_AUDIO_DRIVER=dummy` does the same on
purpose. On a page a browser lets audio start only after the player touches
it, so `startGfx` starts WebAudio on the first key, pointer or touch on the
canvas, or the first pad press, and every play before that is silent. `startGfx(canvas, url, {
AudioContext })` takes another context class, for a test or a page that
routes sound its own way.

### Sound made while the game runs

`nish/gfx/stream` plays stereo sound the game computes as it goes: an engine
that follows the throttle, or music that follows the play. Each step, ask how
many frames it needs, make that many and push them. They play one after
another with no gap:

```ts
import { gfxStreamNeeds, gfxStreamPush, GFX_STREAM_QUEUE_MAX, GFX_STREAM_RATE } from "nish/gfx/stream"

const block = new Float32Array(2 * GFX_STREAM_QUEUE_MAX) // left, right, left, right, ...
const phase = new Float64Array(1) // how far through its wave the sound is, from 0 to 1

// In the step hook: a saw wave at `hz`, a little louder on the left.
const engine = (hz: f64): void => {
  const frames = gfxStreamNeeds()
  let turn = phase[0]
  for (let i = 0; i < frames && i < GFX_STREAM_QUEUE_MAX; i++) {
    turn += hz / toF64(GFX_STREAM_RATE)
    turn -= Math.floor(turn)
    block[2 * i] = toF32(0.3 * (turn - 0.5))
    block[2 * i + 1] = toF32(0.2 * (turn - 0.5))
  }
  phase[0] = turn
  if (frames > 0) {
    gfxStreamPush(block, frames)
  }
}
```

A frame is a left and a right sample, at 48000 frames a second.
`gfxStreamNeeds` answers a multiple of 128, or 0 when enough is queued. Keep
what the sound depends on, like `phase` here, from one block to the next, and
move a volume over a block instead of at its edge: a jump is heard as a click.

The stream keeps itself 32 ms ahead at first (`gfxStreamLead`, in frames).
When a slow step lets it run dry the player hears silence,
`gfxStreamUnderruns` goes up by one however long the silence lasts, and the
lead grows by about 11 ms, up to 99 ms. It does not shrink again.

`gfxStreamPush` answers the frames it queued: all of them, or 0 when it
refuses. It refuses fewer than one frame, more than the samples hold, and more
than fit in the queue of 8192 frames; `gfxStreamRefused` counts those. A sample
past -4 to 4 is held to the nearest end, and a NaN is played as 0. The stream
is added to the voices, so `gfxMute`, `gfxMasterVolume` and the limit on loud
sums reach it too.

To stop, fade to 0 and call `gfxStreamClose`, which drops what is queued. A
game that only stops pushing counts an underrun.

With no audio device, and on a page before the first key, pointer, touch or
pad press, the blocks are dropped in the time they would have played for, so
the game makes the same ones. A browser stops the frames of a hidden tab, so
the sound stops with the game. Coming back counts as an underrun like any
other, so the lead grows.

The page asks the browser for sound at 48000 Hz. In a browser that refuses, the
stream still plays but may click where two blocks join.
