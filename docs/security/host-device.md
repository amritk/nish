# Security record: `nish/host/device` and its page half

The record of what a browser game does to a phone by importing
`nish/host/device`: the module's storage, and the page file that vibrates the
phone and opens the share sheet. The module's storage is read by page code that
must not trust it, and what it asks for is done to the player's own device. This
record says what is bounded or refused, what is not, and which test pins each
answer. The design is
[the WP111 note](https://github.com/amritk/nish/blob/main/docs/wp111-realtime-3d-pages.md).
It was written on top of `main` at `577fd16f`, in the change that adds the
files, and names functions rather than lines, so it has no `file:line` anchors
to move.

**Result.** A program can vibrate the phone for at most a second at a time, and
ask for the share sheet with at most 1,024 bytes of title and 1,024 of text. The
browser opens that sheet only close after a tap, and only the player sends
anything from it. The address shared is always the page's own. One share is
under way at a time, and one that the browser refused for want of a tap is asked
for once more, inside a tap in the next 10 seconds, or dropped. Two findings,
both Low: one decided and one open.

## Scope

| File | What |
| --- | --- |
| `std/host/device.wasm32.ts` | the module as a page runs it: its control words, its storage and every call |
| `std/host/device.ts` | the native twin, whose calls answer `false` and whose state is `DEVICE_UNSUPPORTED` |
| `runtime/page-device.mjs` | `attachDevice`: the vibration, the share, the wait for a tap, and every read of module storage |
| `runtime/page-device.d.ts` | its types |

`runtime/page-parts.mjs` gains one entry, `DEVICE_CTRL`, that names the page
file to load. How a part is chosen and loaded is
[host-socket.md](host-socket.md)'s.

Out of scope:

- The browser's own rules: when it opens a share sheet, when it vibrates, and
  the `web-share` permission that a frame needs.
- The share sheet, and what the app the player picks does with the text.

## Threat model

1. **The module's storage.** The page treats every word and byte it reads there
   as untrusted, because a bug in the program can write anything to it.
2. **A program that would misuse the phone.** It can ask in every step, for
   anything the storage can hold. Each request is bounded here, and by the
   browser; how many there are is not.

The page's own code, the compiler and the browser are trusted.

## Findings

| Id | Severity | Where | Description | Disposition |
| --- | --- | --- | --- | --- |
| HV-1 | Low | `std/host/device.wasm32.ts` (the module declares no capability) | A capability report does not show that a game vibrates the phone or opens its share sheet, because the page does both and the module only writes its own storage. | **Decided**, as HS-1 in [host-socket.md](host-socket.md#findings) was: capabilities do not govern what a page does; the browser does, which wants a tap for each. Both builds compile with twelve capabilities denied ("link/std_host_device_wasm32: exits with 0 and stdout matches expected.out" and "link/std_host_device: exits with 0 and stdout matches expected.out", whose `args` deny them). |
| HV-2 | Low | `runtime/page-device.mjs` (`ask`, `onTap`) | CI runs the page half under Node with a stand-in for `navigator`. No real share sheet was opened and no phone was vibrated: Chromium on Linux has no `navigator.share`. | **Open.** When Chromium counts an event as a tap was [run by hand](#tests), with a stand-in for the sheet that asked the browser's own `userActivation`. |

## Properties verified

The checks that `tests/host-device/mutant-list.mjs` names were seen to fail with
what they pin removed, and every CI run repeats it: on 34 mutants of
`runtime/page-device.mjs` and one of its entry in `runtime/page-parts.mjs`, each
with one guard or one step taken out or changed. The list names the check that
fails first for each.

Every other check named here is a record of what passed, not of what was seen to
fail. That is every "module:" check, since no mutant touches the Nish half, and
some of the page's.

### Only the player shares

- The page calls `navigator.share`, which shares nothing until the player picks
  a target. A sheet that the player closes, or that fails, is `DEVICE_CANCELLED`
  ("share: a sheet the player closed reads cancelled", "share: and so does one
  that failed"). The program is not told which target it was.
- A share refused for want of a tap waits for one ("tap: a share refused for
  want of a tap keeps waiting", "tap: nothing is asked again without one"), for
  10 seconds ("tap: the wait is ten seconds", "tap: none in ten seconds is
  cancelled", "tap: and a later tap opens nothing"). It is asked for once more
  and no oftener ("tap: a touch and the click it causes open the sheet once",
  "tap: a second refusal is the last").
- So within those 10 seconds the sheet can open on a tap the player meant for
  something else in the game. It shares nothing by opening, and the player can
  close it.
- Nothing here counts the total. Once a share ends the module takes another
  ("module: one that ended can be followed by another"), so a program that asks
  in every step can bring the sheet back on each later tap, for as long as it
  runs. Each one still shares nothing until the player picks a target.
- The page listens for taps only while a share waits for one, and reads nothing
  from the event.

### What is shared

- The address is the page's own, read at that moment ("share: the page's title,
  text and own address reach the browser", "share: the address is the page's
  when it is shared"). The module has no word for another. Its query and
  fragment are included, so a page that keeps a secret in its address shares it.
- The title and the text are the program's, and may hold anything, a web address
  included. The share sheet is where the player sees them.
- Neither is markup. The page hands both to `navigator.share` as plain strings,
  tags and all ("share: the page's title, text and own address reach the
  browser", whose text has a `<b>` in it), and puts neither in its own document.
  What the app the player picks makes of them is that app's.
- What is shared after a wait is what was asked for, copied out at the time
  ("tap: it shares what was asked for").

### One share at a time

- A second request is refused by the module while one is under way ("module:
  another is refused then, and changes nothing the page reads", "tap: another
  share is refused while it waits"), and dropped by the page when a program
  writes the word itself ("share: a request written over one under way is
  dropped").
- An open sheet has no time limit ("share: it waits while the sheet is open, on
  no clock"): the player may take as long as they like, and the game runs on.

### Vibration

- One request is 1 to 1,000 milliseconds. The module refuses any other
  ("module: any other is refused, and changes nothing") and the page ignores one
  written anyway ("vibrate: a length the module's calls never write does
  nothing").
- Each is taken once and replaces the last ("vibrate: a request is taken once",
  "vibrate: two in one step are the last"), so vibration ends within a second of
  the last request.
- A game that asks in every step can keep the phone vibrating while it runs.
  Nothing here counts the total.

### The page reads module storage as untrusted

- `attachDevice` refuses a layout it could not use: "attach: a DEVICE_CTRL too
  short is refused", "attach: and one that is no words' place", "attach:
  DEVICE_CTRL without its siblings is refused" and "attach: storage too short is
  refused".
- Each length the module writes is checked against its storage before a byte is
  read ("share: a length past its storage is cancelled, and nothing is shared").
- An unknown request does nothing ("share: a request word it does not know is
  ignored").
- The title and the text are copied before they are decoded, and bytes that are
  not UTF-8 are replaced ("share: a shared memory's text is copied before it is
  decoded", "share: bytes that are no UTF-8 are replaced").
- Whether there is a share sheet, and whether a share is under way, are the
  page's own to remember: it never reads back the state it writes
  ("unsupported: a request written anyway is refused").
- The page writes one word of the module's besides clearing the two requests: a
  number from 0 to 4. No text of the page's or the browser's reaches the module.

### Closing the page's half

`close()` ends the wait for a tap, and nothing is written afterwards ("close: a
sheet that ends afterwards writes nothing", "close: nothing listens for a tap",
"close: a refusal that arrives afterwards waits for no tap", "parts: closing
them stops the wait for a tap"). A sheet that is open stays open: a page has no
call that closes one. A vibration under way ends by itself.

### The module's own bounds

A title or a text over 1,024 bytes is refused, and asks for nothing ("module: a
title over 1,024 bytes is refused", "module: so is a text", "module: 1,024 bytes
of each are taken").

### A program that does not import it is unchanged

`node tests/run.js host-device-size` compiles a program with the import and one
without: the second has no `DEVICE_` entry in its layout, so the page loads no
code for it.

## Divergences from the native build

A native program has no page: `deviceVibrate` and `deviceShare` answer `false`
and `deviceShareState` is `DEVICE_UNSUPPORTED` from the start
("link/std_host_device: exits with 0 and stdout matches expected.out").

## Tests

`node tests/run.js host-device` runs every section below, and
`node tests/run.js std_host_device` the two link cases. None needs a browser.

- `host-device`: the module's calls and the page's `attachDevice` under Node,
  with a stand-in for `navigator`, for taps and for the clock
  (`tests/host-device/check.mjs`). Then the same check under each mutant
  (`tests/host-device/mutants.mjs`).
- `host-device-size`: a program with the import and one without it.
- `host-device-scope`: `scripts/security-scope.mjs` refuses each of the three
  code files when no record's scope names it.

Run once by hand, in headless Chromium on Linux, with a stand-in for
`navigator.share` that refused with `NotAllowedError` unless the browser's own
`navigator.userActivation.isActive` was true:

- with no stand-in, the state was `DEVICE_UNSUPPORTED` before the first step;
- with no tap before it, or one 6 seconds before, a share was refused and
  waited. One 0.3 seconds after a click opened at once;
- a mouse click, a touch and the A key each opened a waiting share, once. Escape
  did not, and the share went on waiting;
- `navigator.vibrate` answered `false` before the first tap and `true` after it.
