# Security record: `nish:term` (raw mode, stdin reads, terminal size) and `std/term`

The record covers the terminal module added in #854 (dd4df49) and the
`std/term` screen and key decoder it serves. Anchors are at `804120e`,
except the `std/term.ts` lines WP95 S5 (#2482) moved, which are at that change.

**Result.** Five findings (one Medium, four Low), all fixed. There is no
memory-safety finding. `readStdin`'s range is checked
before `read`. The ioctl result is copied field by field into a two-element
answer. Every index in `std/term` is checked. Two Low findings break the
documented guarantee that the terminal is put back on every fatal signal:
the caught-signal list is incomplete (TERM-1), and a signal can land between
the `tcsetattr` and the flag (TERM-2).

One Medium finding is a panic on attacker input: a pty
resized to a large size makes `Screen.resize` overflow an i32 multiply or
run out of memory (TERM-3). One Low finding is a CSI parameter run the key
decoder holds without a cap (TERM-4). One Low finding is doc drift in this
area's runtime record (TERM-5).

## Scope

| File | Functions |
| --- | --- |
| `runtime/runtime-term.c` | `nish_stdin_ready`, `nish_read_stdin`, `nish_wait_stdin`, `nish_terminal_size`, `nish_term_mask`/`hold`/`drop`, `nish_term_restore`, `nish_term_leave`, `nish_term_enter`, `nish_term_catch`, `nish_term_on_signal`, `nish_term_set`, `nish_set_raw_mode` |
| `runtime/runtime.c` | `nish_fatal_hook`, `nish_fatal_exit`, the panic paths that reach them |
| `runtime/runtime-host.c` | `nish_signal_fd` (only where it replaces term's handlers) |
| `std/term.ts` | `Screen` (`resize`, `put`, `flush`), `Canvas` constructor, `KeyDecoder` (`feed`, `poll`), `termDecodeKeys` |
| `src/` | the `nish:term` builtins' checker rules (capability `tty`, the wasm refusal, aliasing) and the slice check emitted before `nish_read_stdin` |

Added after the audit, with `setTerminalRestore` (#876, at `b528555`):
`nish_set_terminal_restore`, `nish_term_write_out`, `nish_term_finish` and
`nish_term_arm`, read for the same threat model. The bytes they write come
from the program, not from stdin or a signal. They are refused past
`NISH_TERM_RESTORE_MAX` (4,096) before the `memcpy` into a buffer of that
size, published by swapping one word after the copy so a handler sees the
old bytes or the new ones, and written once, by `write` alone, with every
signal blocked. No finding. The handlers it arms are TERM-1's, so the
restore bytes go out on every signal TERM-1's fix catches.

Out of scope: the rendering of `std/term` output by the terminal emulator;
`runtime/nish.mjs`'s browser and Node adapters beyond the parity checks
named below; WASI hosts' own stdin; threads other than the one that armed raw
mode, whose stack overflow is documented as not restored.

## Threat model

The attacker writes the bytes on stdin, which can be a terminal, a pipe or a
file. The attacker can send the process any signal its user can send, and
can resize the terminal (`TIOCSWINSZ` on the pty, or a terminal emulator
with an arbitrary window). The attacker does not control the program text
or its arguments. A win is:

- memory read or written out of bounds;
- a panic, unbounded loop or unbounded allocation on input;
- the terminal left in raw mode after the process ends;
- an EINTR or short-read bug;
- an ioctl size trusted;
- wrong behaviour when stdin is not a terminal;
- a capability bypass;
- a break of docs/security/runtime.md's invariants.

## Findings

| Id | Severity | Where | Description | Disposition |
| --- | --- | --- | --- | --- |
| TERM-1 | Low | `runtime/runtime-term.c:364-371` (`nish_term_set`) | The terminal is restored only for the signals in a fixed list. SIGIO/SIGPOLL, SIGPWR, SIGSTKFLT, SIGRTMIN..SIGRTMAX (and SIGEMT on Darwin) also end the process by default, are not caught, and leave the terminal raw. This contradicts `docs/LANGUAGE.md:7784` and `docs/guide/using-nish/terminal.md:82` | Fixed. `nish_term_arm` (in `nish_term_set` at the anchor; #876 moved it into its own function) catches every signal from 1 to `SIGRTMAX` that is at `SIG_DFL` and whose default ends the program; the ones a default ignores or that stop it are skipped by name ("term_pty: SIGIO, SIGPWR, SIGSTKFLT and SIGRTMIN each leave the terminal as it was") |
| TERM-2 | Low | `runtime/runtime-term.c:270-275` (`nish_term_enter`), reached from `:326` and `:373` | `nish_term_raw` is set after `tcsetattr` returns. A fatal signal that lands between the kernel's switch and the store finds the flag clear, restores nothing, and dies with the terminal raw. Measured: 6 of 300 SIGTERMs sent to a loop of `setRawMode(true/false)`. The order is deliberate, so that a signal during a TCSAFLUSH drain or a SIGTTOU stop does not call `tcsetattr` from the background | Fixed. `nish_term_entering` is set across the `tcsetattr`; while it is set, `nish_term_restore` asks `tcgetattr`, which is allowed from the background, and restores only if the terminal already holds the raw settings. 0 of 300 after the fix ("term_pty: SIGTERM sent while a loop enters and leaves raw mode never leaves the terminal raw (200 tries)") |
| TERM-3 | Medium | `std/term.ts:829` (`Screen.resize`); `:1256` (`Canvas`) | `terminalSize()` answers `ws_col`/`ws_row` up to 65535 each. `width * height` and `cells * 64 + 64` are checked i32 arithmetic. A size above about 5793 x 5793 panics with `attempt to multiply with overflow`, and 20000 x 20000 panics with `nish: out of memory`. The panic restores the terminal, and nothing is read or written out of bounds | Fixed. `resize` clamps each side to 4096 (`termSide`) and the cell count to `TERM_MAX_CELLS` (1,048,576), and `Canvas` takes its size from the clamped screen; `docs/guide/` states the caps ("link/std_term: exits with 0 and stdout matches expected.out", the line "a 65535 x 65535 screen is 4096 x 256") |
| TERM-4 | Low | `std/term.ts:2155` (`termDecodeKeys`), `:1668` (`KeyDecoder.feed`) | An `ESC [` followed by parameter bytes (0x20-0x3F) is held until a final byte arrives or `escapeTimeoutMs` passes, with no cap on length. Each `feed` copies the held bytes again. Measured with 4096-byte reads and a real clock: 344,064 bytes held at most, 16.8 ms for the worst `feed`, about 5x the time of plain input. It is bounded only by the timeout, so a caller whose `nowMs` does not advance holds input without limit | Fixed. A run longer than `TERM_MAX_CSI_PARAMS` (32) gives the ESC up as `KEY_ESCAPE` at once and decodes what follows as plain input ("link/std_term: exits with 0 and stdout matches expected.out", the lines "ESC [ 32 parameters A" and "ESC [ and 4000 parameters: 4002 keys, the first escape") |
| TERM-5 | Low | `docs/security/runtime.md:7-17`, `:143` | The scope table has no `runtime-term.c` row. The `waitpid` row says "the only handler the runtime installs is `SA_RESTART`", written before the term handlers existed. They are `SA_RESTART` too, so the property holds, but the reason is stale | Fixed. `runtime.md` has the row, and the `waitpid` reason names every handler the runtime installs |

## Properties verified

**`readStdin` cannot read past its buffer.** `offset < 0`, `count < 0`,
`offset + count > length` and an overflowing `offset + count` each panic with
`slice out of range` before `read` is called, and `count == 0` answers 0.
Checked by a scratch program. The emitted check is pinned
("term_calls: IR matches golden", "term_import: IR matches golden"), but no
run-time negative test exercises it.

**`terminalSize` trusts no ioctl size.** `TIOCGWINSZ` fills a stack
`struct winsize`, and only `ws_col`/`ws_row` are copied into the two-element
answer. Off a terminal it answers `[-25, 0]` ("caps_tty: under the prelude
terminalSize answers -25 off a terminal, as natively").

**Off a terminal nothing is changed.** `setRawMode` answers -25 and the
reads still work over a pipe ("term_calls: over a pipe readStdin reads the
four bytes waiting, waitStdin sees the end, and the terminal questions
answer false and -25"; "term_calls: over a pipe held open with nothing in it
readStdin answers -11 and waitStdin(50) times out after at least 50 ms";
"term_import: waitStdin and readStdin drain a thousand piped bytes and stop
at the end of the stream").

**A stop does not end a wait early, and EINTR loses no read.** After a
SIGTSTP stop, `nish_stdin_ready` works out the time left and waits again.
Any other signal ends the wait with `false`, which the docs say it does.

`read` retries EINTR, and a readiness check that a signal interrupts answers
-11 rather than falling through to a `read` that blocks ("term_pty: under a pseudo-terminal raw mode takes, and returning, a
panic, SIGTERM and SIGSEGV each leave the terminal as it was, and so does a
stop by SIGTSTP, through `bg` too, after which `fg` gives raw mode back and
the wait goes on rather than ending early, and once stopped mid-wait only
until its deadline").

**The terminal is put back on return, panic, SIGTERM, SIGSEGV and SIGTSTP**
(the same term_pty check), on every other signal whose default ends the
program, and on one that lands while raw mode is entered (TERM-1, TERM-2). A scratch program also found it put back after a
slice panic, an index panic, a divide-by-zero panic, a real stack overflow
on the main thread, and `process.exit(3)`. None of these is pinned beyond
the panic case.

**The capability cannot be bypassed.** An aliased import, a call with no
import, a use as a value and a namespace import are all refused. `--deny tty`
refuses the program, and `--emit-capabilities` names `tty`
("caps_tty: --emit-capabilities matches .caps.json byte for byte"). The
aliased form is pinned by no test.

**The key decoder decodes the same however its input is split.** 20,000
rounds of random bytes, fed whole and fed in random splits within the
timeout, gave the same events. No surrogate, C1 control or value above
U+10FFFF came out as `KEY_CHAR`. This was checked by a scratch fuzzer and is
pinned by no test. The fixed cases in `tests/link/std_term/main.ts` cover
splits, a lone ESC and `poll`.

**A size or a key sequence from the terminal cannot exhaust memory.** A
screen holds at most 4096 x 4096 sides and 1,048,576 cells, so `cells * 64 + 64`
cannot overflow, and the key decoder holds at most 34 bytes of a CSI
(TERM-3, TERM-4).

**A frame loop does not grow the heap** ("link/std_term: a frame loop's
`flush` is taken back every pass, and nothing in main piles up").

## WP85 S3: panic sites removed from `std/term.ts`

WP85 S3 (#2157) took `std/term.ts` from 171 unproven panic sites to 1
(`tests/std-panics.json`). Each was removed by a guard the prover reads, a
clamp of a value that has a real floor (a loop start below 0, a `used` count
below 0), or a loop condition. No site was removed with `nish:unsafe`, with a
wrapping cast, or by making up a value. No exported signature changed.

Five explicit panics were reachable only through their callers' arguments.
One of them is reachable from a caller's code and is tested:

| Panic at main | What it does now | Evidence |
| --- | --- | --- |
| `Screen.flush`: the drawn and sent buffers disagree in length | flushes the cells all of them hold (the shortest buffer, within the room `resize` gave the flush) and drops the rest. This is specified behaviour, not a stopgap (the owner's decision on #2290) | "link/std_term_buffers_disagree: exits with 0 and stdout matches expected.out": a grown glyph buffer flushes its 2 cells, and a shortened `glyphs`, `fgs`, `bgs` or `attrs` 2 of 3. The four sent buffers are private, so no caller can shorten them |

The other four became defensive bounds. Three are tested by WP85 S5, below;
`termBytesText`'s clamp is recorded under **Open** as untested.

### WP85 S5: the defensive bounds tested

No public input reaches the value these three guards stop, so removing one
changes no output. What fails is the std-panics ratchet: without the guard the
prover can no longer discharge an index, and `std/term.ts` gains a site
`tests/std-panics.json` does not allow. Each row was checked by removing its
guard and running `node tests/run.js std-panics` (with `std/term.ts` as at `c5265f9c`), which
failed with the sites listed; with the guard in place it passes.
"link/std_term_decoder_bounds: exits with 0 and stdout matches expected.out"
pins what the public API gives at each guard's edge.

| Guard | Inputs pinned at its edge | Fails without it |
| --- | --- | --- |
| `KeyDecoder.keep`: a negative `used` is clamped to 0 | an empty read (`used` 0) with an ESC held, which neither loses the ESC nor restarts its 50 ms clock; a count of -3, -1 and past the buffer, through `feed` and `feedEvents`; a byte more of a held `ESC [` restarting the clock | "std-panics: no std/ module has more panic sites of a kind than tests/std-panics.json allows (…)", on `std/term.ts:1761:17:index (KeyDecoder.keep)` |
| `termDecodeKeys`: the loop condition `i >= 0` stops a cursor stepped back | a 3- and a 4-byte character cut at the end of a read, held, then finished or given up as U+FFFD; a lone continuation byte; `ESC O` cut at the end; a CSI run past the 32-parameter cap | the same check, on `std/term.ts:2159:26:index (termDecodeKeys)` |
| `termDecodeEvents`: the same loop condition | `ESC O` cut at the end and finished by the next read; Alt with a key; a 2-byte character cut, then given up; a lone continuation byte | the same check, on `std/term.ts:2983:26:index (termDecodeEvents)` and five in `termDecodeString`, which it hands the cursor (`2940:27`, `2940:55`, `2941:20`, `2960:19` index, `2954:23` overflow) |

The decoders were checked against main's by a scratch fuzzer: 190,000 random
inputs, fed whole and in random splits, gave byte-identical events. The fuzzer
is pinned by no test; the fixed cases in `tests/link/std_term/main.ts` and
`tests/link/std_term_events/main.ts` are.

**Proven (examples-strict S4, #2385).** The one site WP85 left, the slice in
`termBytesText` (the native `String.fromBytes(bytes, 0, end)`), is proven:
the `if` that takes the native path restates `end >= 0 && end <= bytes.length`,
which the clamp above it already makes true, at the slice, where the prover
reads it. No input takes the other branch, so no output changed.
`tests/std-panics.json` now holds no site for `std/term.ts`, so
"std-panics: no std/ module gains its first panic site" fails when the
restated bound is removed (checked by removing it).

**Open: untested defensive bound.** `termBytesText` clamps a count past its
buffer to the buffer, and one below 0 to 0. This replaced an explicit panic.
Read from the code, its callers pass a whole buffer or a screen's `outLen`,
which `put` keeps within `out`, so no public input reaches either clamp. No
check fails when both are removed: WP85 S5 removed them and ran
`node tests/run.js std-panics` (passes: no new site, the slice was already counted)
and `node tests/run.js std_term` (every behavioural check passes; only the
`term.ll` IR golden, which moves with any edit, fails).
"link/std_term_decoder_bounds: exits with 0 and stdout matches expected.out"
pins the counts it is handed: 0 bytes, and whole buffers.

## examples-strict S4b: `Framebuffer`'s Result API, and the sites term-probe reaches

examples-strict S4b (#2385) adds a way to make and resize a framebuffer that
answers a bad size instead of panicking, and clears the `std/term-io.ts`,
`std/term-rate.ts` and `std/base64.ts` sites `examples/term-probe.ts` reaches.
`Framebuffer`'s public fields, its constructor and its `resize` are as they
were: `src/break*` uses them, and the 0.44.0 seed that builds `src/` must
still compile it. `std/term-pixels.ts`, `std/term-io.ts`, `std/term-rate.ts`
and `std/base64.ts` are not in this record's scope; this section records what
the stage changed in them, not an audit.

| Change | What a caller sees | Evidence |
| --- | --- | --- |
| `tryFramebuffer(width, height)` and `Framebuffer.tryResize(width, height)` | an `Err` naming the problem for a negative side or more than 2^31 - 1 pixels, where the constructor and `resize` panic; a refused `tryResize` leaves the framebuffer's size and pixels as they were | "link/std_term_pixels_try: exits with 0 and stdout matches expected.out": -1 × 2, 2 × -1 and 65536 × 65536 through `tryFramebuffer`, -3 × 1 and 46341 × 46341 through `tryResize` |
| `base64EncodeIfFits(src, off, len, dst, at)` | -1, with nothing written, for each range `base64EncodeInto` refuses with -1 | "link/std_base64_if_fits: exits with 0 and stdout matches expected.out": a negative `off` and `len`, an `at` of -1, -2 and -2147483648, a source range past the array, and an encoding one byte too long |

**Open: untested bounds.** Read from the code, and pinned by no check that
fails without them:
- `PixelBytes.reserve` marks the buffer `full` rather than grow it past
  2^31 - 1 bytes, where it panicked, and `sixelFrame` does the same for a
  frame whose working arrays would pass that; no test builds a frame that
  large.
- `kittyFrame` encodes through `base64EncodeIfFits` and marks its
  `PixelBytes` `full` when that answers -1, which only a `reserve` that could
  not grow the buffer leads to; no test reaches that branch.
- `base64EncodeInto` answers -1 for an array longer than 2^31 - 1 bytes and
  for a `len` past 1,610,612,733 (std-panics-downstream S5, where both were
  panics); no test builds an array that large. Its range and fit checks are
  pinned by `link/std_base64_negative_range` and `_negative_fit`, and
  `base64EncodedLength`'s two by `link/std_base64_negative_length`.
- `base64Encode` answers `null` for an array longer than 1,610,612,733 bytes
  (`std/base64.ts`, its `n > 1610612733` check; std-panics-downstream S5, where
  `base64EncodedLength` panicked on it); no test builds an array that large,
  so the `null` path is untested.
- `Terminal` does not send a frame marked `full`, so the last frame sent stays
  on screen and is still taken off when the framebuffer is later emptied; no
  test builds a frame that large.
- `RateController`'s `dropped`, `lost` and `stale` counters stop at 2^31 - 1
  rather than overflow: at 240 frames a second a count reaches it after about
  103 days.

**Step 2 (#2656).** `Framebuffer`'s `width`, `height` and `pixels` are
private, its constructor makes an empty one, and its panicking sizes and
`resize` are gone: `tryFramebuffer` and `tryResize` are the only way to size
one, and `src/break*`, `std/term-io.ts` and `std/raster.ts`'s example call
them. term-probe and the guide's kitty example build without `--allow-panics`.

| Change | What a caller sees | Evidence |
| --- | --- | --- |
| `openTerminal` with a framebuffer of more than 2^31 - 1 pixels | an `Err` naming the size, before the terminal is looked for, where the constructor panicked | "link/std_term_io_framebuffer_size: exits with 0 and stdout matches expected.out": 65536 × 65536 and 46341 × 46341 |
| A program that writes a `Framebuffer`'s field out of step with its pixels | `get` reads black and `set` drops the write, where both panicked | "link/std_term_pixels_try: exits with 0 and stdout matches expected.out": the line `desync 0 4`, a width set to 3 on a 2 × 2 framebuffer |

`scaleFramebuffer`'s divisor below 1 and `kittyFrame`'s image id below 1 stay
panics, as caller contracts: `std/term-io.ts` passes the controller's divisor
only above 1 and its own image id, so neither is reached from `runTerminal`
(the performance gate's strict build of `examples/term-probe.ts` fails if
either is).

**Open: untested, from the code.**
- Out of step, `kittyFrame`, `scaleFramebuffer` and `drawHalfBlocks` draw
  only the pixels the array holds, where each panicked; no test draws a
  desynced framebuffer through them.
- `sixelFrame` skips a store or read past its register array, where it
  panicked; `pixelsAtLeast` sizes the array to the frame just before, so no
  caller can reach either.

**Open: privacy is the type checker's.** tsc refuses a write to a private
field; the Nish compiler accepts it and ignores `private`. A Nish program can
still set a framebuffer's fields out of step with its pixels; it no longer
panics, and draws black or nothing where they disagree (the row above).

Tests:
- `link/std_term_buffers_disagree: exits with 0 and stdout matches expected.out` (WP85 S3)
- `link/std_term_decoder_bounds: exits with 0 and stdout matches expected.out` (WP85 S5)
- `link/std_term_pixels_try: exits with 0 and stdout matches expected.out` (examples-strict S4b; WP85 S4 step 2)
- `link/std_term_io_framebuffer_size: exits with 0 and stdout matches expected.out` (WP85 S4 step 2)
- `link/std_base64_if_fits: exits with 0 and stdout matches expected.out` (examples-strict S4b)
- `std-panics: no std/ module has more panic sites of a kind than tests/std-panics.json allows (…)` (WP85 S5: fails without `KeyDecoder.keep`'s, `termDecodeKeys`'s or `termDecodeEvents`'s guard)
- `std-panics: no std/ module gains its first panic site` (examples-strict S4: fails without the bound `termBytesText` restates at its slice)
- `term_calls: over a pipe readStdin reads the four bytes waiting, waitStdin sees the end, and the terminal questions answer false and -25`
- `term_calls: over a pipe held open with nothing in it readStdin answers -11 and waitStdin(50) times out after at least 50 ms`
- `term_import: waitStdin and readStdin drain a thousand piped bytes and stop at the end of the stream`
- `term_pty: under a pseudo-terminal raw mode takes, and returning, a panic, SIGTERM and SIGSEGV each leave the terminal as it was, and so does a stop by SIGTSTP, through \`bg\` too, after which \`fg\` gives raw mode back and the wait goes on rather than ending early, and once stopped mid-wait only until its deadline`
- `caps_tty: under the prelude terminalSize answers -25 off a terminal, as natively`
- `caps_tty: --emit-capabilities matches .caps.json byte for byte`
- `term_calls: under the prelude readStdin fails loudly rather than answering`
- `term_calls: IR matches golden`
- `term_import: IR matches golden`
- `link/std_term: a frame loop's \`flush\` is taken back every pass, and nothing in main piles up`
- `term_pty: SIGIO, SIGPWR, SIGSTKFLT and SIGRTMIN each leave the terminal as it was` (TERM-1)
- `term_pty: SIGTERM sent while a loop enters and leaves raw mode never leaves the terminal raw (200 tries)` (TERM-2)
- `link/std_term: exits with 0 and stdout matches expected.out` (TERM-3, TERM-4)

## WP67 S5: errors that kept less than they had

- `openTerminal` answered "the terminal refused raw mode" and dropped the
  runtime's answer; it now names it: `the terminal refused raw mode (error
  N)`, where `N` is the negative errno `setRawMode` returned. **Untested:**
  reaching it needs a terminal whose `tcsetattr` fails, which no harness
  here has.
- `tryFramebuffer` built a fresh copy of `Framebuffer.tryResize`'s error
  inside the branch that saw it, the shape WP67 S6's guard refuses. Both
  now call one size check, `pixelsTryResize`, which takes the caller's
  name, and `tryFramebuffer` passes its `Err` up as it is. The size check
  is where the failure starts, so it has no cause to keep. The text is what
  it was, so no run tells the two apart: `tests/link/std_term_pixels_try`
  and `tests/link/std_term_pixels_cause` ("link/std_term_pixels_cause: exits with 0 and stdout matches expected.out") pin it, the latter for a
  negative size and for more than 2^31 - 1 pixels. **Untested until S6:**
  that the branch keeps the error is checked only by S6's guard.
