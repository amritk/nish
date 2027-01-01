# Writing a browser game

A game written in Nish runs in a browser as a WebAssembly module and a page
that calls one function. The module draws into a framebuffer, reads the keys
and the pointer from a queue, and hands the page its sounds as samples. The
page, `nish/page/game`, does everything a browser needs: it loads the module,
puts the frames on a `<canvas>` through WebGPU, turns
keyboard, mouse and touch events into the module's input, and plays its
sounds through Web Audio. Neither side knows much about the other, so the same
game runs on a 60 Hz laptop and a 240 Hz monitor.
A browser with no WebGPU cannot play it, and the page
[says how to get one that does](#browsers-without-webgpu).

This page builds a small game from nothing. A complete one, a paddle and a
ball, is
[`examples/game-starter`](https://github.com/amritk/nish/tree/main/examples/game-starter):
copy that directory to start your own. The rules for module storage and the
`wasm32` target are in
[LANGUAGE.md](../../reference/language.md);
[Calling Nish from other languages](interop.md#in-a-browser) covers wasm in a
browser in general.
A game that draws sprites on the GPU, and runs in a window of its own as
well as in a page, is written over `nish/gfx` instead:
[Games with `nish/gfx`](gfx-games.md).

## Install

The page's half comes with the `nish` package:

```console
$ npm install nish
```

It is plain JavaScript with no dependencies and no build step, imported as
`nish/page/game` (its types are `nish/page/game`'s `.d.ts`). The game's half
is three standard-library modules: `nish/host/game` (the framebuffer, input
and sound queues the page reads), `nish/raster` (drawing into the
framebuffer) and `nish/synth` (making sounds). Building needs `clang` and
`wasm-ld`, as for any wasm build ([Installing](../getting-started/installation.md)).
These modules first ship in nish 0.40.0: an older package has no
`nish/page/game` and its compiler does not know the three game modules.

## The three exports

A game is a module that exports three functions; the page calls them, and
nothing else:

- **`init(seed: i32): void`** runs once, before anything else. It sets the
  framebuffer's size with `gameSetSize(width, height)` (at most 960 by 540)
  and starts the game. `seed` is the page's clock unless the page passes one.
- **`step(nowMs: f64): void`** advances the game by one fixed step, 60 times a
  second unless the page asks for another rate. It reads the input and moves
  things. `nowMs` is the step's clock: it grows by exactly one step each call.
- **`draw(alpha: f64, frameMs: f64): void`** draws one frame into
  `GAME_FRAME`, once per display frame. `alpha`, from 0 to 1, is how far the
  display is between the last step and the next; `frameMs` is the time since
  the last frame.

Two more are optional. **`sound(id: i32): i32`** makes sound `id`; the page
calls it for 0, 1, 2, ... before the first step, until it answers 0.
**`resize(width: i32, height: i32): void`** hears the canvas's size in CSS
pixels, rounded to whole ones, once at start and whenever the size or the
display's pixel ratio changes, for a game that fits its framebuffer to the
window (with `gameSetSize`, in framebuffer pixels).

The examples on this page build under the default, with no
[`--allow-panics`](cli.md#asking-what-a-program-can-do). Each index into
module storage is a constant below its length, which the compiler proves in
range as it would for a local array. Their sums are done in `f64`, which
cannot overflow, and the calls they make into `nish/host/game`, `nish/raster`
and `nish/synth` build under the default too.

The game's state lives in module storage: typed arrays declared at the top of
the module, which keep their values from call to call. This game moves a
square with the arrow keys and beeps when space is pressed:

<!-- nish:ok --target wasm32 -->
```ts
import { GAME_FRAME, gameHeight, gamePlaySound, gameReadInput, gameSetSize, gameWidth, gameWriteSamples } from "nish/host/game"
import { StepInput } from "nish/input"
import { RASTER_SOLID, rasterGradient, rasterRect, rasterText } from "nish/raster"
import { SYNTH_SQUARE, synthSilence, synthTone } from "nish/synth"
import { ACTION_PRESS, ACTION_RELEASE, EVENT_KEY, KEY_LEFT, KEY_RIGHT, KEY_SPACE, KeyState } from "nish/term"

// The square's x now and a step ago, and whether left and right are held.
const STATE = new Float64Array(2)
const HELD = new Int32Array(2)

export const init = (seed: i32): void => {
  gameSetSize(320, 180)
  STATE[0] = 150.0
  STATE[1] = 150.0
}

export const sound = (id: i32): i32 => {
  if (id !== 0) {
    return 0
  }
  const beep = synthSilence(0.1, 22050)
  synthTone(beep, 22050, 0.0, 0.1, 880.0, 660.0, SYNTH_SQUARE, 0.25, 30.0)
  return gameWriteSamples(beep, 22050)
}

export const step = (nowMs: f64): void => {
  const input = new StepInput(new KeyState())
  gameReadInput(input, nowMs)
  for (const e of input.events) {
    if (e.type === EVENT_KEY && (e.action === ACTION_PRESS || e.action === ACTION_RELEASE)) {
      const down: i32 = e.action === ACTION_PRESS ? 1 : 0
      if (e.key === KEY_LEFT) {
        HELD[0] = down
      } else if (e.key === KEY_RIGHT) {
        HELD[1] = down
      } else if (e.key === KEY_SPACE && down === 1) {
        gamePlaySound(0)
      }
    }
  }
  STATE[1] = STATE[0]
  STATE[0] = Math.min(Math.max(STATE[0] + (toF64(HELD[1]) - toF64(HELD[0])) * 3.0, 0.0), 300.0)
}

export const draw = (alpha: f64, frameMs: f64): void => {
  const w: i32 = gameWidth()
  const h: i32 = gameHeight()
  rasterGradient(GAME_FRAME, w, h, 0x101830, 0x302040)
  const x: f64 = STATE[1] + (STATE[0] - STATE[1]) * alpha
  rasterRect(GAME_FRAME, w, h, toI32(x), 80, toI32(x + 20.0), 100, 0xffd040, RASTER_SOLID)
  rasterText(GAME_FRAME, w, h, 6, 6, 1, "arrows move, space beeps", 0xf0f0f0)
}
```

A game with more than a few numbers of state keeps it in objects instead:
module storage of a class or `null` is
[root storage](interop.md#keeping-objects-between-calls-root-storage), and
the world in it, with every array and object it reaches, lasts from `init`
through every `step` and `draw` while memory stays bounded:

<!-- nish:ok --target wasm32 -->
```ts
class Ball {
  x: f64 = 0.0
  dx: f64 = 2.0
}

class World {
  balls: Ball[]
  constructor() {
    this.balls = []
  }
}

const world = new Array<World | null>(1)

export const init = (seed: i32): void => {
  const w = new World()
  w.balls.push(new Ball())
  world[0] = w
}

export const step = (nowMs: f64): void => {
  const w = world[0]
  if (w !== null) {
    for (const b of w.balls) {
      b.x = b.x + b.dx
    }
  }
}
```

The sections below take each part in turn.

## Drawing: `nish/raster`

`GAME_FRAME` is an `Int32Array` of 0xRRGGBB pixels, row by row, `gameWidth()`
pixels wide and `gameHeight()` tall; the page shows that much of it and
scales it to the canvas with sharp, square pixels. `nish/raster` draws into it.
Each function takes the pixels, the width and the height first, and clips to
them, so a shape half off the screen is drawn half:

- `rasterGradient(pixels, w, h, top, bottom)` fills the frame from one colour
  at the top to another at the bottom; drawing starts from it, or from a
  `rasterRect` over the whole frame.
- `rasterRect(pixels, w, h, x0, y0, x1, y1, colour, alpha)` fills a rectangle;
  `RASTER_SOLID` is full opacity, out of 256.
- `rasterDisc(pixels, w, h, x, y, radius, colour, alpha)` draws an
  anti-aliased disc at a fractional position.
- `rasterText(pixels, w, h, x, y, scale, text, colour)` writes text in a
  built-in 5 by 7 font; `rasterTextWidth(text, scale)` measures it first, to
  centre or right-align it.
- `rasterGlow`, `rasterTrail` and `rasterParticles` draw a soft glow, a
  fading trail and a particle pool, for effects. A trail whose `head` a game set
  outside its ring draws the points that land in the ring, and no others.

Draw the whole frame every time `draw` runs; the page does not clear it.

## Input: `gameReadInput`

The page writes each key, mouse and touch event into a queue in the module's
storage, and `gameReadInput(input, nowMs)` reads the queue into a `StepInput`
from `nish/input`, as a terminal game's input. Its `events` are `TermEvent`s
from `nish/term`:

- A key event has `type` `EVENT_KEY`, `key` (`KEY_LEFT`, `KEY_SPACE`, ...),
  and `action` `ACTION_PRESS`, `ACTION_REPEAT` or `ACTION_RELEASE`. The page
  sends a real release for every press, and releases every held key when the
  window loses focus or is hidden, so a key is never stuck down.
- A mouse event has `type` `EVENT_MOUSE`, the button, an `action`
  (`ACTION_MOVE` for a move) and `px`, `py`: the position in framebuffer
  pixels, already mapped through the scaling and the black bars around the
  frame. Moves are merged, so a step sees where the pointer is, not every
  place it passed. A held button is released when it comes up, even off the
  canvas, and when a context menu opens, the pointer is cancelled or the
  window loses focus.
- A touch holds a key down while it stays on a zone of the canvas: by default
  the left half holds `ArrowLeft` and the right half `ArrowRight`, and a short
  tap that does not move presses and releases `Enter`. A game written for the
  keyboard plays on a phone without a change.

The page reads only the keys a game uses — the arrows, space, Enter and
Escape by default — so the browser keeps the rest (a reload, a tab switch).
The page's `keys` option names others by their `KeyboardEvent.key`. A key held
with Ctrl, Alt or Meta is the browser's too (Alt+Left goes back), even one the
game reads.

`input.isDown(key, 0)` answers whether a key is held, from the `KeyState` the
input was built with. A `KeyState` cannot live in module storage, so a game
either keeps its own held flags from the events, as the game above does, or
rebuilds a `KeyState` from them each step, as `examples/game-starter` does.

## Sound: `nish/synth`

The page asks for every sound before the game starts. `sound(id)` makes the
samples, hands them over with `gameWriteSamples(samples, sampleRate)` and
returns what that returns; past its last sound it returns 0. Then any step or
draw plays one with `gamePlaySound(id)`, as often as it likes.

`nish/synth` makes the samples: `synthSilence(seconds, rate)` makes a buffer
of silence, and `synthTone(buffer, rate, start, length, fromHz, toHz, wave,
volume, decay)` adds a tone that sweeps from one pitch to another and fades
out, in a `SYNTH_SQUARE`, `SYNTH_TRIANGLE` or `SYNTH_NOISE` wave. Several
tones in one buffer make a chord or a jingle; `synthSemitone(hz, n)` steps a
pitch by semitones. All the sounds together hold at most 96,000 samples, about
four seconds at 22,050 Hz.

Browsers start sound only after the person presses a key or touches the page,
so the page holds its sounds until then; the game need not care. The game's
`muted` property on the page turns them off.

## Building

Copy `examples/game-starter` to a directory of your own, install the `nish`
package there, and build:

```console
$ npm install nish
$ node build.mjs
```

`build.mjs` writes `dist/`, one directory to serve: `game.wasm`, its loader
`game.mjs` and the loader's typings `game.d.ts`, `index.html`, and, under
`dist/nish/`, `nish/page/game` and the files it imports: `page-frame.mjs`,
`page-parts.mjs` and `page.mjs`, and five a page downloads only when its game
uses them: `page-socket.mjs` for `nish/host/socket`, `page-datagram.mjs` for
`nish/host/datagram`, `page-fetch.mjs` for `nish/host/fetch`,
`page-device.mjs` for `nish/host/device` and `page-save.mjs` for
`nish/host/save`. `page-gfx-help.mjs` and `page-gfx-advice.mjs` are the screen
a [browser without WebGPU](#browsers-without-webgpu) shows.

Beside them are the files that
[put the game on a phone's home screen](#installing-on-a-phone):
`manifest.webmanifest`, the icons, `sw.js` and `register.mjs`.

The build finds the toolchain in the installed package (`node_modules/nish`)
and the `nish` command in `node_modules/.bin`; `--nish <path>` names another
compiler, `--out <dir>` another directory and `--memory <MiB>` the memory size, and
`--no-install` leaves out `sw.js` and `register.mjs`. The
build empties its output directory first, so `--out` must name a new or empty
directory, or one an earlier build wrote; any other flag is refused. It runs two commands, which a build of
your own can run instead (`$NISH` is `node_modules/nish`):

```console
$ nish game.ts --target wasm32 --emit-dts out/game.d.ts --emit-link link.txt -o ll/
$ $NISH/scripts/build.sh ll/*.ll $NISH/runtime/runtime-wasm.c -o out/game.wasm \
    --profile wasm-host --memory 16 --link-file link.txt
```

`link.txt` carries the C files your `package.json` names in `nish.link` from
the first command to the second, and is empty when there are none, so a game
can [have C of its own](c-in-a-page.md) with no change to `build.mjs`. Such a
game needs a WASI sysroot (`WASI_SYSROOT`) and more memory for C's stack and
heap: the starter with one C file does not link at `--memory 16`, and does at
`--memory 32`.

`--emit-dts` writes `game.mjs`, the loader, next to `game.d.ts`; the page
imports it from beside the `.wasm`. The link also writes
`game.wasm.sites.json`, the table of the module's panic sites. The page does
not need it to run; passed to the loader as `imports: { sites }`, it makes a
panic's message end `at path:line:col`. `--memory 16` fixes the module's memory at
16 MiB, which the framebuffer, the sound samples and a game's own state fit in
with room to spare: a fixed memory never moves, so the page's views of the
framebuffer never go stale. The module has two memories, its own and the one
the page reads, which holds a copy of the framebuffer and the rest of the
game's storage, brought up to date as each call returns, plus 1 MiB through
which a call's values cross (`--exchange <MiB>` sizes it); that one is
about 3.5 MB on top of `--memory`. For Safari, which runs only one memory,
pass `--memories 1` to both commands, or run
`NISH_WASM_MEMORIES=1 node build.mjs`. A game that keeps its
world in root storage needs room on top for the runtime to move it, several
times the world's size when it is many small objects. The worst-case
formula in [sizing](interop.md#keeping-objects-between-calls-root-storage) is
the safe default; to size closer, measure the peak in a build with
`--memories 1` and no `--memory`, through the largest world the game reaches
(the peak grows with it), and give about 1.5 times that. The break director's
kept heap, the arena's offset after a keep
rather than its live objects alone, reaches 3.26 MB in 3.34 MB of memory.

## The page

The page is a canvas and one call:

```html
<canvas id="game" style="width: 100vw; height: 100vh"></canvas>
<script type="module">
  import { startGame } from "nish/page/game";

  const game = await startGame(document.getElementById("game"), "./game.wasm");
</script>
```

`startGame(canvas, wasmUrl, options?)` fetches and compiles the module while
it imports the loader, calls `init`, gathers the sounds, and starts the loop;
it resolves to the running game, or rejects when an option is malformed, the
start is aborted, the browser has no WebGPU, or the module cannot be fetched or
lacks an export it needs.
The game has:

- `presenter`, which draws the frames: `presenter.canvas` is the canvas it draws
  on;
- `module`, the module's exports, for a page that reads its storage (a score
  shown in HTML, say);
- `fps` and `refreshHz`, the frames drawn a second and the display's rate;
- `muted`, which turns sound off and on;
- `running`, false once the game has stopped;
- `stop()`, which ends the loop, removes every listener and closes the audio.

The options are all optional: `seed` (passed to `init`), `keys` (the keys the
game reads), `touch` (its zones and tap, or `false`), `stepsPerSecond` (60),
`maxStepsPerFrame` (8), `sound` (`false`, or `{ muted: true }` to start
muted), `onError` (below), `signal` (an
`AbortSignal`: aborting it rejects a start still loading, or stops the game),
`loader` (the loader, imported yourself, for a bundler), `loaderUrl` (the
loader's URL, when it is not the `.mjs` beside a `.wasm` URL), `imports`
(passed to the loader, such as `onPanic`), `socket` (for a game that
[talks to a server](#talking-to-a-server)) and `save` (the name of a game's
[saved progress](#saving-progress)). Without a bundler, an import map lets the browser find
`nish/page/game`, or the page imports the file by its path, as
`examples/game-starter` does.

A panic in `step` or `draw`, or a frame the presenter cannot show, stops the
game as `stop()` does and calls `onError(error)` once; without `onError` the
error is thrown from the animation frame, where the console shows it.

The canvas's CSS size decides how big the game looks; the page keeps its
drawing buffer at the canvas's size in device pixels and fits the frame in it,
with black bars to keep its shape.

## Serving

Any static server works. Serve the `.wasm` as `application/wasm` and the
browser compiles it while it downloads; with another type the page reads it
whole first and compiles that, which is slower to start but works. A page
opened as a `file://` URL cannot fetch the module: serve the directory, even
for a quick look:

```console
$ python3 -m http.server --directory dist
```

## Installing on a phone

A player can add the starter's page to a phone's home screen. It then has an
icon, opens without the browser's bars, and plays with no network once the
browser has stored it.

| | Android | iPhone |
| --- | --- | --- |
| The address | HTTPS | HTTPS |
| The build | `node build.mjs` | `NISH_WASM_MEMORIES=1 node build.mjs`, because Safari runs [one memory](#building) |
| The player | in Chrome, opens the menu and picks Install app or Add to Home screen; Chrome may offer it by itself | in Safari, taps Share, then Add to Home Screen; an iPhone never offers it |
| The icon | `icon-192.png`, `icon-512.png` and `icon-maskable-512.png`, named in the manifest | `apple-touch-icon.png`, named in `index.html` |
| Before playing offline | opens the game once with a network | opens the game once from its new icon with a network |

The one-memory build plays on Android too, so one build can serve both.

To make it your game, change these in your copy:

- `install/manifest.webmanifest`: `name`, `short_name` (the text under the
  icon) and the two colours;
- the four PNGs in `install/`, keeping their names and sizes. Android may cut
  `icon-maskable-512.png` to a circle, so keep its drawing in the middle 80%;
- `index.html`: the `<title>` and the `theme-color`.

Every other file and directory you put in `install/` is copied to `dist/` too,
and `sw.js` keeps it for offline play. It does not keep `.d.ts` files, or a file
or directory whose name starts with a dot.

### Playing with no network

`sw.js` is a service worker: a script the browser keeps, which answers the
page's requests. `build.mjs` writes into it the list of the files it built and
one hash of them all. The first visit stores every file, and later visits read
those files from the store. A request for anything else, such as a score sent
to your server, goes to the network as before.

Browsers run a service worker, and give a page WebGPU, only over HTTPS or on
`localhost`. Over plain HTTP, such as a phone opening your laptop's address,
the game does not play, and the page shows the
[WebGPU help](#browsers-without-webgpu) instead.

To publish a new version, build and replace the files on the server, `sw.js`
last: a browser that reads the new `sw.js` stores whatever the server answers
for the other files at that moment.

The browser compares `sw.js` in the background when the game is opened, and
stores a new build beside the one being played. An opening after that plays the new
build and deletes the old one. When a file of the new build fails to arrive,
the player keeps the old build whole. A tab that is playing from the store
holds the new build back in the other tabs too; a tab on its first visit plays
from the server and does not.

### Taking the worker away

`node build.mjs --no-install` builds a game that always loads from its server.
Use it from the start. Publishing it over a build that had the worker changes
nothing for a player who has already visited: their browser keeps the old
worker, which keeps answering with the old build. To release those players,
publish this as `sw.js` beside the new build:

```js
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => {
  const leave = async () => {
    const mine = `game-starter ${self.registration.scope} `;
    const names = (await caches.keys()).filter((name) => name.startsWith(mine));
    await Promise.all(names.map((name) => caches.delete(name)));
    await self.registration.unregister();
  };
  event.waitUntil(leave());
});
```

## Talking to a server

A game that imports
[`nish/host/socket`](standard-library.md#nishhostsocket) has one WebSocket.
It declares no import and the page needs no code for it: `startGame` finds the
socket's storage in the module and carries its messages to a browser
`WebSocket` around each step.

```ts
const state: i32 = socketState();
if (state === SOCKET_IDLE) {
  socketConnect("/ws");
}
let n: i32 = socketReceive(MSG, 0);
while (n >= 0) {
  // MSG[0] to MSG[n - 1] is one message from the server.
  n = socketReceive(MSG, 0);
}
if (state === SOCKET_OPEN) {
  socketSend(MSG, 0, 9);
}
```

That is the shape of a step: look at the state, read everything waiting, send.

- **States.** `socketState()` answers `SOCKET_IDLE` before the first connect,
  then `SOCKET_CONNECTING`, `SOCKET_OPEN`, `SOCKET_CLOSING` after
  `socketClose(code)`, and `SOCKET_CLOSED`. From idle or closed,
  `socketConnect(url)` starts again; a URL starting with `/` is the page's own
  host, so the same game runs wherever its server serves it.
- **The page acts between steps.** Nothing changes during one. After
  `socketConnect` answers `true` the state still reads as it did; the next
  step sees `SOCKET_CONNECTING`, and a later one `SOCKET_OPEN` or
  `SOCKET_CLOSED`. A message sent in a step leaves when the step ends, and one
  that arrives is there to read at the start of the next. A game therefore
  keeps what it is waiting for in its own storage and asks again each step,
  never in a callback.
- **Binary only.** A message is bytes, whole and in order: `socketSend(src,
  at, n)` queues `n` bytes of `src`, up to 262,140, and `socketReceive(dst,
  at)` copies the oldest into `dst` and answers its length, `SOCKET_EMPTY`
  with none waiting, or `SOCKET_SHORT` when `dst` is too small for it. The
  server sends binary too: on a text message the page closes the connection,
  and the game then reads close code 1003. The page sends the server no code
  with that close.
- **Queued is not sent.** `true` from `socketSend` means the message is
  queued for the end of the step, not that the server has it. A message still
  queued when the connection ends is dropped, never sent on the next
  connection: a game that must know a message arrived has the server answer
  it.
- **A refused send.** `socketSend` answers `false` when the message was not
  queued. With `socketLastError()` at 0 the reason may pass (the socket is not
  open yet, or the outbound storage is full), so keep the message and send it
  on a later step. A message past 262,140 bytes sets `SOCKET_TOO_LONG` and
  can never be sent.
- **Overflow.** What the game has not read yet waits in the page, in a queue
  of 4 MiB where each message counts as its bytes and 256 more. A game that
  stops reading, or a server that sends faster than the game reads, fills it,
  and the connection then closes with code 1009, as it does for a single
  message past 1,048,572 bytes.
- **Close codes.** Once the state is `SOCKET_CLOSED`, `socketCloseCode()` says
  why. It is the code the browser reports (1000 for a normal close, the code
  the server or the game's own `socketClose` gave, 1006 when the connection
  failed or dropped) or one of the page's own: 1003 and 1009 as above, 1006
  for a URL it refused, and 1002 when the game's socket storage was
  overwritten. Messages
  that arrived before the close can still be read, until the next
  `socketConnect`.

Every byte `socketReceive` hands over came from the network: check a
message's length and each field before using it, as for any untrusted input.

The page's `socket` option changes how it connects, and every field is
optional:

```js
const game = await startGame(canvas, "./game.wasm", {
  socket: { url: "wss://play.example.com/ws", maxQueuedBytes: 1 << 20 },
});
```

- `url` is used in place of the URL the game asks for, for a page whose server
  is on another host.
- `maxQueuedBytes` is the size of the page's inbound queue, in place of 4 MiB.
- `WebSocket` is the constructor to use in place of the browser's, for a test
  that hands the game a fake.

A game that reads typing also names its keys: the page hands over only the
keys its `keys` option lists, the arrows, space, Enter and Escape unless it
says otherwise.

[`examples/game-net-chat`](https://github.com/amritk/nish/tree/main/examples/game-net-chat)
is a whole game to copy: every player's cursor and chat lines, shared through
one WebSocket. `game.ts` is the game, with its message format, its reconnect
after a close and its checks on what arrives; `main.ts` is a small Nish server
that serves the page and relays each message to the other players; and
`build.mjs` builds both:

```console
$ node examples/game-net-chat/build.mjs --out dist
$ dist/server 8080 dist/page
game-net-chat: http://127.0.0.1:8080/
```

Open that address in two windows to see each one's cursor and lines in the
other.

### Asking a server first

A game often needs one small answer before it connects: which server to join, or
a token to join it with. `nish/host/fetch` makes one HTTP request at a time.
Start it in one step and look for the answer in the steps that follow:

<!-- nish:ok --target wasm32 -->
```ts
import { FETCH_DONE, FETCH_IDLE, fetchBody, fetchGet, fetchState, fetchStatus } from "nish/host/fetch";
import { socketConnect } from "nish/host/socket";
import { textRead } from "nish/host/text";
import { JSON_TOK_END, JSON_TOK_KEY, JSON_TOK_STRING, JsonLimits, JsonTokenizer } from "nish/json-tokenizer";

// The "room" of an answer such as {"room":"7"}, or null when the answer is too
// long for `body`, is not JSON or has no such string in its outer object.
const readRoom = (): string | null => {
  const body: u8[] = new Array<u8>(4096);
  const room: u8[] = new Array<u8>(256);
  const length: i32 = fetchBody(body);
  if (length < 0) {
    return null;
  }
  const json = new JsonTokenizer(body, 0, length, new JsonLimits());
  let roomLength: i32 = -1;
  let token: i32 = json.next();
  while (token > 0) {
    if (token === JSON_TOK_KEY && json.depth === 1 && json.keyEquals("room") && json.next() === JSON_TOK_STRING) {
      roomLength = json.stringInto(room, 0);
    }
    token = json.next();
  }
  return token === JSON_TOK_END ? textRead(room, roomLength) : null;
};

// One word: whether the answer has been read.
const ANSWERED = new Int32Array(1);

export const step = (nowMs: f64): void => {
  if (fetchState() === FETCH_IDLE) {
    fetchGet("session");
  }
  if (ANSWERED[0] === 0 && fetchState() === FETCH_DONE) {
    ANSWERED[0] = 1;
    const room: string | null = fetchStatus() === 200 ? readRoom() : null;
    if (room !== null) {
      // The game chooses the host. The server still chooses the rest of the URL.
      socketConnect(`/play/${room}`);
    }
  }
};

export const main = (): void => {};
```

- **It ends in one of two states.** `FETCH_DONE` is an answer of any status, a
  404 included, so read `fetchStatus()` too. `FETCH_FAILED` is no answer, and
  `fetchFailure()` says why. The example stops there. A game that tries again
  calls `fetchGet` once more, after a pause that it counts itself.
- **An answer is at most 64 KiB.** A longer one is `FETCH_FAILED` with
  `FETCH_TOO_LONG`. `fetchBody` answers -1 when your array is too short for the
  body.
- **A body may be incomplete.** The browser reports most broken answers, but not
  every one that [stops early](standard-library.md#nishhostfetch). `readRoom`
  answers null for JSON that is cut short.
- **The URL is read against the page's own address.** On a page at
  `/games/pong/`, `session` is `/games/pong/session` and `/session` is at the top
  of the same host. A `<base href>` in the page does not change that. Another
  host must allow the page with CORS headers, and gets none of the page's
  cookies.
- **Check what comes back.** The body is the server's. `JsonTokenizer` checks
  that it is JSON, and what the values may be is for the game to check. A URL
  taken whole from an answer would let the server choose the host. A room of
  `../other` still leaves `/play/`.

`fetchPost` sends up to 16 KiB with a content type. The
[library page](standard-library.md#nishhostfetch) has every call and reason.

In a `nish/gfx` program whose loop runs under `GFX_RUN_WAIT_EVENTS`, nothing
wakes the loop when an answer arrives. Call `requestRedraw()` on every frame
while a request is pending.

The page's `fetch` option changes how it asks, and every field is optional:

```js
const game = await startGame(canvas, "./game.wasm", {
  fetch: { base: "https://api.example.com/v1/", timeoutMs: 3000 },
});
```

- `base` is the URL that the game's are read against, in place of the page's.
- `timeoutMs` is how long the whole answer may take, in place of 8,000.
- `fetch` is called in place of the browser's, for a test that hands the game a
  fake.

### Datagrams, when late is worthless

On a WebSocket, one lost packet holds back every message behind it until it is
sent again. A player's position is out of date by then. A game that imports
[`nish/host/datagram`](standard-library.md#nishhostdatagram) sends such messages
as WebTransport datagrams: each arrives soon or not at all, and none waits for
another. Like the socket, it needs no import declared and no code in the page.

Not every browser has WebTransport, and some networks block the UDP under it.
The game then finds the state `DATAGRAM_CLOSED`, at the latest 8 seconds after
it asked unless the page sets `timeoutMs`, and opens a WebSocket instead. Only
the game can do that: it knows the other URL, and that its messages mean the
same on both.

If the game pins its server's certificate with a hash, think before it falls
back. Anyone between the player and the server can block UDP and so force the
WebSocket, which has no pin, only the browser's normal certificate check.

<!-- nish:ok --target wasm32 -->
```ts
import {
  DATAGRAM_CLOSED,
  DATAGRAM_IDLE,
  DATAGRAM_OPEN,
  datagramConnect,
  datagramReceive,
  datagramSend,
  datagramState,
} from "nish/host/datagram";
import {
  SOCKET_IDLE,
  SOCKET_OPEN,
  socketConnect,
  socketReceive,
  socketSend,
  socketState,
} from "nish/host/socket";

// One message, received or sent: longer than any the server sends.
const MESSAGE = new Array<u8>(2048);

// Asks for a session once, then for a socket once if there is no session.
const connect = (): void => {
  if (datagramState() === DATAGRAM_IDLE) {
    // `[]`: no pinned certificate, the browser's normal check.
    if (!datagramConnect("/play", []) && socketState() === SOCKET_IDLE) {
      socketConnect("/ws");
    }
  } else if (datagramState() === DATAGRAM_CLOSED && socketState() === SOCKET_IDLE) {
    socketConnect("/ws");
  }
};

// Sends one position on whichever is open; `false` when neither took it.
const send = (message: readonly u8[], n: i32): boolean => {
  if (datagramState() === DATAGRAM_OPEN) {
    return datagramSend(message, 0, n);
  }
  return socketState() === SOCKET_OPEN && socketSend(message, 0, n);
};

// The next message from either; below 0 when nothing waits.
const receive = (message: u8[]): i32 => {
  const n: i32 = datagramReceive(message, 0);
  return n >= 0 ? n : socketReceive(message, 0);
};

export const step = (nowMs: f64): void => {
  connect();
  let n: i32 = receive(MESSAGE);
  while (n >= 0) {
    // MESSAGE[0] to MESSAGE[n - 1] is one message from the server.
    n = receive(MESSAGE);
  }
  MESSAGE[0] = 1;
  send(MESSAGE, 1);
};

export const main = (): void => {};
```

A burst is fine up to a limit: one step can send 16 KiB, counting 4 bytes more
for each datagram, which is 13 datagrams of 1,200 bytes. In a `nish/gfx`
program the steps of one frame share it. Past that `datagramSend` answers
`false`. The server has a limit too: one written with `nish/net/webtransport`
holds 8 datagrams for each connection until it reads them, so a burst of more
can lose some. Send a large one over a few steps.

What a step sends goes to the browser when the step ends. In Chrome, Edge,
Firefox 160 and later and Safari 27.3 and later, the browser takes up to 64 at
once, so a slow frame loses nothing. In Chrome that holds up to about 32
datagrams a frame, at 30 ms a frame; with more, the page drops some and counts
them. In Safari 26.4 to 27.2 and Firefox before 160, slow frames can lose
datagrams. On a slow connection old datagrams make way for new ones. The browser
drops what it has held too long. Past 64 datagrams the browser has not sent, the
page drops what has waited over 50 ms, as soon as the game sends newer ones.
`datagramDropped(DATAGRAM_SENT)` counts only what the page dropped or the
browser refused, so 0 does not mean that all of them arrived. To know that, have
the server answer with the number of the last message it got.

In a `nish/gfx` program whose loop runs under `GFX_RUN_WAIT_EVENTS`, nothing
wakes the loop when a session opens, fails or times out, or when a datagram
arrives. Call `requestRedraw()` on every frame while the program connects or
expects messages, or use the continuous mode.

- **Number your messages.** A datagram may be lost, arrive twice, or arrive
  after a newer one. Put a counter in each and ignore one older than the last
  you used. Send the whole of what matters each time, not what changed since a
  message that may never have arrived.
- **What must arrive goes over the socket.** Chat, a score, the start of a
  round: a datagram is never sent again. A game can hold a session and a socket
  open together.
- **Keep them small.** `datagramMaxSize()` is the longest datagram the path
  takes now, usually 1,000 to 1,200 bytes, and a longer one is refused with
  `DATAGRAM_TOO_LONG`. It can change while the session is open. Split a large
  snapshot into datagrams that each make sense alone.
- **Read everything, every step.** The page keeps only the newest 64 datagrams
  that arrived since the last step. The older ones go, and
  `datagramDropped(DATAGRAM_RECEIVED)` counts them. A datagram longer than the
  array it is read into stays where it is and holds up the ones behind it, so
  read into one as long as the longest your server sends.
- **Closed has a reason.** `datagramCloseReason()` tells a browser without
  WebTransport (`DATAGRAM_UNAVAILABLE`) from a server that refused
  (`DATAGRAM_REFUSED`), one that never answered (`DATAGRAM_TIMED_OUT`), a
  session one side closed (`DATAGRAM_ENDED`) and one that was lost
  (`DATAGRAM_LOST`). From closed, `datagramConnect` starts again.

The server is one that speaks WebTransport over HTTP/3, such as
[`examples/relay`](https://github.com/amritk/nish/tree/main/examples/relay),
and the page must itself be served over `https:` or from `localhost`. For a
server with a self-signed certificate, pass the certificate's SHA-256 as 32
bytes in place of the empty array: the browser then accepts that certificate
and no other, if it is an ECDSA P-256 one valid for at most 14 days.

The page's `datagram` option changes how it connects, and every field is
optional:

```js
const game = await startGame(canvas, "./game.wasm", {
  datagram: { url: "https://play.example.com:4433/play", timeoutMs: 3000 },
});
```

- `url` is used in place of the URL the game asks for. The game's certificate
  hash is then ignored, because it belongs to the game's own URL.
- `certHash` is a `Uint8Array` of 32 bytes to pin in place of the game's.
- `timeoutMs` is how long the server has to answer, in place of 8,000.
- `WebTransport` is the constructor to use in place of the browser's, for a
  test that hands the game a fake.

## Vibrating and sharing

A game on a phone can shake it when something lands, and offer the player's
score to the apps they share with. `nish/host/device` does both. In this game
each tap, or Enter, is a hit, and after ten hits the next one shares the round:

<!-- nish:ok --target wasm32 -->
```ts
import { DEVICE_UNSUPPORTED, deviceShare, deviceShareState, deviceVibrate } from "nish/host/device"
import { GAME_FRAME, gameHeight, gameReadInput, gameSetSize, gameWidth } from "nish/host/game"
import { StepInput } from "nish/input"
import { rasterGradient, rasterText } from "nish/raster"
import { ACTION_PRESS, EVENT_KEY, KEY_ENTER, KeyState } from "nish/term"

const HITS = new Float64Array(1)
const ROUND: f64 = 10.0

export const init = (seed: i32): void => {
  gameSetSize(320, 180)
}

export const step = (nowMs: f64): void => {
  const input = new StepInput(new KeyState())
  gameReadInput(input, nowMs)
  for (const e of input.events) {
    if (e.type !== EVENT_KEY || e.action !== ACTION_PRESS || e.key !== KEY_ENTER) {
      continue
    }
    if (HITS[0] < ROUND) {
      HITS[0] = HITS[0] + 1.0
      deviceVibrate(40)
    } else {
      deviceShare("Home run!", `I made ${HITS[0]} hits. Can you?`)
      HITS[0] = 0.0
    }
  }
}

export const draw = (alpha: f64, frameMs: f64): void => {
  const w: i32 = gameWidth()
  const h: i32 = gameHeight()
  rasterGradient(GAME_FRAME, w, h, 0x101830, 0x302040)
  rasterText(GAME_FRAME, w, h, 6, 6, 1, `${HITS[0]} hits`, 0xf0f0f0)
  // No share sheet here, so no button for one.
  if (HITS[0] >= ROUND && deviceShareState() !== DEVICE_UNSUPPORTED) {
    rasterText(GAME_FRAME, w, h, 6, 160, 1, "Tap to share", 0xf0f0f0)
  }
}
```

- **Vibration is a request.** `deviceVibrate(ms)` takes 1 to 1,000. An iPhone
  has none for web pages and a computer has nothing to shake, and the game is
  not told, so never make it the only sign of something. A browser refuses it
  before the player's first tap or key on the page.
- **A share needs a tap.** Call `deviceShare` in the step that reads the tap.
  When the browser finds that tap too old, the page waits up to 10 seconds and
  opens the sheet on the next tap or key.
- **The page's own address goes with it**, as it is at that moment, its query
  and fragment included. The game chooses the title and the text, at most 1,024
  bytes each.
- **It ends in one of two states.** `deviceShareState()` is `DEVICE_WAITING`
  until the player has chosen, then `DEVICE_SHARED` or `DEVICE_CANCELLED`.
  Another share is refused while one waits.
- **Some browsers have no share sheet**, and none has one on a page served over
  plain `http:` from another machine. The state is then `DEVICE_UNSUPPORTED`
  from the first step on. A page in a frame needs `allow="web-share"` on it.

In a `nish/gfx` program whose loop runs under `GFX_RUN_WAIT_EVENTS`, call
`requestRedraw()` after `deviceVibrate` or `deviceShare`: the page acts on a
request just before the next frame. Call it on every frame while the state is
`DEVICE_WAITING` too, because nothing wakes the loop when the sheet closes. The
[library page](standard-library.md#nishhostdevice) has the calls and states.

## Saving progress

`nish/host/save` keeps up to 16 KiB of text for the next visit. The page names
the save:

```js
await startGame(canvas, "game.wasm", { save: "ten-seconds" });
```

In this game a round lasts ten seconds, each tap or Enter is a hit, and the best
round is there again after a reload:

<!-- nish:ok --target wasm32 -->
```ts
import { GAME_FRAME, gameHeight, gameReadInput, gameSetSize, gameWidth } from "nish/host/game"
import { SAVE_OFF, SAVE_REFUSED, saveOpen, saveRead, saveState, saveWrite } from "nish/host/save"
import { StepInput } from "nish/input"
import { JsonWriter } from "nish/json"
import { JsonLimits } from "nish/json-tokenizer"
import { JsonDecoder, jsonDecode, jsonEncode } from "nish/json-typed"
import { rasterGradient, rasterText } from "nish/raster"
import { ACTION_PRESS, EVENT_KEY, KEY_ENTER, KeyState } from "nish/term"

class Progress {
  best: f64 = 0.0
  rounds: f64 = 0.0
}

// [0] hits this round, [1] the best round, [2] rounds played.
const COUNTS = new Float64Array(3)
// [0] when this round began, or 0 before the first step.
const BEGAN = new Float64Array(1)
const ROUND_MS: f64 = 10000.0

/** What the save holds, or a fresh start when it holds nothing usable. */
const load = (): Progress => {
  const text = saveRead()
  const bytes: u8[] = []
  for (let i: i32 = 0; i < toI32(text.length); i += 1) {
    bytes.push(toU8(text.charCodeAt(i)))
  }
  const found = new Progress()
  const decoder = new JsonDecoder(bytes, 0, toI32(bytes.length), new JsonLimits())
  return jsonDecode(decoder, found) === 0 && found.best >= 0.0 && found.rounds >= 0.0
    ? found
    : new Progress()
}

const keep = (): void => {
  const progress = new Progress()
  progress.best = COUNTS[1]
  progress.rounds = COUNTS[2]
  const writer = new JsonWriter(new Array<u8>(64), 0)
  jsonEncode(writer, progress)
  saveWrite(writer.text())
}

export const init = (seed: i32): void => {
  gameSetSize(320, 180)
  saveOpen("ten-seconds")
  const progress = load()
  COUNTS[1] = progress.best
  COUNTS[2] = progress.rounds
}

export const step = (nowMs: f64): void => {
  if (BEGAN[0] === 0.0) {
    BEGAN[0] = nowMs
  }
  const input = new StepInput(new KeyState())
  gameReadInput(input, nowMs)
  for (const e of input.events) {
    if (e.type === EVENT_KEY && e.action === ACTION_PRESS && e.key === KEY_ENTER) {
      COUNTS[0] = COUNTS[0] + 1.0
    }
  }
  if (nowMs - BEGAN[0] >= ROUND_MS) {
    // The round is over: the one moment there is something new to keep.
    COUNTS[1] = Math.max(COUNTS[1], COUNTS[0])
    COUNTS[2] = COUNTS[2] + 1.0
    keep()
    COUNTS[0] = 0.0
    BEGAN[0] = nowMs
  }
}

export const draw = (alpha: f64, frameMs: f64): void => {
  const w: i32 = gameWidth()
  const h: i32 = gameHeight()
  rasterGradient(GAME_FRAME, w, h, 0x101830, 0x302040)
  rasterText(GAME_FRAME, w, h, 6, 6, 1, `${COUNTS[0]} hits, best ${COUNTS[1]}`, 0xf0f0f0)
  const state = saveState()
  if (state === SAVE_OFF || state === SAVE_REFUSED) {
    rasterText(GAME_FRAME, w, h, 6, 160, 1, "Your best is not being saved", 0xf0f0f0)
  }
}
```

- **Read in `init`** (`setup` in a `nish/gfx` program), and write when something
  changed, not in every frame. The page stores the last write of a step after
  the step, one that `init` made included, and one still waiting when the
  player leaves. A write made while drawing waits for the next step: a
  `nish/gfx` page that waits for events calls `requestRedraw()` after it.
- **Expect any text.** A player can edit a save, and an older version of the
  game may have written it. Decode it, check the values, and start fresh when
  either fails. Keep no secret in it.
- **Go on without one.** Where the browser blocks storage the state is
  `SAVE_OFF`, and `saveOpen` and `saveWrite` answer `false`. Where it is full,
  `saveWrite` answers `true`, because the page has not tried yet, and the state
  is `SAVE_REFUSED` on a later step. That write is gone after a reload, and the
  next one tries again.
- **The page's name for the save is the one that counts.** It is 1 to 64
  lowercase letters, digits and `-`, starting with a letter or a digit, and not
  a name Windows keeps for a device, such as `con`: another name rejects the
  start. The browser keeps the save under `nish:` and that name. Every page of
  one site shares its storage, so give each game its own name.
- **Save text, not bytes.** The page does not keep a string that is not valid
  UTF-8: the state is `SAVE_REFUSED` on a later step, and the old save stays. A
  desktop build keeps one.
- **Two tabs share one save**, and the last write wins. Nothing tells the other.

The same calls keep a file when the program is built for Linux, macOS or
Windows: there the name given to `saveOpen` counts, and `saveState()` knows as
soon as `saveWrite` returns. The [library page](standard-library.md#nishhostsave)
says where the file goes.

## Browsers without WebGPU

The page draws through WebGPU and nothing else. In a browser that gives it
none, `startGame` rejects with an error whose `code` is `"no-adapter"` and whose
`reason` says why: `"insecure"` (the address is not `https://` or localhost),
`"no-webgpu"` (the browser has no WebGPU, or has it off), `"no-adapter"` (no GPU
it will use) or `"no-device"`. No other error has a `reason`. Pass that error
to `nish/page/gfx-help`, which fills an element with how to turn WebGPU on in
the viewer's browser, or the browsers that have it:

```js
try {
  await startGame(document.getElementById("game"), "./game.wasm");
} catch (error) {
  if (error.reason === undefined) throw error;
  const { showGfxHelp } = await import("nish/page/gfx-help");
  const help = document.createElement("main");
  document.getElementById("game").replaceWith(help);
  showGfxHelp(help, error);
}
```

A page that copies the runtime's files beside itself needs `page-gfx-help.mjs`
and `page-gfx-advice.mjs`, which it imports. The screen has no styles of its
own; [Games with `nish/gfx`](gfx-games.md#in-a-browser) says more about it.

A GPU can also be lost while the game runs: a driver restarts, or the browser
takes it back. The game then stops and `onError` gets the error, as when a
call into the module fails. Reload the page, or call `startGame` again, to
start over from the [saved progress](#saving-progress).

## 120 and 240 Hz displays

A game should move at the same speed on every display, and look smooth on a
fast one. The page does both by keeping the steps and the frames apart:

- `step` runs at a fixed rate, 60 times a second, whatever the display does.
  A game's physics count in steps, never in frame times, so the game plays the
  same everywhere, and a seeded game replays the same.
- `draw` runs once per display frame: 60 times a second on a 60 Hz display,
  240 times on a 240 Hz one. Between two steps it gets `alpha`, how far the
  display is between them, and draws each moving thing at
  `last + (now - last) * alpha`. That is why the game above keeps where the
  square was a step ago: a 240 Hz display then shows four positions between
  every two steps instead of the same one four times.

A slow frame runs the steps it missed, at most `maxStepsPerFrame` of them; a
frame over a quarter of a second, a hidden tab or a debugger's pause, counts
as a quarter second, so the game does not race to catch up. `game.refreshHz`
reads the display's rate and `game.fps` counts the frames actually drawn.
